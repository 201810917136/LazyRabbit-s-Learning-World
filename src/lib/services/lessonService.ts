import { prisma } from "@/lib/db";
import { generateDailySentence } from "@/lib/llm/deepseek";
import { pickFallbackSentence } from "@/lib/llm/fallbackSentences";
import type { DailySentence } from "@/lib/llm/types";
import { getShanghaiDateString } from "@/lib/utils/date";
import { resolveGrowthStage } from "@/lib/utils/petGrowth";
import { calculateLearningStats } from "@/lib/utils/streak";

const POINTS_PER_LESSON = 10;
const MOOD_PER_LESSON = 5;
const EXP_PER_LESSON = 10;

export async function getDefaultCurriculum() {
  const curriculum = await prisma.curriculum.findFirst({
    include: { teacher: true },
  });
  if (!curriculum) {
    throw new Error("课程未初始化，请先运行 npm run db:seed");
  }
  return curriculum;
}

export async function getOrCreateTodayLesson() {
  const curriculum = await getDefaultCurriculum();
  const lessonDate = getShanghaiDateString();
  const uniqueWhere = {
    curriculumId_lessonDate: {
      curriculumId: curriculum.id,
      lessonDate,
    },
  };

  const existing = await prisma.lesson.findUnique({
    where: uniqueWhere,
    include: { activityRecord: true },
  });
  if (existing) {
    return existing;
  }

  const recentSentences = await prisma.lesson.findMany({
    where: { curriculumId: curriculum.id },
    orderBy: { lessonDate: "desc" },
    take: 30,
    select: { sentence: true },
  });

  let dailySentence: DailySentence;
  let source = "llm";
  let fallbackReason: string | null = null;

  try {
    dailySentence = await generateDailySentence({
      dateString: lessonDate,
      level: curriculum.targetLevel,
      promptConfig: curriculum.llmPromptConfig,
      recentSentences: recentSentences.map((lesson) => lesson.sentence),
    });
  } catch (error) {
    dailySentence = pickFallbackSentence(lessonDate);
    source = "fallback";
    fallbackReason =
      error instanceof Error ? error.message : "句子生成失败，使用内置句库";
  }

  try {
    return await prisma.lesson.create({
      data: {
        curriculumId: curriculum.id,
        lessonDate,
        sentence: dailySentence.sentence,
        translation: dailySentence.translation,
        phonetic: dailySentence.phonetic ?? null,
        usage: dailySentence.usage ?? null,
        source,
        fallbackReason,
      },
      include: { activityRecord: true },
    });
  } catch (error) {
    const retry = await prisma.lesson.findUnique({
      where: uniqueWhere,
      include: { activityRecord: true },
    });
    if (retry) {
      return retry;
    }
    throw error;
  }
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

export async function completeTodayLesson() {
  const lesson = await getOrCreateTodayLesson();
  if (lesson.activityRecord) {
    return {
      lesson,
      activityRecord: lesson.activityRecord,
      alreadyCompleted: true,
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const transactions = await tx.pointsTransaction.findMany({
        select: { amount: true },
      });
      const balance = transactions.reduce((sum, item) => sum + item.amount, 0);

      const activityRecord = await tx.activityRecord.create({
        data: {
          lessonId: lesson.id,
          date: lesson.lessonDate,
          pointsEarned: POINTS_PER_LESSON,
        },
      });

      await tx.pointsTransaction.create({
        data: {
          activityRecordId: activityRecord.id,
          type: "EARN",
          amount: POINTS_PER_LESSON,
          balanceAfter: balance + POINTS_PER_LESSON,
          description: "完成英语打卡",
        },
      });

      const pet = await tx.pet.findFirst({
        include: { species: true },
      });
      if (pet) {
        const mood = Math.min(100, pet.mood + MOOD_PER_LESSON);
        const exp = pet.exp + EXP_PER_LESSON;
        const growthStage = resolveGrowthStage(
          pet.species.evolutionConfig,
          exp,
        );
        await tx.pet.update({
          where: { id: pet.id },
          data: { mood, exp, growthStage },
        });
        await tx.petEvent.create({
          data: {
            petId: pet.id,
            type: "LEARN",
            effectJson: JSON.stringify({
              mood: MOOD_PER_LESSON,
              exp: EXP_PER_LESSON,
            }),
          },
        });
      }

      return activityRecord;
    });

    return {
      lesson,
      activityRecord: result,
      alreadyCompleted: false,
    };
  } catch (error) {
    if (isUniqueViolation(error)) {
      const existing = await prisma.activityRecord.findUnique({
        where: { lessonId: lesson.id },
      });
      if (existing) {
        return {
          lesson,
          activityRecord: existing,
          alreadyCompleted: true,
        };
      }
    }
    throw error;
  }
}

export async function getPointsBalance(): Promise<number> {
  const aggregate = await prisma.pointsTransaction.aggregate({
    _sum: { amount: true },
  });
  return aggregate._sum.amount ?? 0;
}

export async function getLessonHistory() {
  return prisma.activityRecord.findMany({
    include: { lesson: true },
    orderBy: { completedAt: "desc" },
    take: 60,
  });
}

export async function getStreakStats() {
  const records = await prisma.activityRecord.findMany({
    select: { date: true },
  });
  return calculateLearningStats(records.map((record) => record.date));
}

export async function getTransactionHistory() {
  return prisma.pointsTransaction.findMany({
    include: {
      activityRecord: {
        include: { lesson: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}
