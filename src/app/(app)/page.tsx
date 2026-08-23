import Link from "next/link";
import Image from "next/image";
import { PetSprite } from "@/components/PetSprite";
import { getOrCreateTodayLesson } from "@/lib/services/lessonService";
import { getPetHomeSummary } from "@/lib/services/petService";

const dateLabelFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  month: "long",
  day: "numeric",
  weekday: "long",
});

export default async function HomePage() {
  const [lesson, petSummary] = await Promise.all([
    getOrCreateTodayLesson(),
    getPetHomeSummary(),
  ]);
  const { pet, balance, stats } = petSummary;

  return (
    <div>
      <header className="mb-6 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">
            {dateLabelFormatter.format(new Date())}
          </p>
          <h1 className="text-2xl font-bold text-slate-900">早上好</h1>
        </div>
        <div className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800">
          {balance} 分
        </div>
      </header>

      <Link
        href="/learn"
        className="mb-4 block rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-300"
      >
        <div className="mb-3 flex items-center gap-2">
          <Image
            src="/teachers/mia.svg"
            alt="Mia"
            width={28}
            height={28}
            unoptimized
            className="h-7 w-7 rounded-full object-cover"
          />
          <div>
            <p className="text-sm font-semibold text-slate-900">
              英语老师 Mia · 今日一句
            </p>
            <p className="text-xs text-slate-500">英语口语入门</p>
          </div>
        </div>
        <p className="text-xl font-semibold text-slate-900">
          {lesson.sentence}
        </p>
        <p className="mt-1 text-sm text-slate-600">{lesson.translation}</p>
        <p className="mt-3 text-sm font-medium text-emerald-600">
          {lesson.activityRecord ? "今日已打卡" : "去学习 →"}
        </p>
      </Link>

      <Link
        href="/pet"
        className="mb-4 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-amber-300"
      >
        {pet ? (
          <>
            <PetSprite growthStage={pet.growthStage} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-900">{pet.name}</p>
              <p className="text-xs text-slate-500">{pet.growthStageName}</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-amber-400"
                  style={{ width: `${pet.mood}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">心情 {pet.mood}%</p>
            </div>
          </>
        ) : (
          <p className="text-sm text-slate-500">宠物还没有出现</p>
        )}
      </Link>

      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/records"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-300"
        >
          <p className="text-2xl font-bold text-slate-900">{stats.streak} 天</p>
          <p className="text-sm text-slate-500">连续学习</p>
        </Link>
        <Link
          href="/records"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-300"
        >
          <p className="text-2xl font-bold text-slate-900">
            {stats.totalDays} 天
          </p>
          <p className="text-sm text-slate-500">累计学习</p>
        </Link>
      </div>
    </div>
  );
}
