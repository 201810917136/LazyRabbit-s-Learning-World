"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function BuyButton({
  shopItemId,
  price,
  balance,
  disabled,
}: {
  shopItemId: number;
  price: number;
  balance: number;
  disabled: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const outOfBalance = balance < price;

  async function handleBuy() {
    setLoading(true);
    setMessage("");
    const response = await fetch("/api/shop/buy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shopItemId }),
    });
    const data = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    if (!response.ok) {
      setMessage(data?.error ?? "购买失败");
      setLoading(false);
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleBuy}
        disabled={disabled || loading || outOfBalance}
        className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {outOfBalance ? "积分不足" : loading ? "购买中..." : `${price} 分购买`}
      </button>
      {message ? <p className="mt-1 text-xs text-rose-600">{message}</p> : null}
    </div>
  );
}
