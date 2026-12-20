import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMistakes, useSessions, useTopics } from '@/api/hooks'
import { describeError } from '@/api/errors'
import { formatDateTime, formatDuration } from '@/lib/format'
import { S } from '@/strings'
import Pagination from '@/components/Pagination'
import type { SessionItem, Topic } from '@/api/types'

const SESSIONS_PER_PAGE = 6

function TopicThumbnail() {
  return (
    <div
      className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl shadow-xs"
      style={{ background: 'linear-gradient(135deg, #dbeafe 0%, #c7d2fe 100%)' }}
    >
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="9" width="3" height="6" rx="1.5" fill="#4f6ef7" />
        <rect x="8.5" y="5" width="3" height="14" rx="1.5" fill="#2563eb" />
        <rect x="14" y="7" width="3" height="10" rx="1.5" fill="#6366f1" />
        <rect x="19.5" y="10" width="2.5" height="4" rx="1.25" fill="#818cf8" />
      </svg>
    </div>
  )
}

function HistorySessionCard({
  session,
  topic,
  now,
}: {
  session: SessionItem
  topic?: Topic
  now: number
}) {
  const isActive = session.status === 'ACTIVE'
  const isCancelled = session.status === 'CANCELLED'
  const isExpired = isActive && now > session.startedAtEpoch + session.maxSeconds
  const isCompleted = !isActive && !isCancelled

  const mistakesQuery = useMistakes(isCompleted ? session.sessionId : null, false)
  const analysisStatus = mistakesQuery.data?.analysisStatus
  const mistakes = mistakesQuery.data?.mistakes ?? []
  const firstMistake = mistakes[0]

  const cardInner = (
    <div
      className={`group flex flex-col gap-4 rounded-2xl border bg-white/85 px-5 py-4.5 shadow-[0_8px_28px_rgba(79,102,190,0.07)] backdrop-blur-md transition-all duration-200 lg:flex-row lg:items-center lg:gap-6 ${
        isExpired || isCancelled
          ? 'border-slate-200/70 opacity-65'
          : 'border-white/95 hover:-translate-y-0.5 hover:border-[#60a5fa] hover:shadow-[0_14px_34px_rgba(37,117,252,0.13)]'
      }`}
    >
      {/* Left: Thumbnail + Info */}
      <div className="flex min-w-0 items-center gap-4 lg:w-[390px] lg:shrink-0">
        <TopicThumbnail />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[17px] font-extrabold text-[#0c1a3e] transition-colors group-hover:text-[#1b6cf5]">
            {topic?.title ?? session.topicId}
          </h3>

          {/* Date & Duration */}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1">
              <svg width="13" height="13" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <rect x="3" y="4.5" width="14" height="12.5" rx="2" stroke="currentColor" strokeWidth="1.6" />
                <path d="M3 8.5H17M7 2.5V5.5M13 2.5V5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              {formatDateTime(session.startedAtEpoch)}
            </span>
            {session.usedSeconds !== undefined && (
              <>
                <span className="text-slate-300">|</span>
                <span className="inline-flex items-center gap-1">
                  <svg width="13" height="13" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.6" />
                    <path d="M10 6.5V10L12.5 11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                  {formatDuration(session.usedSeconds)}
                </span>
              </>
            )}
          </div>

          {/* Mistake count pill + CEFR */}
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
            {isCompleted && mistakesQuery.isPending && (
              <span className="h-5 w-24 animate-pulse rounded-full bg-slate-100" />
            )}
            {isCompleted && analysisStatus === 'ANALYZED' && mistakes.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 font-bold text-rose-600">
                <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[10px] text-white">
                  !
                </span>
                Có {mistakes.length} lỗi sai
              </span>
            )}
            {isCompleted && analysisStatus === 'ANALYZED' && mistakes.length === 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-600">
                ✓ Không có lỗi sai
              </span>
            )}
            {isCompleted && (analysisStatus === 'PENDING' || analysisStatus === 'QUEUED') && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-[#3451d1]">
                Đang phân tích...
              </span>
            )}
            {topic?.level && (
              <>
                <span className="text-slate-300">|</span>
                <span className="font-semibold text-slate-500">CEFR: {topic.level}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Vertical Divider */}
      <div className="hidden h-14 w-px shrink-0 bg-slate-200/80 lg:block" />

      {/* Middle: Highlighted Mistake */}
      <div className="min-w-0 flex-1">
        {isCompleted && firstMistake ? (
          <div className="text-sm">
            <p className="font-bold text-[#0c1a3e]">Lỗi nổi bật:</p>
            <p className="mt-1 line-clamp-2 leading-relaxed text-[#4a5772]">
              &ldquo;{firstMistake.original}&rdquo;{' '}
              <span className="mx-1 text-slate-400">→</span>{' '}
              <span className="font-semibold text-[#2563eb] underline decoration-blue-300 underline-offset-2">
                &ldquo;{firstMistake.correction}&rdquo;
              </span>
            </p>
          </div>
        ) : (
          <div className="hidden lg:block" />
        )}
      </div>

      {/* Right: Status Pill + CTA */}
      <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-slate-100 pt-3 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
        {isExpired ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">
            {S.historyExpired}
          </span>
        ) : isCancelled ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">
            Đã hủy
          </span>
        ) : isActive ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
            {S.historyActive}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] text-white">
              ✓
            </span>
            Đã hoàn tất
          </span>
        )}

        {!isExpired && !isCancelled && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/90 bg-white px-4 py-2 text-xs font-bold text-[#2563eb] shadow-xs transition-all group-hover:border-[#60a5fa] group-hover:bg-[#eff6ff] sm:text-sm">
            <span>{isActive ? 'Tiếp tục phiên' : 'Xem chi tiết lỗi sai'}</span>
            <span>→</span>
          </span>
        )}
      </div>
    </div>
  )

  if (isExpired || isCancelled) {
    return cardInner
  }

  return (
    <Link to={isActive ? `/talk/${session.topicId}` : `/sessions/${session.sessionId}`} className="block">
      {cardInner}
    </Link>
  )
}

export default function History() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [hasMistakes, setHasMistakes] = useState<'' | 'true' | 'false'>('')

  const trimmedSearch = search.trim().toLowerCase()
  const { data, isPending, isError, error, refetch } = useSessions({
    page: trimmedSearch ? 1 : page,
    limit: trimmedSearch ? 50 : SESSIONS_PER_PAGE,
    status: status || undefined,
    hasMistakes: hasMistakes === '' ? undefined : hasMistakes === 'true',
  })
  const { data: topicsData } = useTopics({ limit: 50 })

  const now = Math.floor(Date.now() / 1000)
  const allSessions = data?.sessions ?? []
  const filteredSessions = trimmedSearch
    ? allSessions.filter((s) => {
        const topic = topicsData?.topics.find((t) => t.topicId === s.topicId)
        return (
          (topic?.title ?? '').toLowerCase().includes(trimmedSearch) ||
          s.topicId.toLowerCase().includes(trimmedSearch)
        )
      })
    : allSessions

  const totalDisplayed = trimmedSearch ? filteredSessions.length : (data?.total ?? filteredSessions.length)
  const totalPagesDisplayed = trimmedSearch
    ? Math.ceil(filteredSessions.length / SESSIONS_PER_PAGE)
    : (data?.totalPages ?? 1)
  const sessions = trimmedSearch
    ? filteredSessions.slice((page - 1) * SESSIONS_PER_PAGE, page * SESSIONS_PER_PAGE)
    : filteredSessions

  const hasAnyFilter = !!(trimmedSearch || status || hasMistakes)

  const resetFilters = () => {
    setSearch('')
    setStatus('')
    setHasMistakes('')
    setPage(1)
  }

  return (
    <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0c1a3e]">
            Lịch sử luyện nói
          </h1>
          {data && (
            <span className="rounded-full bg-[#e6ecff] px-3 py-0.5 text-sm font-bold text-[#3451d1]">
              {totalDisplayed}
            </span>
          )}
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-105"
          style={{
            background: 'linear-gradient(90deg, #1b6cf5 0%, #2575fc 55%, #1668f2 100%)',
            boxShadow: '0 8px 20px -4px rgba(37, 117, 252, 0.42)',
          }}
        >
          <span>Luyện chủ đề mới</span>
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

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/95 bg-white/80 p-4 shadow-xs backdrop-blur-md">
        {/* Keyword Search */}
        <div className="relative">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            width="14"
            height="14"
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
            placeholder="Tìm theo chủ đề..."
            className="w-48 rounded-xl border border-indigo-100 bg-white py-2 pl-8 pr-3 text-xs font-semibold text-[#0c1a3e] outline-none placeholder:font-normal placeholder:text-slate-400 focus:border-[#2575fc] sm:w-56"
          />
        </div>

        {/* Session status filter */}
        <select
          aria-label="Lọc theo trạng thái phiên"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value)
            setPage(1)
          }}
          className="rounded-xl border border-indigo-100 bg-white px-3.5 py-2 text-xs font-semibold text-[#0c1a3e] outline-none focus:border-[#2575fc]"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="COMPLETED">Đã hoàn tất</option>
          <option value="ACTIVE">Đang diễn ra</option>
          <option value="CANCELLED">Đã hủy</option>
        </select>

        {/* Has mistakes toggle pills */}
        <div className="flex items-center gap-1 rounded-full border border-indigo-100 bg-indigo-50/40 p-1">
          {[
            { value: '' as const, label: 'Tất cả' },
            { value: 'true' as const, label: 'Có lỗi sai' },
            { value: 'false' as const, label: 'Không có lỗi' },
          ].map((opt) => (
            <button
              key={opt.value || 'all'}
              type="button"
              onClick={() => {
                setHasMistakes(opt.value)
                setPage(1)
              }}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-all ${
                hasMistakes === opt.value
                  ? 'bg-[#2575fc] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#2575fc]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {hasAnyFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="ml-auto cursor-pointer rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {isPending && (
        <ul className="flex flex-col gap-4">
          {[1, 2, 3].map((i) => (
            <li key={i} className="h-28 animate-pulse rounded-2xl bg-white/70" />
          ))}
        </ul>
      )}

      {isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50/90 p-5 text-sm text-red-700 shadow-xs">
          <p className="font-medium">{describeError(error)}</p>
          <button
            onClick={() => void refetch()}
            className="mt-3 cursor-pointer rounded-full bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
          >
            {S.retry}
          </button>
        </div>
      )}

      {!isPending && !isError && sessions.length === 0 && (
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-white/95 bg-white/75 px-6 py-16 text-center shadow-[0_14px_40px_rgba(79,102,190,0.08)] backdrop-blur-md">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-[#4c6ef5]">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="9" width="3" height="6" rx="1.5" fill="currentColor" />
              <rect x="9" y="5" width="3" height="14" rx="1.5" fill="currentColor" />
              <rect x="15" y="7" width="3" height="10" rx="1.5" fill="currentColor" />
            </svg>
          </span>
          <p className="text-base font-medium text-[#4a5772]">
            {hasAnyFilter ? 'Không có phiên nào khớp với bộ lọc hiện tại.' : S.historyEmpty}
          </p>
          {hasAnyFilter ? (
            <button
              type="button"
              onClick={resetFilters}
              className="cursor-pointer rounded-full bg-[#2575fc] px-6 py-2.5 text-sm font-semibold text-white hover:brightness-105"
            >
              Xóa bộ lọc
            </button>
          ) : (
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition-all hover:brightness-105"
              style={{
                background: 'linear-gradient(90deg, #1b6cf5 0%, #2575fc 55%, #1668f2 100%)',
                boxShadow: '0 10px 24px -4px rgba(37, 117, 252, 0.42)',
              }}
            >
              Chọn chủ đề ngay
            </Link>
          )}
        </div>
      )}

      {sessions.length > 0 && (
        <div className="flex flex-col gap-4">
          <ul className="flex flex-col gap-4">
            {sessions.map((s) => {
              const topic = topicsData?.topics.find((t) => t.topicId === s.topicId)
              return (
                <li key={s.sessionId}>
                  <HistorySessionCard session={s} topic={topic} now={now} />
                </li>
              )
            })}
          </ul>
          <Pagination
            page={trimmedSearch ? page : (data?.page ?? page)}
            totalPages={totalPagesDisplayed}
            total={totalDisplayed}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  )
}
