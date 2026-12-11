/**
 * Google's Gemini platform in express mode (Google Cloud's side of Gemini, formerly Vertex AI) runs
 * Gemini models free for 90 days on a new account with no billing. The proxy sends the app's
 * generateContent calls there first, and falls back to the Gemini API key. Express mode has no
 * embedding model, so the chat's knowledge search always uses the Gemini API key.
 */

/**
 * The express-mode models to try, in order, for each of the app's models (checked on the express
 * account on 2026-12-10). It has no gemini-2.5-flash, so chat goes to Gemini 3 Flash, then to 3.1
 * Flash-Lite: on the free tier Gemini 3 Flash answers 429 to every request that thinks, which the
 * app's style matching does. Previews fall back to Gemini 3 Pro Image when the Flash one is busy.
 * It has no gemini-2.5-flash-image, so app versions that still ask for it keep using the Gemini API.
 */
const EXPRESS_MODELS: ReadonlyMap<string, readonly string[]> = new Map([
  ["gemini-2.5-flash", ["gemini-3-flash-preview", "gemini-3.1-flash-lite"]],
  ["gemini-3.1-flash-image", ["gemini-3.1-flash-image", "gemini-3-pro-image"]],
]);

const IMAGE_MODELS: ReadonlySet<string> = new Set(["gemini-2.5-flash-image", "gemini-3.1-flash-image"]);

/** The express-mode models to try for one of the app's calls; none when express mode doesn't offer it. */
export function expressModels(model: string, method: string): readonly string[] {
  return method === "generateContent" ? (EXPRESS_MODELS.get(model) ?? []) : [];
}

export function expressUrl(expressModel: string): string {
  return `https://aiplatform.googleapis.com/v1/publishers/google/models/${expressModel}:generateContent`;
}

/**
 * How long to keep trying when express mode is busy (429): the free tier shares capacity and
 * refuses bursts, and Google's advice for that 429 is to retry after a short wait. [waitsMs] are the
 * pauses between rounds; no new pause starts once it would end past [budgetMs]. Every try only
 * gets the time left before [deadlineMs], less [FALLBACK_RESERVE_MS], so the answer (or the Gemini
 * API's) still reaches the app before it stops waiting: a slow Gemini 3 Pro Image picture once
 * finished after the app had given up, and was lost.
 */
export interface RetryPlan {
  waitsMs: readonly number[];
  budgetMs: number;
  deadlineMs: number;
}

/** Chat gets three rounds and answers within 25 seconds: the app waits 30. */
export const CHAT_RETRY: RetryPlan = { waitsMs: [2_000, 5_000], budgetMs: 15_000, deadlineMs: 25_000 };

/**
 * A preview keeps trying for about 85 seconds (up to ten rounds, then every 10 seconds once the
 * first short waits are spent) and answers within 110 seconds: the app waits 120 for a picture.
 * The last try still gets over 20 seconds, as long as a picture usually takes.
 */
export const IMAGE_RETRY: RetryPlan = {
  waitsMs: [3_000, 5_000, 8_000, 10_000, 10_000, 10_000, 10_000, 10_000, 10_000],
  budgetMs: 85_000,
  deadlineMs: 110_000,
};

/** Kept back from the deadline for the Gemini API fallback, which answers in well under a second. */
export const FALLBACK_RESERVE_MS = 3_000;

/** Below this, a try couldn't finish, so none is started. */
const MIN_TRY_MS = 2_000;

export function retryPlan(model: string): RetryPlan {
  return IMAGE_MODELS.has(model) ? IMAGE_RETRY : CHAT_RETRY;
}

interface Clock {
  sleep: (ms: number) => Promise<void>;
  now: () => number;
}

const realClock: Clock = {
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now: () => Date.now(),
};

/**
 * Tries each express model in turn, and again after a pause while any of them is busy (429).
 * [send] gets the time the try may take and answers a reply, or undefined when the request itself
 * failed or ran out of time. Gives back the first success, else the last busy reply, so the caller
 * can fall back to the Gemini API.
 */
export async function firstExpressSuccess<R extends { status: number }>(
  models: readonly string[],
  send: (model: string, timeoutMs: number) => Promise<R | undefined>,
  plan: RetryPlan = CHAT_RETRY,
  clock: Clock = realClock,
): Promise<{ success?: R; busy?: R }> {
  const started = clock.now();
  const timeLeft = () => plan.deadlineMs - FALLBACK_RESERVE_MS - (clock.now() - started);
  let busy: R | undefined;
  for (let round = 0; models.length > 0; round++) {
    let anyBusy = false;
    for (const model of models) {
      const timeoutMs = timeLeft();
      if (timeoutMs < MIN_TRY_MS) return { busy };
      const reply = await send(model, timeoutMs);
      if (reply && reply.status >= 200 && reply.status < 300) return { success: reply };
      if (reply?.status === 429) {
        busy = reply;
        anyBusy = true;
      }
    }
    const wait = plan.waitsMs[round];
    if (!anyBusy || wait === undefined || clock.now() - started + wait > plan.budgetMs) break;
    await clock.sleep(wait);
  }
  return { busy };
}

/** False for an unset key or "off", the value that turns express mode off without a code change. */
export function isExpressKey(key: string): boolean {
  const value = key.trim();
  return value !== "" && value.toLowerCase() !== "off";
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * The app's request as express mode wants it: every turn names its role (the Gemini API assumes
 * "user"), and image models are asked for an image back. Null when the body isn't a JSON object,
 * so the call goes straight to the Gemini API, which gives the app the same answer as before.
 */
export function expressBody(raw: Buffer | string, model: string): string | null {
  let request: unknown;
  try {
    request = JSON.parse(raw.toString());
  } catch {
    return null;
  }
  if (!isObject(request)) return null;

  const adjusted: Record<string, unknown> = { ...request };
  if (Array.isArray(request.contents)) {
    adjusted.contents = request.contents.map((turn) =>
      isObject(turn) && turn.role === undefined ? { ...turn, role: "user" } : turn,
    );
  }
  if (IMAGE_MODELS.has(model)) {
    const config = isObject(request.generationConfig) ? request.generationConfig : {};
    if (config.responseModalities === undefined) {
      adjusted.generationConfig = { ...config, responseModalities: ["TEXT", "IMAGE"] };
    }
  }
  return JSON.stringify(adjusted);
}
