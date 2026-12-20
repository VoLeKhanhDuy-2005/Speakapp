interface Props {
  page: number
  totalPages: number
  total?: number
  onPageChange: (page: number) => void
}

export default function Pagination({ page, totalPages, total, onPageChange }: Props) {
  if (totalPages <= 1) return null

  const pages: number[] = []
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i)
  }

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/95 bg-white/75 px-4 py-3 shadow-xs backdrop-blur-md">
      <span className="text-xs font-semibold text-slate-500">
        Trang <strong className="text-[#0c1a3e]">{page}</strong> / {totalPages}
        {total !== undefined && <> · Tổng {total} mục</>}
      </span>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="cursor-pointer rounded-full border border-indigo-100 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-all hover:border-indigo-200 hover:text-[#2575fc] disabled:cursor-not-allowed disabled:opacity-45"
        >
          ← Trước
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`h-8 min-w-[32px] cursor-pointer rounded-full px-2.5 text-xs font-bold transition-all ${
              p === page
                ? 'bg-[#2575fc] text-white shadow-xs'
                : 'border border-indigo-100 bg-white text-slate-600 hover:border-indigo-200 hover:text-[#2575fc]'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="cursor-pointer rounded-full border border-indigo-100 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-all hover:border-indigo-200 hover:text-[#2575fc] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Sau →
        </button>
      </div>
    </div>
  )
}
