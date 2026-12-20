import { Link } from 'react-router-dom'
import type { QuotaResponse } from '@/api/types'

interface Props {
  quota: QuotaResponse
}

export default function QuotaCard({ quota }: Props) {
  const totalSessions = quota.usedSessions + quota.remainingSessions
  const sessionPct = totalSessions > 0 ? Math.min((quota.usedSessions / totalSessions) * 100, 100) : 0

  return (
    <div className="rounded-2xl border border-white/95 bg-white/85 px-6 py-4.5 shadow-[0_8px_24px_rgba(79,102,190,0.07)] backdrop-blur-md">
      <h2 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#2c46b5]">
        Hạn mức hôm nay
      </h2>

      {quota.activeSession && (
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-sm font-medium text-amber-800">
          <span>
            Bạn đang có một phiên chưa kết thúc. Bạn có thể tiếp tục phiên cũ hoặc chọn phòng khác để hủy phiên cũ.
          </span>
          {quota.activeTopicId && (
            <Link
              to={`/talk/${quota.activeTopicId}`}
              className="shrink-0 rounded-full bg-amber-600 px-4 py-1.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-amber-700"
            >
              Tiếp tục phiên cũ →
            </Link>
          )}
        </div>
      )}

      {quota.remainingSessions === 0 && !quota.activeSession && (
        <div className="mb-3.5 rounded-xl border border-red-200 bg-red-50/90 px-4 py-2.5 text-sm font-medium text-red-700">
          Bạn đã dùng hết lượt hôm nay, quay lại vào ngày mai.
        </div>
      )}

      <div className="flex items-center gap-4">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-indigo-100/80">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${sessionPct}%`,
              background: 'linear-gradient(90deg, #3b66f5 0%, #7cb8f8 100%)',
            }}
          />
        </div>
        <span className="shrink-0 text-sm font-extrabold tabular-nums text-[#0c1a3e]">
          {quota.usedSessions} / {totalSessions}
        </span>
      </div>
    </div>
  )
}
