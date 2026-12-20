import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from 'react-oidc-context'
import { cognitoLogout } from '@/auth/oidc'

export default function AppLayout() {
  const auth = useAuth()
  const location = useLocation()
  const email =
    (auth.user?.profile?.email as string | undefined) ??
    (auth.user?.profile?.['cognito:username'] as string | undefined) ??
    ''
  const initial = (email.charAt(0) || 'U').toUpperCase()

  const handleLogout = () => {
    void auth.removeUser()
    cognitoLogout()
  }

  const isTopicsActive = location.pathname === '/'
  const isHistoryActive = location.pathname.startsWith('/history')

  return (
    <div
      className="relative flex min-h-screen flex-col overflow-x-hidden"
      style={{
        background:
          'linear-gradient(115deg, #f5f8ff 0%, #eff3ff 45%, #e9eeff 78%, #e8dfff 100%)',
      }}
    >
      {/* Subtle ambient background glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute -right-24 -top-24 h-[520px] w-[520px] rounded-full opacity-45 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(165, 180, 252, 0.5) 0%, rgba(196, 181, 253, 0.3) 55%, transparent 75%)',
          }}
        />
        <div
          className="absolute -left-24 bottom-0 h-[440px] w-[440px] rounded-full opacity-40 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(147, 197, 253, 0.45) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Glassmorphic Header */}
      <header className="sticky top-0 z-30 border-b border-white/80 bg-white/75 backdrop-blur-md shadow-[0_4px_24px_rgba(79,102,190,0.06)]">
        <div className="mx-auto flex w-full max-w-[1680px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <svg width="34" height="30" viewBox="0 0 34 30" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="navLogoGrad" x1="0" y1="0" x2="34" y2="30" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#38bdf8" />
                  <stop offset="0.5" stopColor="#4f6ef7" />
                  <stop offset="1" stopColor="#9366f9" />
                </linearGradient>
              </defs>
              <rect x="2" y="11" width="4" height="8" rx="2" fill="url(#navLogoGrad)" />
              <rect x="8.5" y="7" width="4" height="16" rx="2" fill="url(#navLogoGrad)" />
              <rect x="15" y="2" width="4" height="26" rx="2" fill="url(#navLogoGrad)" />
              <rect x="21.5" y="7" width="4" height="16" rx="2" fill="url(#navLogoGrad)" />
              <rect x="28" y="11" width="4" height="8" rx="2" fill="url(#navLogoGrad)" />
            </svg>
            <span className="text-[20px] font-extrabold tracking-tight text-[#0f1b3d]">
              SpeakApp
            </span>
          </Link>

          {/* Pill Navigation */}
          <nav className="flex items-center gap-1.5 rounded-full border border-indigo-100/80 bg-white/80 p-1 text-sm shadow-xs">
            <Link
              to="/"
              className={`rounded-full px-4 py-1.5 font-semibold transition-all ${
                isTopicsActive
                  ? 'bg-[#2575fc] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-indigo-50/80 hover:text-[#2575fc]'
              }`}
            >
              Luyện nói
            </Link>
            <Link
              to="/history"
              className={`rounded-full px-4 py-1.5 font-semibold transition-all ${
                isHistoryActive
                  ? 'bg-[#2575fc] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-indigo-50/80 hover:text-[#2575fc]'
              }`}
            >
              Lịch sử
            </Link>
          </nav>

          {/* User & Logout */}
          <div className="flex items-center gap-3 text-sm">
            {email && (
              <div className="hidden items-center gap-2 rounded-full border border-indigo-100/80 bg-white/80 py-1 pl-1.5 pr-3.5 sm:flex">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#38bdf8] via-[#4f6ef7] to-[#9366f9] text-xs font-bold text-white">
                  {initial}
                </span>
                <span className="max-w-[12rem] truncate font-medium text-slate-600">
                  {email}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer rounded-full border border-slate-200/90 bg-white/85 px-4 py-1.5 font-semibold text-slate-600 shadow-xs transition-all hover:border-indigo-200 hover:bg-indigo-50/70 hover:text-[#2575fc] focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-[1680px] flex-1 px-5 py-8 sm:px-8 lg:px-12">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/70 bg-white/40 px-4 py-4 text-center text-xs font-medium text-slate-400 backdrop-blur-sm">
        SpeakApp — AI English Speaking Practice
      </footer>
    </div>
  )
}
