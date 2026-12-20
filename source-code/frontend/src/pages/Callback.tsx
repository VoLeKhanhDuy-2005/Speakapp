import { Link } from 'react-router-dom'
import { useAuth } from 'react-oidc-context'
import LoadingScreen from '@/components/LoadingScreen'

/**
 * /callback: react-oidc-context xử lý code tự động khi mount AuthProvider.
 * onSigninCallback (oidc.ts) sẽ điều hướng ngay sau khi xong.
 */
export default function Callback() {
  const auth = useAuth()

  const urlParams = new URLSearchParams(window.location.search)
  const urlError = urlParams.get('error')
  const urlErrorDesc = urlParams.get('error_description')

  const errorMsg = urlError
    ? (urlErrorDesc ?? urlError)
    : auth.error?.message ?? null

  if (errorMsg) {
    return (
      <main
        className="relative flex min-h-screen items-center justify-center overflow-hidden p-6"
        style={{
          background:
            'linear-gradient(112deg, #f3f6ff 0%, #eef2ff 38%, #e5ebff 70%, #e1d6ff 100%)',
        }}
      >
        <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/95 bg-white/85 p-8 text-center shadow-[0_18px_48px_rgba(79,102,190,0.12)] backdrop-blur-md">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
              <path d="M12 8V12.5M12 16H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <p className="mb-2 text-lg font-extrabold text-[#0c1a3e]">Đăng nhập thất bại</p>
          <p className="mb-6 text-sm leading-relaxed text-[#4a5772]">{errorMsg}</p>
          <Link
            to="/login"
            className="inline-flex items-center justify-center rounded-full px-7 py-3 text-sm font-semibold text-white transition-all hover:brightness-105"
            style={{
              background: 'linear-gradient(90deg, #1b6cf5 0%, #2575fc 55%, #1668f2 100%)',
              boxShadow: '0 10px 24px -4px rgba(37, 117, 252, 0.45)',
            }}
          >
            Thử lại
          </Link>
        </div>
      </main>
    )
  }

  return (
    <LoadingScreen
      message="Đang hoàn tất đăng nhập..."
      submessage="Hệ thống đang chuẩn bị không gian luyện nói cho bạn"
    />
  )
}
