"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function FeedButton({
  shopItemId,
  disabled,
}: {
  shopItemId: number;
  disabled: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleFeed() {
    setLoading(true);
    setMessage("");
    const response = await fetch("/api/pet/feed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shopItemId }),
    });
    const data = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    if (!response.ok) {
      setMessage(data?.error ?? "喂食失败");
      setLoading(false);
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleFeed}
        disabled={disabled || loading}
        className="rounded-lg bg-orange-100 px-3 py-1.5 text-xs font-medium text-orange-700 transition hover:bg-orange-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "喂食中..." : "喂食"}
      </button>
      {message ? <p className="mt-1 text-xs text-rose-600">{message}</p> : null}
    </div>
  );
}
