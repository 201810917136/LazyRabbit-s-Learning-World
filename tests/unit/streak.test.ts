import { describe, expect, it } from "vitest";
import { calculateLearningStats, calculateStreak } from "@/lib/utils/streak";

describe("calculateStreak", () => {
  it("counts consecutive days including today", () => {
    expect(
      calculateStreak(["2026-08-21", "2026-08-22", "2026-08-23"], "2026-08-23"),
    ).toBe(3);
  });

  it("keeps streak when today is not finished yet", () => {
    expect(calculateStreak(["2026-08-21", "2026-08-22"], "2026-08-23")).toBe(2);
  });

  it("returns 0 when the previous day was missed", () => {
    expect(calculateStreak(["2026-08-21", "2026-08-23"], "2026-08-23")).toBe(1);
    expect(calculateStreak(["2026-08-20"], "2026-08-23")).toBe(0);
  });

  it("does not double count the same date", () => {
    expect(
      calculateStreak(["2026-08-22", "2026-08-22", "2026-08-23"], "2026-08-23"),
    ).toBe(2);
  });
});

describe("calculateLearningStats", () => {
  it("returns streak and unique total days", () => {
    expect(
      calculateLearningStats(["2026-08-22", "2026-08-22", "2026-08-23"]),
    ).toEqual({ streak: 2, totalDays: 2 });
  });
});
