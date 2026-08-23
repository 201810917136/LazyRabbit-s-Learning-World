import { addDays, getShanghaiDateString } from "@/lib/utils/date";

export function calculateStreak(
  completedDates: string[],
  today = getShanghaiDateString(),
): number {
  const completed = new Set(completedDates);
  let cursor = today;

  if (!completed.has(cursor)) {
    cursor = addDays(cursor, -1);
    if (!completed.has(cursor)) {
      return 0;
    }
  }

  let streak = 0;
  while (completed.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function calculateLearningStats(completedDates: string[]): {
  streak: number;
  totalDays: number;
} {
  return {
    streak: calculateStreak(completedDates),
    totalDays: new Set(completedDates).size,
  };
}
