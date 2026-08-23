import { afterEach, describe, expect, it, vi } from "vitest";
import { generateDailySentence } from "@/lib/llm/deepseek";

const input = {
  dateString: "2026-08-23",
  level: "A1",
  promptConfig: "{}",
  recentSentences: [],
};

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.DEEPSEEK_API_KEY;
});

describe("generateDailySentence", () => {
  it("parses a valid JSON response", async () => {
    process.env.DEEPSEEK_API_KEY = "test-key";
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      sentence: "Take your time.",
                      phonetic: "/teɪk jɔː taɪm/",
                      translation: "慢慢来。",
                      usage: "安慰别人时",
                    }),
                  },
                },
              ],
            }),
            { status: 200 },
          ),
      ),
    );

    await expect(generateDailySentence(input)).resolves.toMatchObject({
      sentence: "Take your time.",
      translation: "慢慢来。",
    });
  });

  it("rejects when the model returns invalid JSON", async () => {
    process.env.DEEPSEEK_API_KEY = "test-key";
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              choices: [{ message: { content: "not-json" } }],
            }),
            { status: 200 },
          ),
      ),
    );

    await expect(generateDailySentence(input)).rejects.toThrow("不是合法 JSON");
  });

  it("rejects when no API key is configured", async () => {
    await expect(generateDailySentence(input)).rejects.toThrow(
      "DEEPSEEK_API_KEY 未配置",
    );
  });
});
