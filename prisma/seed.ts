import { prisma } from "../src/lib/db";

async function main() {
  const teacher = await prisma.teacher.upsert({
    where: { name: "Mia" },
    update: { domain: "english", avatar: "/teachers/mia.svg" },
    create: {
      name: "Mia",
      domain: "english",
      avatar: "/teachers/mia.svg",
    },
  });

  await prisma.curriculum.upsert({
    where: { teacherId_name: { teacherId: teacher.id, name: "英语口语入门" } },
    update: {
      targetLevel: "A1",
      llmPromptConfig: JSON.stringify({
        style: "daily-expression",
        maxWords: 12,
        includePhonetic: true,
        language: "zh-CN",
      }),
    },
    create: {
      teacherId: teacher.id,
      name: "英语口语入门",
      targetLevel: "A1",
      llmPromptConfig: JSON.stringify({
        style: "daily-expression",
        maxWords: 12,
        includePhonetic: true,
        language: "zh-CN",
      }),
    },
  });

  const species = await prisma.petSpecies.upsert({
    where: { name: "芽芽" },
    update: {
      base2dAsset: "/pets/sprout.svg",
      evolutionConfig: JSON.stringify({
        stages: [
          { stage: 1, name: "幼年体", expNeeded: 0 },
          { stage: 2, name: "成长体", expNeeded: 70 },
          { stage: 3, name: "完全体", expNeeded: 140 },
        ],
      }),
    },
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

  const shopItems = [
    {
      name: "树果",
      category: "FOOD" as const,
      price: 20,
      effectJson: JSON.stringify({ mood: 15 }),
      isRepeatable: true,
      asset: "/shop/berry.svg",
      sortOrder: 1,
    },
    {
      name: "能量水",
      category: "FOOD" as const,
      price: 30,
      effectJson: JSON.stringify({ mood: 20 }),
      isRepeatable: true,
      asset: "/shop/energy-drink.svg",
      sortOrder: 2,
    },
    {
      name: "小皇冠",
      category: "DECORATION" as const,
      price: 50,
      effectJson: JSON.stringify({ mood: 5 }),
      isRepeatable: false,
      asset: "/shop/crown.svg",
      sortOrder: 3,
    },
    {
      name: "小围巾",
      category: "DECORATION" as const,
      price: 40,
      effectJson: JSON.stringify({ mood: 4 }),
      isRepeatable: false,
      asset: "/shop/scarf.svg",
      sortOrder: 4,
    },
  ];

  for (const item of shopItems) {
    const { name, ...data } = item;
    await prisma.shopItem.upsert({
      where: { name },
      update: data,
      create: item,
    });
  }

  const settings = {
    timezone: "Asia/Shanghai",
    defaultTeacher: "Mia",
    defaultPet: "芽芽",
    feedCooldownMinutes: "180",
    growthDaysPerStage: "7",
  };

  for (const [key, value] of Object.entries(settings)) {
    await prisma.appSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  console.log("Seed 完成：老师、课程、宠物、商品、配置均已就绪");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
