import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { buyShopItem, feedPet, toggleEquip } from "@/lib/services/petService";
import { resetDynamicState, seedTestData } from "../helpers/seedTestData";

beforeAll(seedTestData);

beforeEach(async () => {
  await resetDynamicState();
  await prisma.pointsTransaction.create({
    data: {
      type: "EARN",
      amount: 100,
      balanceAfter: 100,
      description: "测试初始积分",
    },
  });
});

describe("shop and pet actions", () => {
  it("buys food, feeds the pet, and enforces cooldown", async () => {
    const berry = await prisma.shopItem.findUniqueOrThrow({
      where: { name: "树果" },
    });

    await buyShopItem(berry.id);
    await buyShopItem(berry.id);

    const petBefore = await prisma.pet.findFirstOrThrow();
    await feedPet(berry.id);
    const petAfter = await prisma.pet.findUniqueOrThrow({
      where: { id: petBefore.id },
    });

    expect(petAfter.mood).toBe(75);
    await expect(feedPet(berry.id)).rejects.toThrow("冷却");
  });

  it("rejects purchase when balance is not enough", async () => {
    await prisma.pointsTransaction.deleteMany();
    await prisma.pointsTransaction.create({
      data: {
        type: "EARN",
        amount: 10,
        balanceAfter: 10,
        description: "测试小额积分",
      },
    });

    const crown = await prisma.shopItem.findUniqueOrThrow({
      where: { name: "小皇冠" },
    });

    await expect(buyShopItem(crown.id)).rejects.toThrow("积分不足");
  });

  it("buys a decoration and toggles equip state", async () => {
    const crown = await prisma.shopItem.findUniqueOrThrow({
      where: { name: "小皇冠" },
    });

    await buyShopItem(crown.id);

    await toggleEquip(crown.id);
    const equipped = await prisma.inventory.findFirstOrThrow({
      where: { shopItemId: crown.id },
    });
    expect(equipped.isEquipped).toBe(true);

    await toggleEquip(crown.id);
    const unequipped = await prisma.inventory.findFirstOrThrow({
      where: { shopItemId: crown.id },
    });
    expect(unequipped.isEquipped).toBe(false);
  });
});
