import { useState } from 'react'
import { useAuth } from 'react-oidc-context'
import { useTopics, useQuota } from '@/api/hooks'
import { describeError } from '@/api/errors'
import QuotaCard from '@/components/QuotaCard'
import TopicCard from '@/components/TopicCard'
import RecentSessions from '@/components/RecentSessions'
import Pagination from '@/components/Pagination'

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const
const TOPICS_PER_PAGE = 9
const LEVEL_ORDER: Record<string, number> = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 }

function levelRank(level?: string): number {
  return level ? (LEVEL_ORDER[level.toUpperCase()] ?? 99) : 99
}

export default function Home() {
  const auth = useAuth()
  const email =
    (auth.user?.profile?.email as string | undefined) ??
    (auth.user?.profile?.['cognito:username'] as string | undefined) ??
    ''
  const displayName = email ? email.split('@')[0] : ''

  const [selectedLevel, setSelectedLevel] = useState<string>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const trimmedSearch = search.trim().toLowerCase()
  const topics = useTopics({
    level: selectedLevel || undefined,
    page: trimmedSearch ? 1 : page,
    limit: trimmedSearch ? 50 : TOPICS_PER_PAGE,
  })
  const quota = useQuota()

  const activeTopicId = quota.data?.activeSession ? (quota.data.activeTopicId ?? null) : null
  const outOfQuota = !!(quota.data && quota.data.remainingSessions === 0)

  const sortedTopics = topics.data
    ? [...topics.data.topics]
        .filter((t) => t.active !== false)
        .filter((t) => {
          if (!trimmedSearch) return true
          return (
            (t.title ?? '').toLowerCase().includes(trimmedSearch) ||
            (t.role ?? '').toLowerCase().includes(trimmedSearch) ||
            (t.topicId ?? '').toLowerCase().includes(trimmedSearch)
          )
        })
        .sort((a, b) => {
          const ld = levelRank(a.level) - levelRank(b.level)
          return ld !== 0 ? ld : (a.title ?? a.topicId ?? '').localeCompare(b.title ?? b.topicId ?? '')
        })
    : []

  const totalDisplayed = trimmedSearch ? sortedTopics.length : (topics.data?.total ?? sortedTopics.length)
  const totalPagesDisplayed = trimmedSearch
    ? Math.ceil(sortedTopics.length / TOPICS_PER_PAGE)
    : (topics.data?.totalPages ?? 1)
  const visibleTopics = trimmedSearch
    ? sortedTopics.slice((page - 1) * TOPICS_PER_PAGE, page * TOPICS_PER_PAGE)
    : sortedTopics

  return (
    <div className="flex flex-col gap-8">
      {/* Welcome Hero Banner + Quota */}
      <section
        className="relative overflow-hidden rounded-3xl border border-white/95 p-7 shadow-[0_14px_40px_rgba(79,102,190,0.09)] backdrop-blur-md sm:p-10"
        style={{
          background:
            'linear-gradient(108deg, rgba(255,255,255,0.88) 0%, rgba(244,247,255,0.86) 52%, rgba(224,232,255,0.82) 100%)',
        }}
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-80 w-80 rounded-full bg-indigo-200/45 blur-3xl" />
        <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          {/* Left: Badge, Greeting, Subtitle & Quota */}
          <div className="flex-1 lg:max-w-[64%]">
            <div className="mb-3.5 inline-flex items-center gap-2 rounded-full border border-indigo-200/70 bg-[#e6ecff]/85 px-4 py-1.5 text-sm font-semibold text-[#3451d1]">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M7 1.5L8.35 5.45L12.3 6.8L8.35 8.15L7 12.1L5.65 8.15L1.7 6.8L5.65 5.45L7 1.5Z"
                  fill="#4c6ef5"
                />
              </svg>
              Luyện nói tiếng Anh cùng AI
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-[#0c1a3e] sm:text-5xl">
              Xin chào
              {displayName && (
                <>
                  ,{' '}
                  <span
                    className="bg-clip-text text-transparent"
                    style={{
                      backgroundImage:
                        'linear-gradient(95deg, #22b8cf 0%, #4c6ef5 55%, #9775fa 100%)',
                    }}
                  >
                    {displayName}
                  </span>
                </>
              )}
              !
            </h1>
            <p className="mt-3 text-base text-[#4a5772] sm:text-lg">
              Chọn chủ đề bên dưới để bắt đầu luyện nói và cải thiện phát âm của bạn.
            </p>

            {/* Quota bar integrated neatly on the left */}
            <div className="mt-6 max-w-2xl">
              {quota.isPending && (
                <div className="h-24 animate-pulse rounded-2xl bg-white/70" />
              )}
              {quota.data && <QuotaCard quota={quota.data} />}
            </div>
          </div>

          {/* Right: 3D Robot Mascot + Concentric Rings + Speech Bubble + Waveforms */}
          <div className="relative hidden shrink-0 items-center justify-center lg:flex lg:w-[400px] xl:w-[460px]">
            {/* Concentric soft glowing rings behind robot */}
            <div
              className="pointer-events-none absolute h-[300px] w-[300px] rounded-full border border-white/65 xl:h-[340px] xl:w-[340px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(219, 234, 254, 0.7) 0%, rgba(199, 210, 254, 0.3) 58%, transparent 75%)',
              }}
            />
            <div className="pointer-events-none absolute h-[220px] w-[220px] rounded-full border border-white/55 xl:h-[250px] xl:w-[250px]" />

            {/* Speech bubble */}
            <div className="animate-float-slow absolute left-0 top-0 z-20 -rotate-6 rounded-[22px] border border-white/95 bg-white/92 px-5 py-3 shadow-[0_10px_26px_rgba(79,102,190,0.14)] backdrop-blur-md">
              <p className="text-[15px] font-bold leading-snug text-[#273c85]">
                Let&apos;s speak
                <br />
                English!
              </p>
              <div className="absolute -bottom-1.5 right-6 h-3.5 w-3.5 rotate-45 border-b border-r border-white/95 bg-white/92" />
            </div>

            {/* Subtle sparkle rays top-right */}
            <svg
              className="pointer-events-none absolute right-6 top-0 z-20"
              width="38"
              height="38"
              viewBox="0 0 34 34"
              fill="none"
              aria-hidden="true"
            >
              <path d="M6 16L14 4" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" />
              <path d="M13 21L26 12" stroke="#818cf8" strokeWidth="3" strokeLinecap="round" />
              <path d="M16 28L28 26" stroke="#a5b4fc" strokeWidth="2.5" strokeLinecap="round" />
            </svg>

            {/* Decorative waveform left */}
            <div className="pointer-events-none absolute bottom-8 left-2 flex h-12 items-center gap-1.5 opacity-60">
              {[12, 22, 14, 30, 18, 24, 12].map((h, i) => (
                <span
                  key={i}
                  className="w-1.5 rounded-full bg-[#748ffc]"
                  style={{ height: `${h}px` }}
                />
              ))}
            </div>

            <img
              src="/hero-robot.jpg"
              alt="SpeakApp AI"
              className="relative z-10 -my-5 h-72 w-72 select-none object-contain mix-blend-multiply xl:h-80 xl:w-80"
              style={{
                WebkitMaskImage:
                  'radial-gradient(circle at 50% 50%, black 46%, transparent 72%)',
                maskImage:
                  'radial-gradient(circle at 50% 50%, black 46%, transparent 72%)',
              }}
            />

            {/* Decorative waveform right */}
            <div className="pointer-events-none absolute bottom-10 right-2 flex h-12 items-center gap-1.5 opacity-60">
              {[14, 24, 16, 32, 20, 14].map((h, i) => (
                <span
                  key={i}
                  className="w-1.5 rounded-full bg-[#748ffc]"
                  style={{ height: `${h}px` }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Topics Grid */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0c1a3e]">
              Chủ đề luyện nói
            </h2>
            {topics.data && (
              <span className="rounded-full bg-[#e6ecff] px-3 py-0.5 text-sm font-bold text-[#3451d1]">
                {totalDisplayed}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Keyword Search */}
            <div className="relative">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                width="15"
                height="15"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
                <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Tìm chủ đề..."
                className="w-52 rounded-full border border-white/95 bg-white/85 py-1.5 pl-9 pr-4 text-xs font-medium text-[#0c1a3e] shadow-xs outline-none backdrop-blur-md placeholder:text-slate-400 focus:border-[#2575fc] sm:w-64"
              />
            </div>

            {/* CEFR Level Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/95 bg-white/75 p-1 shadow-xs backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                setSelectedLevel('')
                setPage(1)
              }}
              className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-bold transition-all ${
                selectedLevel === ''
                  ? 'bg-[#2575fc] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-indigo-50 hover:text-[#2575fc]'
              }`}
            >
              Tất cả
            </button>
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setSelectedLevel(selectedLevel === lvl ? '' : lvl)
                  setPage(1)
                }}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-all ${
                  selectedLevel === lvl
                    ? 'bg-[#2575fc] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-indigo-50 hover:text-[#2575fc]'
                }`}
              >
                {lvl}
              </button>
            ))}
            </div>
          </div>
        </div>

        {topics.isPending && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl bg-white/60" />
            ))}
          </div>
        )}

        {topics.isError && (
          <div className="rounded-2xl border border-red-200 bg-red-50/90 p-5 text-red-700 shadow-xs">
            <p className="font-medium">{describeError(topics.error)}</p>
            <button
              type="button"
              onClick={() => void topics.refetch()}
              className="mt-3 cursor-pointer rounded-full bg-red-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              Thử lại
            </button>
          </div>
        )}

        {!topics.isPending && !topics.isError && sortedTopics.length === 0 && (
          <div className="rounded-2xl border border-white/90 bg-white/70 p-8 text-center text-slate-500">
            Chưa có chủ đề nào.
          </div>
        )}

        {visibleTopics.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleTopics.map((t) => {
                const isActiveTopic = activeTopicId === t.topicId
                const isDisabled = outOfQuota && !isActiveTopic
                return (
                  <TopicCard
                    key={t.topicId}
                    topic={t}
                    isActiveTopic={isActiveTopic}
                    disabled={isDisabled}
                    disabledReason={isDisabled ? 'Hết lượt hôm nay.' : undefined}
                  />
                )
              })}
            </div>
            <Pagination
              page={trimmedSearch ? page : (topics.data?.page ?? page)}
              totalPages={totalPagesDisplayed}
              total={totalDisplayed}
              onPageChange={setPage}
            />
          </>
        )}
      </section>

      {/* Recent Sessions */}
      <RecentSessions />
    </div>
  )
}
