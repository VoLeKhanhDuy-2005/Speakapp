import { Link } from 'react-router-dom'
import { useSessions, useTopics } from '@/api/hooks'
import { formatDateTime } from '@/lib/format'
import { S } from '@/strings'

export default function RecentSessions() {
  const { data, isPending, isError } = useSessions()
  const { data: topicsData } = useTopics()

  if (isPending || isError || !data) return null // lỗi không làm hỏng trang

  const now = Math.floor(Date.now() / 1000)
  const recent = [...data.sessions]
    .sort((a, b) => b.startedAtEpoch - a.startedAtEpoch)
    .slice(0, 3)

  if (recent.length === 0) return null

  return (
    <section className="rounded-3xl border border-white/95 bg-white/75 p-6 shadow-[0_12px_34px_rgba(79,102,190,0.07)] backdrop-blur-md">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-extrabold tracking-tight text-[#0c1a3e]">
          Phiên gần đây
        </h2>
        <Link
          to="/history"
          className="inline-flex items-center gap-1 text-sm font-semibold text-[#2575fc] hover:underline"
        >
          <span>Xem tất cả</span>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M6.25 3.75L10.5 8L6.25 12.25"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </div>
      <ul className="flex flex-col gap-2.5">
        {recent.map((s) => {
          const topic = topicsData?.topics.find((t) => t.topicId === s.topicId)
          const isActive = s.status === 'ACTIVE'
          const isCancelled = s.status === 'CANCELLED'
          const isExpired = isActive && now > s.startedAtEpoch + s.maxSeconds
          const isDisabled = isCancelled || isExpired

          const rowContent = (
            <div
              className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm transition-all ${
                isDisabled
                  ? 'border-slate-200/70 bg-slate-50/70 opacity-65'
                  : 'border-indigo-100/80 bg-white/80 hover:border-indigo-200 hover:bg-indigo-50/40'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                    isDisabled ? 'bg-slate-200/70 text-slate-400' : 'bg-indigo-50 text-[#4c6ef5]'
                  }`}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="3" y="9" width="3" height="6" rx="1.5" fill="currentColor" />
                    <rect x="9" y="5" width="3" height="14" rx="1.5" fill="currentColor" />
                    <rect x="15" y="7" width="3" height="10" rx="1.5" fill="currentColor" />
                  </svg>
                </span>
                <span className={`truncate font-semibold ${isDisabled ? 'text-slate-500' : 'text-[#0c1a3e]'}`}>
                  {topic?.title ?? s.topicId}
                </span>
              </div>
              <div className="ml-3 flex shrink-0 items-center gap-3">
                <span className="hidden text-xs font-medium text-slate-400 sm:inline">
                  {formatDateTime(s.startedAtEpoch)}
                </span>
                {isExpired ? (
                  <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
                    {S.historyExpired}
                  </span>
                ) : isCancelled ? (
                  <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
                    Đã hủy
                  </span>
                ) : isActive ? (
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                    {S.historyActive}
                  </span>
                ) : (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                    Đã hoàn tất
                  </span>
                )}
              </div>
            </div>
          )

          return (
            <li key={s.sessionId}>
              {isDisabled ? (
                rowContent
              ) : (
                <Link to={isActive ? `/talk/${s.topicId}` : `/sessions/${s.sessionId}`} className="block">
                  {rowContent}
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
