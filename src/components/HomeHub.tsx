import { useState } from "react";
import { ArrowLeft, Bookmark, BookOpen, Check, Clock, FlaskConical, Flame, GitCompareArrows, Layers, Play, Target, Trophy, Wrench, Zap } from "lucide-react";
import { ALL_LESSONS, TRACKS } from "../data/courses";
import { TOOLS } from "../data/tools";
import { useStore } from "../lib/store";
import { computeXP, coursesLabel, dayKey, getActiveOrNextLesson, GOAL_TRACKS, hoursLabel, orderedTracks, parseDuration, primaryTrack, rankFor, RANKS, streakFrom, trackSeconds, trackStats } from "../lib/progress";
import type { Track } from "../types";
import { LangEmblem } from "./ui/Emblems";
import { Thumbnail } from "./ui/Thumbnail";
import { CodeBlock } from "./ui/CodeBlock";
import Comparator from "./Comparator";

type Filter = "all" | "web" | "mobile" | "data" | "cs" | "saved";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "web", label: "الويب" },
  { id: "mobile", label: "الموبايل" },
  { id: "data", label: "البيانات والذكاء الاصطناعي" },
  { id: "cs", label: "أساسيات وهندسة برمجيات" },
  { id: "saved", label: "دروسي المحفوظة" },
];

export function Progress({ value, color }: { value: number; color?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700/50" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-gradient-to-l from-cyan-400 to-blue-500 transition-all duration-500" style={{ width: `${value}%`, ...(color ? { background: color } : {}) }} />
    </div>
  );
}

function HeroDeck({ track }: { track: Track }) {
  const { data, go } = useStore();
  const [tab, setTab] = useState<"lesson" | "code">("lesson");
  const next = getActiveOrNextLesson(track, data);
  const stats = trackStats(track, data);
  const open = () => go({ view: "course", trackId: track.id, lessonId: next.lesson.videoId });

  return (
    <section className="glass relative overflow-hidden rounded-3xl p-4 sm:p-6 lg:p-7" aria-label="مسارك الحالي">
      <div className="pointer-events-none absolute -top-32 right-0 h-72 w-72 rounded-full blur-3xl" style={{ background: `${track.accent}26` }} />
      <div className="relative grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-300">
            <Target size={13} strokeWidth={1.75} />
            {data.goal === "all" ? (data.lastTrack ? "آخر مسار فتحته" : "مسار مقترح للبداية") : "مسارك المختار"}
          </span>
          <div className="mt-3 flex items-center gap-4 sm:mt-4 sm:items-start">
            <div className="shrink-0 [&>svg]:h-16 [&>svg]:w-16 sm:[&>svg]:h-[88px] sm:[&>svg]:w-[88px]">
              <LangEmblem id={track.id} size={88} />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-black sm:text-4xl">
                <bdi>{track.name}</bdi>
              </h2>
              <p className="mt-1 text-sm font-semibold text-slate-300">{track.arabicName}</p>
            </div>
          </div>
          <p className="mt-4 hidden max-w-2xl leading-8 text-slate-400 sm:block">{track.description}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs sm:mt-4">
            <span className="pill">
              <Clock size={13} strokeWidth={1.75} /> {hoursLabel(trackSeconds(track))}
            </span>
            <span className="pill">
              <BookOpen size={13} strokeWidth={1.75} /> {coursesLabel(track.lessons.length)}
            </span>
            <span className="pill">
              <Layers size={13} strokeWidth={1.75} /> {track.difficulty}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-3 sm:mt-5">
            <div className="flex-1">
              <Progress value={stats.pct} />
            </div>
            <span className="shrink-0 text-xs text-slate-400">
              {stats.done} من {stats.total} · {stats.pct}%
            </span>
          </div>
          <p className="mt-3 truncate text-sm text-slate-400 sm:mt-4">
            {next.complete ? "أتممت المسار بالكامل" : "الدرس التالي: "}
            {!next.complete && <span className="font-semibold text-slate-100">{next.lesson.title}</span>}
          </p>
          <div className="mt-3 flex flex-wrap gap-3 sm:mt-4">
            <button onClick={open} className="btn-primary w-full px-8 py-3.5 text-base sm:w-auto">
              {next.cta} <ArrowLeft size={19} strokeWidth={1.75} />
            </button>
            {next.complete && (
              <button onClick={() => go({ view: "certs", trackId: track.id })} className="btn-ghost">
                <Trophy size={16} strokeWidth={1.75} /> احصل على شهادتك
              </button>
            )}
          </div>
        </div>

        {/* IDE preview window */}
        <div className="min-w-0 overflow-hidden rounded-2xl border border-sky-400/20 bg-[#050A16] shadow-2xl shadow-black/50">
          <div className="flex items-center gap-2 border-b border-sky-400/12 px-3 py-2" dir="ltr">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
            <span className="ml-2 truncate font-mono text-xs text-slate-500">
              nawah / {track.id} / {track.fileName}
            </span>
          </div>
          <div className="flex gap-1 border-b border-sky-400/12 p-1.5" role="tablist">
            {(
              [
                ["lesson", "معاينة الدرس القادم"],
                ["code", "نظرة على كود اللغة"],
              ] as const
            ).map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-bold ${tab === id ? "bg-cyan-400/12 text-cyan-300" : "text-slate-400 hover:text-slate-200"}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="h-[260px] sm:h-[300px]">
            {tab === "lesson" ? (
              <button onClick={open} className="group relative block h-full w-full overflow-hidden text-right" aria-label={`تشغيل: ${next.lesson.title}`}>
                <Thumbnail key={next.lesson.videoId} videoId={next.lesson.videoId} alt="" />
                <span className="absolute inset-0 bg-gradient-to-t from-[#04070F] via-[#04070F]/40 to-transparent" />
                <span className="play-orb absolute left-1/2 top-[42%] h-16 w-16 -translate-x-1/2 -translate-y-1/2 group-hover:scale-110">
                  <Play size={26} strokeWidth={1.75} fill="currentColor" />
                </span>
                <span dir="ltr" className="absolute left-3 top-3 rounded-md bg-black/75 px-2 py-1 font-mono text-xs">
                  {next.lesson.duration}
                </span>
                <span className="absolute inset-x-0 bottom-0 p-4">
                  <span className="line-clamp-2 font-display text-sm font-bold leading-6">{next.lesson.title}</span>
                  <span className="mt-1 block text-xs text-slate-300">{next.lesson.instructor}</span>
                </span>
              </button>
            ) : (
              <CodeBlock code={track.starter} lang={track.starterLang} title={track.fileName} className="h-full !rounded-none !border-0" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function StatsSection() {
  const { data, update } = useStore();
  const { xp, lessons, tracks } = computeXP(data);
  const rank = rankFor(xp);
  const streak = streakFrom(data.activity);
  const today = dayKey();
  const minutes = Math.round(
    ALL_LESSONS.filter(({ lesson }) => data.completed[lesson.videoId] === today).reduce((s, { lesson }) => s + parseDuration(lesson.duration), 0) / 60,
  );

  return (
    <section className="mt-14" aria-labelledby="stats-h">
      <h2 id="stats-h" className="section-title">
        تقدّمك
      </h2>
      <p className="mt-1 text-sm text-slate-400">50 نقطة خبرة لكل درس تكمله، و250 نقطة إضافية لكل مسار تنهيه.</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="glass rounded-2xl p-5">
          <p className="stat-label">
            <Zap size={15} strokeWidth={1.75} className="text-cyan-300" /> نقاط الخبرة
          </p>
          <p dir="ltr" className="mt-2 text-right font-mono text-3xl font-bold text-cyan-300">{xp} XP</p>
          <p className="mt-2 text-xs text-slate-400">
            {lessons} دروس مكتملة، {tracks} مسارات منتهية
          </p>
        </div>
        <div className="glass rounded-2xl p-5">
          <p className="stat-label">
            <Trophy size={15} strokeWidth={1.75} className="text-blue-400" /> رتبة المطوّر
          </p>
          <p className="mt-2 font-display text-2xl font-black">{rank.current.name}</p>
          <div className="mt-3">
            <Progress value={rank.pct} />
          </div>
          <p className="mt-2 text-xs text-slate-400">{rank.next ? `\u2066${rank.next.min - xp} XP\u2069 للوصول إلى ${rank.next.name}` : "وصلت إلى أعلى رتبة"}</p>
          <ol className="mt-3 flex gap-1" aria-label="سلم الرتب">
            {RANKS.map((r, i) => (
              <li key={r.name} title={r.name} className={`h-1 flex-1 rounded-full ${i <= rank.index ? "bg-cyan-400" : "bg-slate-700"}`} />
            ))}
          </ol>
        </div>
        <div className="glass rounded-2xl p-5">
          <p className="stat-label">
            <Target size={15} strokeWidth={1.75} className="text-emerald-400" /> هدف الدراسة اليومي
          </p>
          <div className="mt-3 flex gap-2" role="radiogroup" aria-label="هدف الدراسة اليومي">
            {([20, 45, 90] as const).map((g) => (
              <button key={g} role="radio" aria-checked={data.dailyGoal === g} onClick={() => update(() => ({ dailyGoal: g }))} className={`chip flex-1 justify-center ${data.dailyGoal === g ? "chip-on" : ""}`}>
                {g} د
              </button>
            ))}
          </div>
          <div className="mt-3">
            <Progress value={Math.min(100, (minutes / data.dailyGoal) * 100)} color="#10B981" />
          </div>
          <p className="mt-2 text-xs text-slate-400">{minutes >= data.dailyGoal ? "حققت هدف اليوم" : `دروس أكملتها اليوم: ${minutes} من ${data.dailyGoal} دقيقة`}</p>
        </div>
        <div className="glass rounded-2xl p-5">
          <p className="stat-label">
            <Flame size={15} strokeWidth={1.75} className="text-sky-300" /> سلسلة الأيام
          </p>
          <p className="mt-2 font-mono text-3xl font-bold">{streak}</p>
          <div className="mt-2 flex gap-1.5" aria-hidden="true">
            {Array.from({ length: 7 }, (_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - (6 - i));
              const on = data.activity.includes(dayKey(d));
              return <span key={i} className={`h-5 flex-1 rounded ${on ? "bg-cyan-400/80" : "bg-slate-700/40"}`} />;
            })}
          </div>
          <p className="mt-2 text-xs text-slate-400">{streak ? "أيام متتالية أكملت فيها درساً" : "أكمل درساً اليوم لتبدأ سلسلتك"}</p>
        </div>
      </div>
    </section>
  );
}

export default function HomeHub() {
  const { data, go, toggleBookmark } = useStore();
  const [filter, setFilter] = useState<Filter>("all");
  const [compare, setCompare] = useState(false);
  const primary = primaryTrack(data.goal, data, data.lastTrack);
  const list = orderedTracks(data.goal).filter((t) => filter === "all" || (filter !== "saved" && t.categories.includes(filter)));
  const saved = ALL_LESSONS.filter(({ lesson }) => data.bookmarks.includes(lesson.videoId));

  const quick = [
    { icon: Layers, label: "اللغات التسع", run: () => document.getElementById("languages")?.scrollIntoView({ behavior: "smooth" }) },
    { icon: Wrench, label: `${TOOLS.length} برنامج وأداة`, run: () => go({ view: "tools" }) },
    { icon: FlaskConical, label: "مختبر المبرمج", run: () => go({ view: "lab" }) },
  ];

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:mb-5 sm:gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sm text-cyan-300">
            أهلاً <span className="font-bold">{data.name === "يا مبرمج" ? "يا مبرمج" : data.name}</span>
          </p>
          <h1 className="mt-1 font-display text-lg font-black leading-[1.5] sm:text-3xl 2xl:text-4xl">ابدأ البرمجة من الصفر... وامتلك أدوات المطورين في مكان واحد</h1>
        </div>
        <div className="grid shrink-0 grid-cols-3 gap-2 sm:flex">
          {quick.map((q) => (
            <button key={q.label} onClick={q.run} className="btn-ghost min-w-0 flex-col !gap-1 !px-1 !text-[11px] sm:flex-row sm:!gap-2 sm:!px-3.5 sm:!text-[13px]">
              <q.icon size={16} strokeWidth={1.75} className="shrink-0 text-cyan-300" /> <span className="max-w-full truncate">{q.label}</span>
            </button>
          ))}
        </div>
      </div>

      <HeroDeck key={primary.id} track={primary} />

      <section id="languages" className="mt-12 scroll-mt-20" aria-labelledby="lang-h">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="lang-h" className="section-title">
              اللغات والمسارات
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {TRACKS.length} مسارات و{ALL_LESSONS.length} كورساً عربياً على يوتيوب، مرتبة على مراحل.
            </p>
          </div>
          <button onClick={() => setCompare(true)} className="btn-ghost">
            <GitCompareArrows size={16} strokeWidth={1.75} className="text-cyan-300" /> قارن بين اللغات
          </button>
        </div>
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button key={f.id} onClick={() => setFilter(f.id)} aria-pressed={filter === f.id} className={`chip shrink-0 ${filter === f.id ? "chip-on" : ""}`}>
              {f.id === "saved" && <Bookmark size={13} strokeWidth={1.75} />}
              {f.label}
              {f.id === "saved" && saved.length > 0 && <span className="font-mono">({saved.length})</span>}
            </button>
          ))}
        </div>

        {filter === "saved" ? (
          saved.length === 0 ? (
            <div className="glass mt-5 rounded-2xl p-10 text-center text-slate-400">
              <Bookmark size={28} strokeWidth={1.75} className="mx-auto mb-3 text-cyan-300" />
              لم تحفظ أي درس بعد. افتح أي كورس واضغط «حفظ للمراجعة».
            </div>
          ) : (
            <div key="saved" className="anim-fade mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {saved.map(({ lesson, track }) => (
                <article key={lesson.videoId} className="glass overflow-hidden rounded-2xl">
                  <button onClick={() => go({ view: "course", trackId: track.id, lessonId: lesson.videoId })} className="relative block aspect-video w-full overflow-hidden" aria-label={lesson.title}>
                    <Thumbnail videoId={lesson.videoId} alt="" />
                    <span dir="ltr" className="absolute bottom-2 left-2 rounded bg-black/80 px-1.5 font-mono text-xs">
                      {lesson.duration}
                    </span>
                  </button>
                  <div className="p-3">
                    <h3 className="line-clamp-2 text-sm font-bold leading-6">{lesson.title}</h3>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                      <bdi>{track.name}</bdi>
                      <button onClick={() => toggleBookmark(lesson.videoId)} className="text-cyan-300 hover:underline">
                        إزالة
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )
        ) : (
          <div key={filter} className="anim-fade mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((t) => {
              const s = trackStats(t, data);
              const mine = GOAL_TRACKS[data.goal].includes(t.id);
              return (
                <button
                  key={t.id}
                  onClick={() => go({ view: "course", trackId: t.id })}
                  className="lang-card glass group rounded-2xl p-5 text-right"
                  style={{ ["--accent" as string]: t.accent }}
                >
                  <div className="flex items-start gap-4">
                    <LangEmblem id={t.id} size={68} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-black">
                          <bdi>{t.name}</bdi>
                        </h3>
                        {mine && <span className="rounded-full bg-cyan-400/12 px-2 py-0.5 text-[11px] font-bold text-cyan-300">ضمن مسارك</span>}
                        {s.complete && <Check size={16} strokeWidth={1.75} className="text-emerald-400" />}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-6 text-slate-400">{t.arabicName}</p>
                    </div>
                    <ArrowLeft size={18} strokeWidth={1.75} className="shrink-0 text-slate-500 transition group-hover:-translate-x-1 group-hover:text-cyan-300" />
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2 text-xs text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Play size={12} strokeWidth={1.75} />
                      {hoursLabel(trackSeconds(t))} • {coursesLabel(t.lessons.length)}
                    </span>
                    <span className="rounded-md border border-sky-400/20 px-2 py-0.5 text-slate-400">{t.difficulty}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <Progress value={s.pct} />
                    <span className="w-9 shrink-0 text-left font-mono text-xs text-slate-400">{s.pct}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <StatsSection />
      {compare && <Comparator onClose={() => setCompare(false)} />}
    </>
  );
}
