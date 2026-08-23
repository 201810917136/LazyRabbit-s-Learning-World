import { CompleteLessonButton } from "@/components/CompleteLessonButton";
import { SentenceSpeaker } from "@/components/SentenceSpeaker";
import { getOrCreateTodayLesson } from "@/lib/services/lessonService";
import Image from "next/image";

export default async function LearnPage() {
  const lesson = await getOrCreateTodayLesson();
  const completed = Boolean(lesson.activityRecord);

  return (
    <div>
      <header className="mb-5 flex items-center gap-3">
        <Image
          src="/teachers/mia.svg"
          alt="Mia"
          width={44}
          height={44}
          unoptimized
          className="h-11 w-11 rounded-full object-cover"
        />
        <div>
          <h1 className="text-xl font-bold text-slate-900">今日学习</h1>
          <p className="text-sm text-slate-500">英语口语入门 · A1</p>
        </div>
      </header>

      <section className="mb-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-2xl font-bold leading-snug text-slate-900">
              {lesson.sentence}
            </p>
            {lesson.phonetic ? (
              <p className="mt-2 text-sm text-slate-500">{lesson.phonetic}</p>
            ) : null}
          </div>
          <SentenceSpeaker sentence={lesson.sentence} />
        </div>
        <p className="text-base text-slate-700">{lesson.translation}</p>
        {lesson.usage ? (
          <p className="mt-3 rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-800">
            使用场景：{lesson.usage}
          </p>
        ) : null}
        {lesson.source === "fallback" ? (
          <p className="mt-3 text-xs text-amber-600">今日句子来自内置句库</p>
        ) : null}
      </section>

      <section className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-2 text-sm font-semibold text-slate-900">
          跟读小提示
        </h2>
        <ol className="space-y-1 text-sm text-slate-600">
          <li>1. 先点播放，听一遍标准发音</li>
          <li>2. 跟着大声读 2-3 遍</li>
          <li>3. 确认自己读顺了，再完成打卡</li>
        </ol>
      </section>

      <CompleteLessonButton completed={completed} />
    </div>
  );
}
