import Link from "next/link";
import Image from "next/image";
import { EquipButton } from "@/components/EquipButton";
import { FeedButton } from "@/components/FeedButton";
import { PetSprite } from "@/components/PetSprite";
import { getPetWithDetails } from "@/lib/services/petService";
import { parseEvolutionStages } from "@/lib/utils/petGrowth";

export default async function PetPage() {
  const pet = await getPetWithDetails();

  if (!pet) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <p className="text-slate-600">宠物还没有出现，请先运行 seed</p>
      </div>
    );
  }

  const food = pet.inventory.filter(
    (entry) => entry.shopItem.category === "FOOD" && entry.quantity > 0,
  );
  const decorations = pet.inventory.filter(
    (entry) => entry.shopItem.category === "DECORATION" && entry.quantity > 0,
  );
  const stages = parseEvolutionStages(pet.species.evolutionConfig);
  const currentStage =
    stages.find((stage) => stage.stage === pet.growthStage) ?? stages[0];
  const nextStage = pet.nextStage;
  const expProgress = nextStage
    ? Math.min(
        100,
        Math.round(
          ((pet.exp - (currentStage?.expNeeded ?? 0)) /
            Math.max(1, nextStage.expNeeded - (currentStage?.expNeeded ?? 0))) *
            100,
        ),
      )
    : 100;

  return (
    <div>
      <header className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">{pet.name}</h1>
          <p className="text-sm text-slate-500">{pet.growthStageName}</p>
        </div>
        <Link
          href="/shop"
          className="rounded-lg bg-emerald-100 px-3 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-200"
        >
          去商店
        </Link>
      </header>

      <section className="mb-4 rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm">
        <div className="mx-auto mb-4 w-fit">
          <PetSprite growthStage={pet.growthStage} size="lg" />
        </div>
        <div className="mx-auto max-w-sm text-left">
          <div className="mb-3">
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-slate-600">心情</span>
              <span className="font-medium text-slate-900">{pet.mood}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-amber-400"
                style={{ width: `${pet.mood}%` }}
              />
            </div>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-slate-600">成长</span>
              <span className="font-medium text-slate-900">
                {nextStage
                  ? `${nextStage.name}（${nextStage.expNeeded} 经验）`
                  : "已到最高阶段"}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-400"
                style={{ width: `${expProgress}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">
          背包里的食物
        </h2>
        {food.length === 0 ? (
          <p className="text-sm text-slate-500">还没有食物，去商店买一点吧</p>
        ) : (
          <ul className="space-y-2">
            {food.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between rounded-lg bg-orange-50 px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <Image
                    src={entry.shopItem.asset}
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className="h-6 w-6"
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {entry.shopItem.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      剩余 {entry.quantity} 个
                    </p>
                  </div>
                </div>
                <FeedButton
                  shopItemId={entry.shopItemId}
                  disabled={entry.quantity < 1}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">我的装扮</h2>
        {decorations.length === 0 ? (
          <p className="text-sm text-slate-500">还没有装扮，去商店挑一件吧</p>
        ) : (
          <ul className="space-y-2">
            {decorations.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between rounded-lg bg-sky-50 px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <Image
                    src={entry.shopItem.asset}
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className="h-6 w-6"
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {entry.shopItem.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {entry.isEquipped ? "已穿戴" : "未穿戴"}
                    </p>
                  </div>
                </div>
                <EquipButton
                  shopItemId={entry.shopItemId}
                  equipped={entry.isEquipped}
                  disabled={false}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
