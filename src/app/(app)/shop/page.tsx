import { BuyButton } from "@/components/BuyButton";
import { getPointsBalance } from "@/lib/services/lessonService";
import { getShopItemsWithStatus } from "@/lib/services/petService";
import Image from "next/image";

function effectLabel(item: { category: string; effectJson: string }): string {
  try {
    const effect = JSON.parse(item.effectJson) as { mood?: number };
    if (item.category === "FOOD") {
      return `+${effect.mood ?? 0} 心情`;
    }
    return "装扮宠物";
  } catch {
    return item.category === "FOOD" ? "食物" : "装扮";
  }
}

export default async function ShopPage() {
  const [items, balance] = await Promise.all([
    getShopItemsWithStatus(),
    getPointsBalance(),
  ]);
  const food = items.filter((item) => item.category === "FOOD");
  const decorations = items.filter((item) => item.category === "DECORATION");

  function renderItems(list: typeof items, emptyText: string): React.ReactNode {
    if (list.length === 0) {
      return <p className="text-sm text-slate-500">{emptyText}</p>;
    }
    return (
      <div className="grid grid-cols-2 gap-3">
        {list.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="mb-3 flex h-16 items-center justify-center rounded-lg bg-slate-50">
              <Image
                src={item.asset}
                alt={item.name}
                width={40}
                height={40}
                unoptimized
                className="h-10 w-10 object-contain"
              />
            </div>
            <p className="font-semibold text-slate-900">{item.name}</p>
            <p className="text-xs text-slate-500">{effectLabel(item)}</p>
            {item.category === "FOOD" && item.ownedQuantity > 0 ? (
              <p className="mt-1 text-xs text-amber-600">
                已拥有 {item.ownedQuantity} 个
              </p>
            ) : null}
            {item.category === "DECORATION" && item.ownedQuantity > 0 ? (
              <p className="mt-1 text-xs text-sky-600">
                {item.isEquipped ? "已穿戴" : "已拥有"}
              </p>
            ) : null}
            <div className="mt-3">
              <BuyButton
                shopItemId={item.id}
                price={item.price}
                balance={balance}
                disabled={
                  item.category === "DECORATION" &&
                  item.ownedQuantity > 0 &&
                  !item.isRepeatable
                }
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <header className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">宠物商店</h1>
          <p className="text-sm text-slate-500">用积分照顾你的精灵</p>
        </div>
        <div className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800">
          {balance} 分
        </div>
      </header>

      <section className="mb-5">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">食物</h2>
        {renderItems(food, "还没有食物商品")}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-slate-900">装扮</h2>
        {renderItems(decorations, "还没有装扮商品")}
      </section>
    </div>
  );
}
