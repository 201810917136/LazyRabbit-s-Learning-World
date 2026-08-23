"use client";

import { CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function CompleteLessonButton({ completed }: { completed: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (completed) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
        <CheckCircle2 className="h-5 w-5" aria-hidden />
        今日打卡已完成，+10 积分已到账
      </div>
    );
  }

  async function handleComplete() {
    setLoading(true);
    setError("");
    const response = await fetch("/api/lessons/today/complete", {
      method: "POST",
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      setError(data?.error ?? "打卡失败，请重试");
      setLoading(false);
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleComplete}
        disabled={loading}
        className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "打卡中..." : "完成跟读打卡 +10 积分"}
      </button>
      {error ? (
        <p className="mt-2 text-center text-sm text-rose-600">{error}</p>
      ) : null}
    </div>
  );
}
