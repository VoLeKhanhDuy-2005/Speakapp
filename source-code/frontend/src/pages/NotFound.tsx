import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main
      className="relative flex min-h-screen items-center justify-center overflow-hidden p-6"
      style={{
        background:
          'linear-gradient(112deg, #f3f6ff 0%, #eef2ff 38%, #e5ebff 70%, #e1d6ff 100%)',
      }}
    >
      <div className="relative z-10 flex w-full max-w-md flex-col items-center rounded-3xl border border-white/95 bg-white/80 p-10 text-center shadow-[0_18px_48px_rgba(79,102,190,0.12)] backdrop-blur-md">
        <h1
          className="bg-clip-text text-7xl font-black text-transparent"
          style={{
            backgroundImage: 'linear-gradient(95deg, #22b8cf 0%, #4c6ef5 55%, #9775fa 100%)',
          }}
        >
          404
        </h1>
        <p className="mt-3 mb-7 text-base font-medium text-[#4a5772]">
          Không tìm thấy trang bạn yêu cầu.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-full px-7 py-3 text-sm font-semibold text-white transition-all hover:brightness-105"
          style={{
            background: 'linear-gradient(90deg, #1b6cf5 0%, #2575fc 55%, #1668f2 100%)',
            boxShadow: '0 10px 24px -4px rgba(37, 117, 252, 0.45)',
          }}
        >
          Về trang chủ
        </Link>
      </div>
    </main>
  )
}
