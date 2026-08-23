"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function EquipButton({
  shopItemId,
  equipped,
  disabled,
}: {
  shopItemId: number;
  equipped: boolean;
  disabled: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleToggle() {
    setLoading(true);
    setMessage("");
    const response = await fetch("/api/pet/equip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shopItemId }),
    });
    const data = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    if (!response.ok) {
      setMessage(data?.error ?? "操作失败");
      setLoading(false);
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled || loading}
        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
          equipped
            ? "bg-slate-200 text-slate-700 hover:bg-slate-300"
            : "bg-sky-100 text-sky-700 hover:bg-sky-200"
        }`}
      >
        {loading ? "处理中..." : equipped ? "卸下" : "穿戴"}
      </button>
      {message ? <p className="mt-1 text-xs text-rose-600">{message}</p> : null}
    </div>
  );
}
