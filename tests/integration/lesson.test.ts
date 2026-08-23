import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import {
  completeTodayLesson,
  getOrCreateTodayLesson,
  getPointsBalance,
  getStreakStats,
} from "@/lib/services/lessonService";
import { resetDynamicState, seedTestData } from "../helpers/seedTestData";

beforeAll(seedTestData);
beforeEach(resetDynamicState);

describe("lesson flow", () => {
  it("creates one lesson per day and uses fallback without API key", async () => {
    delete process.env.DEEPSEEK_API_KEY;

    const first = await getOrCreateTodayLesson();
    const second = await getOrCreateTodayLesson();

    expect(first.id).toBe(second.id);
    expect(first.source).toBe("fallback");
    expect(await prisma.lesson.count()).toBe(1);
  });

  it("completes once and awards points exactly once", async () => {
    const result = await completeTodayLesson();

    expect(result.alreadyCompleted).toBe(false);
    expect(result.activityRecord.pointsEarned).toBe(10);
    expect(await getPointsBalance()).toBe(10);

    const duplicate = await completeTodayLesson();
    expect(duplicate.alreadyCompleted).toBe(true);
    expect(await prisma.activityRecord.count()).toBe(1);
    expect(await getPointsBalance()).toBe(10);
  });

  it("updates streak after completing today", async () => {
    await completeTodayLesson();

    const stats = await getStreakStats();
    expect(stats.streak).toBe(1);
    expect(stats.totalDays).toBe(1);
  });
});
