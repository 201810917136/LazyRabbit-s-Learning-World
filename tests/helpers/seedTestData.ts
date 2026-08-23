import { prisma } from "@/lib/db";

export async function seedTestData() {
  const teacher = await prisma.teacher.upsert({
    where: { name: "Mia" },
    update: {},
    create: {
      name: "Mia",
      domain: "english",
      avatar: "/teachers/mia.svg",
    },
  });

  await prisma.curriculum.upsert({
    where: {
      teacherId_name: {
        teacherId: teacher.id,
        name: "英语口语入门",
      },
    },
    update: {},
    create: {
      teacherId: teacher.id,
      name: "英语口语入门",
      targetLevel: "A1",
      llmPromptConfig: "{}",
    },
  });

  const species = await prisma.petSpecies.upsert({
    where: { name: "芽芽" },
    update: {},
    create: {
      name: "芽芽",
      base2dAsset: "/pets/sprout.svg",
      evolutionConfig: JSON.stringify({
        stages: [
          { stage: 1, name: "幼年体", expNeeded: 0 },
          { stage: 2, name: "成长体", expNeeded: 70 },
          { stage: 3, name: "完全体", expNeeded: 140 },
        ],
      }),
    },
  });

  const existingPet = await prisma.pet.findFirst();
  if (!existingPet) {
    await prisma.pet.create({
      data: {
        speciesId: species.id,
        name: "芽芽",
        mood: 60,
        exp: 0,
        growthStage: 1,
      },
    });
  }

  await prisma.shopItem.upsert({
    where: { name: "树果" },
    update: {},
    create: {
      name: "树果",
      category: "FOOD",
      price: 20,
      effectJson: JSON.stringify({ mood: 15 }),
      isRepeatable: true,
      asset: "/shop/berry.svg",
      sortOrder: 1,
    },
  });

  await prisma.shopItem.upsert({
    where: { name: "小皇冠" },
    update: {},
    create: {
      name: "小皇冠",
      category: "DECORATION",
      price: 50,
      effectJson: JSON.stringify({ mood: 5 }),
      isRepeatable: false,
      asset: "/shop/crown.svg",
      sortOrder: 2,
    },
  });

  await prisma.appSetting.upsert({
    where: { key: "feedCooldownMinutes" },
    update: {},
    create: { key: "feedCooldownMinutes", value: "180" },
  });
}

export async function resetDynamicState() {
  await prisma.petEvent.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.pointsTransaction.deleteMany();
  await prisma.activityRecord.deleteMany();
  await prisma.pet.updateMany({
    data: { mood: 60, exp: 0, growthStage: 1 },
  });
}
