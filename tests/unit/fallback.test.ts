import { describe, expect, it } from "vitest";
import {
  fallbackSentences,
  pickFallbackSentence,
} from "@/lib/llm/fallbackSentences";

describe("fallbackSentences", () => {
  it("contains at least 20 beginner-friendly sentences", () => {
    expect(fallbackSentences.length).toBeGreaterThanOrEqual(20);
    for (const item of fallbackSentences) {
      expect(item.sentence.length).toBeGreaterThan(0);
      expect(item.translation.length).toBeGreaterThan(0);
    }
  });

  it("picks the same sentence for the same date", () => {
    const first = pickFallbackSentence("2026-08-23");
    const second = pickFallbackSentence("2026-08-23");
    expect(first).toEqual(second);
  });
});
