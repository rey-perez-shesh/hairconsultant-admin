import { getAuth } from "firebase-admin/auth";
import { FieldValue } from "firebase-admin/firestore";
import { defineSecret } from "firebase-functions/params";
import { logger } from "firebase-functions/v2";
import { onRequest } from "firebase-functions/v2/https";
import { db } from "./common.js";
import {
  expressBody,
  expressModels,
  expressUrl,
  FALLBACK_RESERVE_MS,
  firstExpressSuccess,
  isExpressKey,
  retryPlan,
} from "./geminiExpress.js";
import { dayKey } from "./statsModel.js";

/** Set with: firebase functions:secrets:set GEMINI_API_KEY */
const geminiApiKey = defineSecret("GEMINI_API_KEY");
/**
 * The key from Google Cloud's express mode (see geminiExpress.ts). Set with:
 * firebase functions:secrets:set VERTEX_EXPRESS_API_KEY. Setting it to "off" turns express mode off.
 */
const expressApiKey = defineSecret("VERTEX_EXPRESS_API_KEY");

/**
 * Only the calls the Android app makes are forwarded (see GeminiEndpoint.kt in the app). The chat's
 * knowledge search embeds with gemini-embedding-001, all passages in one batchEmbedContents call;
 * text-embedding-004 (shut down by Google in January 2026) stays listed for app versions that still ask for it.
 */
const ALLOWED_PATH =
  /^\/v1beta\/models\/(gemini-2\.5-flash|gemini-2\.5-flash-image|gemini-3\.1-flash-image|gemini-embedding-001|text-embedding-004):(generateContent|embedContent|batchEmbedContents)$/;

const PER_MINUTE_LIMIT = 30;
const PER_DAY_LIMIT = 500;

/** Counts this request against the caller's limits; false once a limit is reached. */
async function withinRateLimit(uid: string, now: number): Promise<boolean> {
  const ref = db.doc(`rateLimits/${uid}`);
  const minute = Math.floor(now / 60_000);
  const day = dayKey(now);
  return db.runTransaction(async (tx) => {
    const current = (await tx.get(ref)).data() ?? {};
    const minuteCount = current.minute === minute ? (current.minuteCount as number) : 0;
    const dayCount = current.day === day ? (current.dayCount as number) : 0;
    if (minuteCount >= PER_MINUTE_LIMIT || dayCount >= PER_DAY_LIMIT) return false;
    tx.set(ref, { minute, minuteCount: minuteCount + 1, day, dayCount: dayCount + 1 });
    return true;
  });
}

async function recordUsage(model: string, now: number): Promise<void> {
  const day = dayKey(now);
  await Promise.all([
    db.doc("stats/global").set(
      { ai: { requests: FieldValue.increment(1), byModel: { [model]: FieldValue.increment(1) } } },
      { merge: true },
    ),
    db.doc(`statsDaily/${day}`).set({ date: day, aiRequests: FieldValue.increment(1) }, { merge: true }),
  ]);
}

interface Reply {
  status: number;
  type: string;
  body: Buffer;
}

const succeeded = (reply: Reply) => reply.status >= 200 && reply.status < 300;

async function post(
  url: string,
  key: string,
  body: Uint8Array<ArrayBuffer> | string,
  timeoutMs: number,
): Promise<Reply> {
  const upstream = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body,
    signal: AbortSignal.timeout(timeoutMs),
  });
  return {
    status: upstream.status,
    type: upstream.headers.get("content-type") ?? "application/json",
    body: Buffer.from(await upstream.arrayBuffer()),
  };
}

/** Google's own reason (credits used up, a quota, a retired model) is what's needed to fix it. */
function logRefusal(service: string, reply: Reply, model: string, method: string): void {
  logger.warn(`${service} refused a request`, {
    status: reply.status,
    model,
    method,
    reply: reply.body.toString("utf8").slice(0, 500),
  });
}

/** Express mode's models first where it offers the call (waiting out a busy spell), then the Gemini API key. */
async function forward(model: string, method: string, rawBody: Buffer): Promise<Reply> {
  const plan = retryPlan(model);
  const deadline = Date.now() + plan.deadlineMs;
  const key = expressApiKey.value();
  const body = isExpressKey(key) ? expressBody(rawBody, model) : null;
  let busy: Reply | undefined;
  if (body !== null) {
    const express = await firstExpressSuccess(expressModels(model, method), async (expressModel, timeoutMs) => {
      try {
        const reply = await post(expressUrl(expressModel), key.trim(), body, timeoutMs);
        if (!succeeded(reply)) logRefusal("Express mode", reply, expressModel, method);
        return reply;
      } catch (error) {
        logger.warn("Express mode request failed", { model: expressModel, method, error: String(error) });
        return undefined;
      }
    }, plan);
    if (express.success) return express.success;
    busy = express.busy;
  }

  const gemini = await post(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:${method}`,
    geminiApiKey.value(),
    new Uint8Array(rawBody),
    Math.max(deadline - Date.now(), FALLBACK_RESERVE_MS),
  );
  if (succeeded(gemini)) return gemini;
  logRefusal("Gemini", gemini, model, method);
  // When both refuse, a busy express mode ("try again in a minute") tells the user more than the
  // Gemini API's reason, which is usually that its paid credit ran out.
  return busy ?? gemini;
}

/**
 * Forwards the app's Gemini REST calls with the server-held API keys, so no key ships in the APK:
 * express mode's where it offers the call, else (or when it refuses) the Gemini API's. Callers must send a Firebase ID token (`Authorization: Bearer <token>`); disabled or
 * deleted accounts are rejected because the token is checked for revocation.
 */
export const geminiProxy = onRequest(
  { secrets: [geminiApiKey, expressApiKey], timeoutSeconds: 150, memory: "512MiB", maxInstances: 10 },
  async (req, res) => {
    if (req.method !== "POST") {
      res.status(405).json({ error: "POST only" });
      return;
    }
    const match = ALLOWED_PATH.exec(req.path);
    if (!match) {
      res.status(404).json({ error: "Unknown Gemini endpoint" });
      return;
    }
    const token = /^Bearer (.+)$/.exec(req.get("authorization") ?? "")?.[1];
    if (!token) {
      res.status(401).json({ error: "Missing Firebase ID token" });
      return;
    }

    let uid: string;
    try {
      uid = (await getAuth().verifyIdToken(token, true)).uid;
    } catch {
      res.status(401).json({ error: "Invalid, expired, or revoked sign-in" });
      return;
    }

    const now = Date.now();
    if (!(await withinRateLimit(uid, now))) {
      res.status(429).json({ error: "Too many AI requests; try again shortly." });
      return;
    }

    const [, model, method] = match;
    try {
      const [reply] = await Promise.all([forward(model, method, req.rawBody), recordUsage(model, now)]);
      res.status(reply.status).type(reply.type).send(reply.body);
    } catch (error) {
      logger.error("Gemini proxy failed", error);
      res.status(502).json({ error: "Gemini request failed" });
    }
  },
);
