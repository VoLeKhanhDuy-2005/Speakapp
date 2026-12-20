import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMistakes, useSessions, useTopics } from '@/api/hooks'
import { apiFetch } from '@/api/client'
import { describeError } from '@/api/errors'
import { formatDateTime, formatDuration } from '@/lib/format'
import { loadPending, clearPending } from '@/lib/turns'
import { S } from '@/strings'
import type { CompleteResponse } from '@/api/types'

const SLOW_THRESHOLD_MS = 90_000

export default function Sessions() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const [filterCategory, setFilterCategory] = useState<string | null>(null)
  const [isSlow, setIsSlow] = useState(false)
  const [retrying, setRetrying] = useState(false)
  const pollStartRef = useRef(Date.now())

  const { data: sessionsData } = useSessions()
  const { data: topicsData } = useTopics()

  const session = sessionsData?.sessions.find((s) => s.sessionId === sessionId)
  const topic = topicsData?.topics.find((t) => t.topicId === session?.topicId)

  const isPolling = (status: string) => status === 'PENDING' || status === 'QUEUED'

  const { data, isPending, isError, error, refetch } = useMistakes(
    sessionId ?? null,
    true,
  )

  // Phát hiện slow (>90s vẫn đang poll)
  useEffect(() => {
    if (!data) return
    if (!isPolling(data.analysisStatus)) return
    const elapsed = Date.now() - pollStartRef.current
    if (elapsed >= SLOW_THRESHOLD_MS) setIsSlow(true)
  }, [data])

  // Reset slow khi refetch thủ công
  const handleCheckAgain = () => {
    setIsSlow(false)
    pollStartRef.current = Date.now()
    void refetch()
  }

  // Gửi lại /complete từ bản sao lưu
  const handleRetryAnalysis = async () => {
    if (!sessionId) return
    const turns = loadPending(sessionId)
    if (!turns || turns.length === 0) return
    setRetrying(true)
    try {
      await apiFetch<CompleteResponse>(`/voice-sessions/${sessionId}/complete`, {
        method: 'POST',
        body: { turns },
      })
      clearPending(sessionId)
      void refetch()
    } catch {
      // vẫn cho xem trang
    } finally {
      setRetrying(false)
    }
  }

  const hasPending = sessionId ? (loadPending(sessionId)?.length ?? 0) > 0 : false

  if (!sessionId) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-white/95 bg-white/75 p-8 text-center text-slate-500 backdrop-blur-md">
        Session không hợp lệ.
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      {/* Header Card */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-white/95 bg-white/75 p-6 shadow-[0_14px_40px_rgba(79,102,190,0.08)] backdrop-blur-md sm:flex-row sm:items-center sm:p-7">
        <div>
          <span className="mb-2 inline-flex items-center rounded-full bg-[#e6ecff] px-3 py-0.5 text-xs font-bold text-[#3451d1]">
            Kết quả phân tích AI
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0c1a3e] sm:text-3xl">
            {topic?.title ?? session?.topicId ?? 'Kết quả phiên'}
          </h1>
          {session && (
            <p className="mt-1.5 text-sm font-medium text-[#4a5772]">
              {formatDateTime(session.startedAtEpoch)}
              {session.usedSeconds !== undefined && (
                <> · {formatDuration(session.usedSeconds)}</>
              )}
            </p>
          )}
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {session?.topicId && (
            <button
              onClick={() => navigate(`/talk/${session.topicId}`)}
              className="cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-105"
              style={{
                background: 'linear-gradient(90deg, #1b6cf5 0%, #2575fc 55%, #1668f2 100%)',
                boxShadow: '0 8px 20px -4px rgba(37, 117, 252, 0.42)',
              }}
            >
              {S.resultsPracticeAgain}
            </button>
          )}
          <Link
            to="/history"
            className="rounded-full border border-indigo-100 bg-white/85 px-4 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:border-indigo-200 hover:text-[#2575fc]"
          >
            Về Lịch sử
          </Link>
          <Link
            to="/"
            className="rounded-full border border-indigo-100 bg-white/85 px-4 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:border-indigo-200 hover:text-[#2575fc]"
          >
            Về Luyện nói
          </Link>
        </div>
      </div>

      {/* Loading */}
      {isPending && (
        <div className="flex items-center justify-center gap-3.5 rounded-3xl border border-white/95 bg-white/75 p-10 text-[#4a5772] backdrop-blur-md">
          <div
            className="h-7 w-7 animate-spin rounded-full border-[3px] border-indigo-100"
            style={{ borderTopColor: '#2575fc', borderRightColor: '#7c5dfa' }}
          />
          <span className="font-semibold">Đang tải kết quả…</span>
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50/90 p-5 text-sm text-red-700">
          <p className="font-medium">{describeError(error)}</p>
          <button
            onClick={() => void refetch()}
            className="mt-3 cursor-pointer rounded-full bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
          >
            {S.retry}
          </button>
        </div>
      )}

      {data && (
        <>
          {/* NOT_SUBMITTED */}
          {data.analysisStatus === 'NOT_SUBMITTED' && (
            <div className="rounded-3xl border border-white/95 bg-white/75 p-8 text-center text-[#4a5772] backdrop-blur-md">
              {S.resultsNoContent}
            </div>
          )}

          {/* PENDING / QUEUED */}
          {isPolling(data.analysisStatus) && (
            <div className="rounded-3xl border border-white/95 bg-white/75 p-8 shadow-[0_12px_34px_rgba(79,102,190,0.08)] backdrop-blur-md">
              {!isSlow ? (
                <div className="flex flex-col items-center gap-3 py-4 text-center">
                  <div
                    className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100"
                    style={{ borderTopColor: '#2575fc', borderRightColor: '#7c5dfa' }}
                  />
                  <span className="text-base font-bold text-[#0c1a3e]">{S.resultsAnalyzing}</span>
                </div>
              ) : (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-5 text-sm text-amber-800">
                  <p className="font-medium">{S.resultsSlow}</p>
                  <button
                    onClick={handleCheckAgain}
                    className="mt-3 cursor-pointer rounded-full bg-amber-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                  >
                    {S.resultsCheckAgain}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ENQUEUE_FAILED */}
          {data.analysisStatus === 'ENQUEUE_FAILED' && (
            <div className="rounded-2xl border border-orange-200 bg-orange-50/90 p-5 text-sm text-orange-800">
              <p className="font-medium">{hasPending ? S.resultsEnqueueFailed : S.resultsEnqueueNoData}</p>
              {hasPending && (
                <button
                  onClick={() => void handleRetryAnalysis()}
                  disabled={retrying}
                  className="mt-3 cursor-pointer rounded-full bg-orange-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                >
                  {retrying ? 'Đang gửi…' : S.resultsRetryAnalysis}
                </button>
              )}
            </div>
          )}

          {/* ANALYZED */}
          {data.analysisStatus === 'ANALYZED' && (
            <>
              {data.mistakes.length === 0 ? (
                <div className="rounded-3xl border border-emerald-200/80 bg-emerald-50/85 p-10 text-center text-emerald-800 shadow-xs backdrop-blur-md">
                  <p className="mb-2 text-4xl">🎉</p>
                  <p className="text-lg font-extrabold">{S.resultsNoErrors}</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {/* Filter Bar */}
                  <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/95 bg-white/75 px-4 py-3 shadow-xs backdrop-blur-md">
                    <span className="mr-1 text-sm font-bold text-[#0c1a3e]">
                      {data.mistakes.length} lỗi cần cải thiện
                    </span>
                    <button
                      onClick={() => setFilterCategory(null)}
                      className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                        filterCategory === null
                          ? 'bg-[#2575fc] text-white shadow-xs'
                          : 'bg-indigo-50/80 text-slate-600 hover:bg-indigo-100'
                      }`}
                    >
                      Tất cả
                    </button>
                    {[...new Set(data.mistakes.map((m) => m.category))].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setFilterCategory(filterCategory === cat ? null : cat)}
                        className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                          filterCategory === cat
                            ? 'bg-[#2575fc] text-white shadow-xs'
                            : 'bg-indigo-50/80 text-slate-600 hover:bg-indigo-100'
                        }`}
                      >
                        {cat} ({data.mistakes.filter((m) => m.category === cat).length})
                      </button>
                    ))}
                  </div>

                  {/* Mistake Cards */}
                  <ul className="flex flex-col gap-3.5">
                    {data.mistakes
                      .filter((m) => !filterCategory || m.category === filterCategory)
                      .map((m) => (
                        <li
                          key={m.mistakeId}
                          className="rounded-2xl border border-white/95 bg-white/85 p-5 shadow-[0_8px_24px_rgba(79,102,190,0.06)] backdrop-blur-md"
                        >
                          <div className="mb-3 flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#e6ecff] px-3 py-0.5 text-xs font-bold text-[#3451d1]">
                              {m.category}
                            </span>
                          </div>
                          <div className="flex flex-col gap-1.5 text-[15px]">
                            <p className="text-red-500 line-through">{m.original}</p>
                            <p className="font-bold text-emerald-700">✓ {m.correction}</p>
                            <p className="mt-1 text-sm leading-relaxed text-[#4a5772]">
                              {m.explanation}
                            </p>
                          </div>
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
