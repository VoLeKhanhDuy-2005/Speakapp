import { useNavigate } from 'react-router-dom'
import type { Topic } from '@/api/types'

interface Props {
  topic: Topic
  disabled?: boolean
  disabledReason?: string
  isActiveTopic?: boolean
}

function getLevelStyle(level?: string) {
  const upper = level?.toUpperCase()
  if (upper === 'A1' || upper === 'A2') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
  }
  if (upper === 'B1' || upper === 'B2') {
    return 'bg-[#e6ecff] text-[#3451d1] border-indigo-200/80'
  }
  return 'bg-purple-50 text-purple-700 border-purple-200/80'
}

export default function TopicCard({ topic, disabled, disabledReason, isActiveTopic }: Props) {
  const navigate = useNavigate()

  return (
    <div
      className={`group flex flex-col gap-4 rounded-2xl border p-6 shadow-[0_10px_28px_rgba(79,102,190,0.07)] backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(79,102,190,0.14)] ${
        isActiveTopic
          ? 'border-amber-300/90 bg-amber-50/40'
          : 'border-white/95 bg-white/80'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          {isActiveTopic && (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
              Phiên đang diễn ra
            </span>
          )}
          <h3 className="text-[19px] font-bold leading-snug text-[#0c1a3e] transition-colors group-hover:text-[#1b6cf5]">
            {topic.title}
          </h3>
        </div>
        {topic.level && (
          <span
            className={`shrink-0 rounded-full border px-3 py-0.5 text-xs font-bold ${getLevelStyle(topic.level)}`}
          >
            {topic.level}
          </span>
        )}
      </div>

      {topic.role && (
        <div className="flex items-center gap-2.5 text-[15px] text-[#4a5772]">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-[#4c6ef5]">
            <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="10" cy="7" r="3.5" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M4 16.5C4 13.8 6.7 12 10 12C13.3 12 16 13.8 16 16.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span>AI đóng vai: <strong className="font-semibold text-slate-700">{topic.role}</strong></span>
        </div>
      )}

      <div className="mt-auto pt-3">
        {disabled && disabledReason && (
          <p className="mb-2 text-xs font-medium text-amber-600">{disabledReason}</p>
        )}
        <button
          type="button"
          disabled={disabled}
          onClick={() => navigate(`/talk/${topic.topicId}`)}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold text-white transition-all duration-200 hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
          style={
            disabled
              ? undefined
              : isActiveTopic
                ? {
                    background: 'linear-gradient(90deg, #d97706 0%, #f59e0b 100%)',
                    boxShadow: '0 8px 20px -4px rgba(217, 119, 6, 0.42)',
                  }
                : {
                    background: 'linear-gradient(90deg, #1b6cf5 0%, #2575fc 55%, #1668f2 100%)',
                    boxShadow: '0 8px 20px -4px rgba(37, 117, 252, 0.42)',
                  }
          }
        >
          <span>{isActiveTopic ? 'Tiếp tục phiên cũ' : 'Bắt đầu luyện nói'}</span>
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M6.25 3.75L10.5 8L6.25 12.25"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  )
}
