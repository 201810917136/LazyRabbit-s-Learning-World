import {
  getLessonHistory,
  getStreakStats,
  getTransactionHistory,
} from "@/lib/services/lessonService";

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
  }).format(date);
}

export default async function RecordsPage() {
  const [history, transactions, stats] = await Promise.all([
    getLessonHistory(),
    getTransactionHistory(),
    getStreakStats(),
  ]);

  return (
    <div>
      <header className="mb-5">
        <h1 className="text-xl font-bold text-slate-900">学习记录</h1>
        <p className="text-sm text-slate-500">每一步都算数</p>
      </header>

      <section className="mb-4 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
          <p className="text-2xl font-bold text-slate-900">{stats.streak}</p>
          <p className="text-xs text-slate-500">连续天数</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
          <p className="text-2xl font-bold text-slate-900">{stats.totalDays}</p>
          <p className="text-xs text-slate-500">累计天数</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
          <p className="text-2xl font-bold text-emerald-700">
            {transactions
              .filter((item) => item.type === "EARN")
              .reduce((sum, item) => sum + item.amount, 0)}
          </p>
          <p className="text-xs text-slate-500">累计积分</p>
        </div>
      </section>

      <section className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">每日学习</h2>
        {history.length === 0 ? (
          <p className="text-sm text-slate-500">还没有学习记录</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {history.map((record) => (
              <li key={record.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {record.lesson.sentence}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(record.completedAt)}
                  </p>
                </div>
                <span className="text-sm font-semibold text-emerald-600">
                  +{record.pointsEarned}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">积分流水</h2>
        {transactions.length === 0 ? (
          <p className="text-sm text-slate-500">还没有积分流水</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {transactions.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {item.description}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(item.createdAt)} · 余额 {item.balanceAfter}
                  </p>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    item.amount > 0 ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {item.amount > 0 ? "+" : ""}
                  {item.amount}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
