import { describe, expect, it } from "vitest";
import {
  CHAT_RETRY,
  IMAGE_RETRY,
  expressBody,
  expressModels,
  expressUrl,
  firstExpressSuccess,
  isExpressKey,
  retryPlan,
} from "../src/geminiExpress.js";

/** Plays back [statuses] in order (undefined = the request itself failed) on a fake clock. */
function scripted(statuses: (number | undefined)[], requestMs = 500) {
  let time = 0;
  const calls: string[] = [];
  const timeouts: number[] = [];
  const waits: number[] = [];
  const queue = [...statuses];
  return {
    calls,
    timeouts,
    waits,
    send: async (model: string, timeoutMs: number) => {
      calls.push(model);
      timeouts.push(timeoutMs);
      time += requestMs;
      const status = queue.shift();
      return status === undefined ? undefined : { status, model };
    },
    clock: {
      sleep: async (ms: number) => {
        waits.push(ms);
        time += ms;
      },
      now: () => time,
    },
  };
}

const CHAT = ["gemini-3-flash-preview", "gemini-3.1-flash-lite"];
const IMAGE = ["gemini-3.1-flash-image", "gemini-3-pro-image"];

describe("firstExpressSuccess", () => {
  it("returns the first model's answer", async () => {
    const run = scripted([200]);
    expect(await firstExpressSuccess(CHAT, run.send, CHAT_RETRY, run.clock)).toEqual({
      success: { status: 200, model: "gemini-3-flash-preview" },
    });
    expect(run.calls).toEqual(["gemini-3-flash-preview"]);
  });

  it("moves to the next model when one is busy, without waiting", async () => {
    const run = scripted([429, 200]);
    const result = await firstExpressSuccess(CHAT, run.send, CHAT_RETRY, run.clock);
    expect(result.success?.model).toBe("gemini-3.1-flash-lite");
    expect(run.waits).toEqual([]);
  });

  it("waits and tries again when every model is busy", async () => {
    const run = scripted([429, 429, 429, 200]);
    const result = await firstExpressSuccess(CHAT, run.send, CHAT_RETRY, run.clock);
    expect(result.success?.model).toBe("gemini-3.1-flash-lite");
    expect(run.waits).toEqual([2_000]);
  });

  it("gives chat three rounds, then the busy reply for the fallback", async () => {
    const run = scripted([429, 429, 429, 429, 429, 429, 200]);
    const result = await firstExpressSuccess(CHAT, run.send, CHAT_RETRY, run.clock);
    expect(result).toEqual({ busy: { status: 429, model: "gemini-3.1-flash-lite" } });
    expect(run.waits).toEqual([2_000, 5_000]);
    expect(run.calls).toHaveLength(6);
  });

  it("gives a preview up to ten rounds on both image models", async () => {
    const run = scripted([...Array<number>(19).fill(429), 200]);
    const result = await firstExpressSuccess(IMAGE, run.send, IMAGE_RETRY, run.clock);
    expect(result.success?.model).toBe("gemini-3-pro-image");
    expect(run.waits).toEqual([3_000, 5_000, 8_000, 10_000, 10_000, 10_000, 10_000, 10_000, 10_000]);
    expect(run.calls).toHaveLength(20);
    // The last round starts 85 s in, leaving its picture 22 s before the deadline.
    expect(run.timeouts.at(-2)).toBe(22_000);
  });

  it("stops trying a busy preview within 90 seconds", async () => {
    const run = scripted(Array<number>(40).fill(429));
    const result = await firstExpressSuccess(IMAGE, run.send, IMAGE_RETRY, run.clock);
    expect(result.busy?.status).toBe(429);
    expect(run.calls).toHaveLength(20);
    expect(run.clock.now()).toBeLessThanOrEqual(90_000);
  });

  it("doesn't start a wait that would run past the time budget", async () => {
    // 2 calls x 3 s, wait 2 s, 2 more calls: 14 s in, so the 5 s wait would end past 15 s.
    const run = scripted([429, 429, 429, 429, 200], 3_000);
    const result = await firstExpressSuccess(CHAT, run.send, CHAT_RETRY, run.clock);
    expect(result.busy?.status).toBe(429);
    expect(run.waits).toEqual([2_000]);
    expect(run.calls).toHaveLength(4);
  });

  it("keeps trying a busy model when the other one isn't offered", async () => {
    const run = scripted([429, 404, 200]);
    const result = await firstExpressSuccess(IMAGE, run.send, IMAGE_RETRY, run.clock);
    expect(result.success?.model).toBe("gemini-3.1-flash-image");
    expect(run.waits).toEqual([3_000]);
  });

  it("doesn't wait when no model was busy", async () => {
    for (const failures of [[404, 500], [500, undefined], [undefined, 404]]) {
      const run = scripted(failures);
      const result = await firstExpressSuccess(CHAT, run.send, CHAT_RETRY, run.clock);
      expect(result).toEqual({ busy: undefined });
      expect(run.waits).toEqual([]);
    }
  });

  it("gives each try only the time left before the deadline, keeping some for the fallback", async () => {
    const run = scripted([429, 200], 4_000);
    await firstExpressSuccess(CHAT, run.send, CHAT_RETRY, run.clock);
    expect(run.timeouts).toEqual([22_000, 18_000]);
  });

  it("doesn't start a try that couldn't finish before the deadline", async () => {
    // The first image try uses all but 1 s of its 107 s, too little for the Pro model to answer.
    const run = scripted([429, 200], 106_000);
    const result = await firstExpressSuccess(IMAGE, run.send, IMAGE_RETRY, run.clock);
    expect(result).toEqual({ busy: { status: 429, model: "gemini-3.1-flash-image" } });
    expect(run.calls).toEqual(["gemini-3.1-flash-image"]);
    expect(run.timeouts).toEqual([107_000]);
  });

  it("does nothing for calls express mode doesn't offer", async () => {
    const run = scripted([200]);
    expect(await firstExpressSuccess([], run.send, CHAT_RETRY, run.clock)).toEqual({ busy: undefined });
    expect(run.calls).toEqual([]);
  });

  it("uses the longer plan for previews only", () => {
    expect(retryPlan("gemini-3.1-flash-image")).toBe(IMAGE_RETRY);
    expect(retryPlan("gemini-2.5-flash")).toBe(CHAT_RETRY);
  });
});

describe("expressModels", () => {
  it("sends chat to Gemini 3 Flash, then 3.1 Flash-Lite when that's busy", () => {
    expect(expressModels("gemini-2.5-flash", "generateContent")).toEqual([
      "gemini-3-flash-preview",
      "gemini-3.1-flash-lite",
    ]);
  });

  it("sends previews to the same image model, then Gemini 3 Pro Image when that's busy", () => {
    expect(expressModels("gemini-3.1-flash-image", "generateContent")).toEqual([
      "gemini-3.1-flash-image",
      "gemini-3-pro-image",
    ]);
  });

  it("keeps what express mode doesn't offer on the Gemini API", () => {
    expect(expressModels("gemini-2.5-flash-image", "generateContent")).toEqual([]);
    expect(expressModels("gemini-embedding-001", "embedContent")).toEqual([]);
    expect(expressModels("gemini-embedding-001", "batchEmbedContents")).toEqual([]);
    expect(expressModels("text-embedding-004", "embedContent")).toEqual([]);
    expect(expressModels("gemini-2.5-flash", "embedContent")).toEqual([]);
    expect(expressModels("constructor", "generateContent")).toEqual([]);
  });

  it("builds express mode's endpoint", () => {
    expect(expressUrl("gemini-3.1-flash-image")).toBe(
      "https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-3.1-flash-image:generateContent",
    );
  });
});

describe("isExpressKey", () => {
  it("treats an empty key or 'off' as express mode turned off", () => {
    expect(isExpressKey("")).toBe(false);
    expect(isExpressKey("  ")).toBe(false);
    expect(isExpressKey("off")).toBe(false);
    expect(isExpressKey(" OFF\n")).toBe(false);
    expect(isExpressKey("AQ.some-key")).toBe(true);
  });
});

describe("expressBody", () => {
  const preview = {
    contents: [
      {
        parts: [
          { text: "Give this person a crew cut." },
          { inlineData: { mimeType: "image/jpeg", data: "AAAA" } },
        ],
      },
    ],
  };

  it("names the role on a preview request and asks for an image back", () => {
    const body = JSON.parse(expressBody(JSON.stringify(preview), "gemini-3.1-flash-image")!);
    expect(body).toEqual({
      contents: [{ ...preview.contents[0], role: "user" }],
      generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
    });
  });

  it("keeps a chat request as the app sent it", () => {
    const chat = {
      systemInstruction: { parts: [{ text: "You are a barber." }] },
      contents: [
        { role: "user", parts: [{ text: "Hi" }] },
        { role: "model", parts: [{ text: "Hello!" }] },
        { role: "user", parts: [{ text: "Ano ang fade?" }] },
      ],
      generationConfig: { thinkingConfig: { thinkingBudget: 0 }, responseMimeType: "application/json" },
    };
    expect(JSON.parse(expressBody(Buffer.from(JSON.stringify(chat)), "gemini-2.5-flash")!)).toEqual(chat);
  });

  it("keeps the app's own image settings", () => {
    const withConfig = { ...preview, generationConfig: { responseModalities: ["IMAGE"], temperature: 0.4 } };
    const body = JSON.parse(expressBody(JSON.stringify(withConfig), "gemini-2.5-flash-image")!);
    expect(body.generationConfig).toEqual({ responseModalities: ["IMAGE"], temperature: 0.4 });
  });

  it("adds image settings beside other generation settings", () => {
    const withConfig = { ...preview, generationConfig: { temperature: 0.4 } };
    const body = JSON.parse(expressBody(JSON.stringify(withConfig), "gemini-3.1-flash-image")!);
    expect(body.generationConfig).toEqual({ temperature: 0.4, responseModalities: ["TEXT", "IMAGE"] });
  });

  it("gives up on a body that isn't a JSON object, so the Gemini API answers instead", () => {
    expect(expressBody("not json", "gemini-2.5-flash")).toBeNull();
    expect(expressBody("[1,2]", "gemini-2.5-flash")).toBeNull();
    expect(expressBody("null", "gemini-2.5-flash")).toBeNull();
  });
});
