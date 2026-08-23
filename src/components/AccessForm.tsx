"use client";

import { KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AccessForm() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const response = await fetch("/api/access", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      setError(data?.error ?? "口令验证失败");
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="mb-4 flex items-center gap-2 text-slate-900">
        <KeyRound className="h-5 w-5 text-emerald-600" aria-hidden />
        <h1 className="text-lg font-semibold">进入你的学习世界</h1>
      </div>
      <label
        htmlFor="access-token"
        className="mb-1 block text-sm text-slate-600"
      >
        访问口令
      </label>
      <input
        id="access-token"
        type="password"
        value={token}
        onChange={(event) => setToken(event.target.value)}
        placeholder="请输入 ACCESS_TOKEN"
        className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
      />
      {error ? <p className="mb-3 text-sm text-rose-600">{error}</p> : null}
      <button
        type="submit"
        disabled={loading || token.length === 0}
        className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "验证中..." : "进入"}
      </button>
    </form>
  );
}
