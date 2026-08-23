import { prisma } from "@/lib/db";
import { ErrorCode, ServiceError } from "@/lib/services/errors";
import { getPointsBalance, getStreakStats } from "@/lib/services/lessonService";
import {
  getGrowthStageName,
  parseEvolutionStages,
} from "@/lib/utils/petGrowth";

const DEFAULT_FEED_COOLDOWN_MINUTES = 180;

export async function getPetOverview() {
  return prisma.pet.findFirst({
    include: {
      species: true,
      inventory: {
        include: { shopItem: true },
      },
      events: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });
}

export async function getPetWithDetails() {
  const pet = await getPetOverview();
  if (!pet) {
    return null;
  }

  const stages = parseEvolutionStages(pet.species.evolutionConfig);
  return {
    ...pet,
    growthStageName: getGrowthStageName(
      pet.species.evolutionConfig,
      pet.growthStage,
    ),
    nextStage: stages.find((item) => item.stage > pet.growthStage) ?? null,
  };
}

export async function getShopItemsWithStatus() {
  const [items, inventory] = await Promise.all([
    prisma.shopItem.findMany({
      orderBy: { sortOrder: "asc" },
    }),
    prisma.inventory.findMany({
      include: { shopItem: true },
    }),
  ]);

  return items.map((item) => {
    const owned = inventory.find((entry) => entry.shopItemId === item.id);
    return {
      ...item,
      ownedQuantity: owned?.quantity ?? 0,
      isEquipped: owned?.isEquipped ?? false,
    };
  });
}

export async function buyShopItem(shopItemId: number) {
  return prisma.$transaction(async (tx) => {
    const item = await tx.shopItem.findUnique({
      where: { id: shopItemId },
    });
    const pet = await tx.pet.findFirst();

    if (!item || !pet) {
      throw new ServiceError("商品或宠物不存在", ErrorCode.NotFound);
    }

    const existing = await tx.inventory.findUnique({
      where: {
        petId_shopItemId: {
          petId: pet.id,
          shopItemId: item.id,
        },
      },
    });

    if (!item.isRepeatable && existing) {
      throw new ServiceError("这件装扮已经拥有", ErrorCode.AlreadyOwned);
    }

    const transactions = await tx.pointsTransaction.findMany({
      select: { amount: true },
    });
    const balance = transactions.reduce((sum, entry) => sum + entry.amount, 0);

    if (balance < item.price) {
      throw new ServiceError("积分不足", ErrorCode.InsufficientBalance);
    }

    await tx.pointsTransaction.create({
      data: {
        type: "SPEND",
        amount: -item.price,
        balanceAfter: balance - item.price,
        description: `购买 ${item.name}`,
      },
    });

    await tx.inventory.upsert({
      where: {
        petId_shopItemId: {
          petId: pet.id,
          shopItemId: item.id,
        },
      },
      update: {
        quantity: { increment: 1 },
      },
      create: {
        petId: pet.id,
        shopItemId: item.id,
        quantity: 1,
      },
    });

    return { balance: balance - item.price, item };
  });
}

async function getFeedCooldownMinutes(): Promise<number> {
  const setting = await prisma.appSetting.findUnique({
    where: { key: "feedCooldownMinutes" },
  });
  const parsed = Number(setting?.value);
  return Number.isFinite(parsed) && parsed > 0
    ? parsed
    : DEFAULT_FEED_COOLDOWN_MINUTES;
}

export async function feedPet(shopItemId: number) {
  return prisma.$transaction(async (tx) => {
    const item = await tx.shopItem.findUnique({
      where: { id: shopItemId },
    });
    const pet = await tx.pet.findFirst({
      include: { species: true },
    });

    if (!item || !pet) {
      throw new ServiceError("商品或宠物不存在", ErrorCode.NotFound);
    }
    if (item.category !== "FOOD") {
      throw new ServiceError("这不是食物", ErrorCode.InvalidItem);
    }

    const owned = await tx.inventory.findUnique({
      where: {
        petId_shopItemId: {
          petId: pet.id,
          shopItemId: item.id,
        },
      },
    });
    if (!owned || owned.quantity < 1) {
      throw new ServiceError("还没有这个食物", ErrorCode.NotOwned);
    }

    const lastFeed = await tx.petEvent.findFirst({
      where: { petId: pet.id, type: "FEED" },
      orderBy: { createdAt: "desc" },
    });
    const cooldownMinutes = await getFeedCooldownMinutes();
    if (
      lastFeed &&
      Date.now() - lastFeed.createdAt.getTime() < cooldownMinutes * 60 * 1000
    ) {
      throw new ServiceError(
        `喂食冷却中，请等 ${cooldownMinutes} 分钟`,
        ErrorCode.FeedCooldown,
      );
    }

    let moodGain = 0;
    try {
      moodGain = (JSON.parse(item.effectJson) as { mood?: number }).mood ?? 0;
    } catch {
      moodGain = 0;
    }

    await tx.pet.update({
      where: { id: pet.id },
      data: { mood: Math.min(100, pet.mood + moodGain) },
    });
    await tx.inventory.update({
      where: { id: owned.id },
      data: { quantity: Math.max(0, owned.quantity - 1) },
    });
    await tx.petEvent.create({
      data: {
        petId: pet.id,
        type: "FEED",
        effectJson: JSON.stringify({ mood: moodGain }),
      },
    });

    return { pet, item, moodGain };
  });
}

export async function toggleEquip(shopItemId: number) {
  return prisma.$transaction(async (tx) => {
    const item = await tx.shopItem.findUnique({
      where: { id: shopItemId },
    });
    const pet = await tx.pet.findFirst();

    if (!item || !pet) {
      throw new ServiceError("商品或宠物不存在", ErrorCode.NotFound);
    }
    if (item.category !== "DECORATION") {
      throw new ServiceError("只有装扮可以穿戴", ErrorCode.InvalidItem);
    }

    const owned = await tx.inventory.findUnique({
      where: {
        petId_shopItemId: {
          petId: pet.id,
          shopItemId: item.id,
        },
      },
    });
    if (!owned || owned.quantity < 1) {
      throw new ServiceError("还没有这件装扮", ErrorCode.NotOwned);
    }

    const isEquipped = !owned.isEquipped;
    await tx.inventory.update({
      where: { id: owned.id },
      data: { isEquipped },
    });
    await tx.petEvent.create({
      data: {
        petId: pet.id,
        type: isEquipped ? "EQUIP" : "UNEQUIP",
        effectJson: JSON.stringify({ shopItemId: item.id }),
      },
    });

    return { pet, item, isEquipped };
  });
}

export async function getPetHomeSummary() {
  const [pet, balance, stats] = await Promise.all([
    getPetWithDetails(),
    getPointsBalance(),
    getStreakStats(),
  ]);
  return { pet, balance, stats };
}
