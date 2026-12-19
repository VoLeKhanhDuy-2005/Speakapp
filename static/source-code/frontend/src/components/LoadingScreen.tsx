interface Props {
  message?: string
  submessage?: string
}

export default function LoadingScreen({
  message = 'Đang tải...',
  submessage = 'Vui lòng chờ trong giây lát',
}: Props) {
  return (
    <main
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden p-6"
      style={{
        background:
          'linear-gradient(112deg, #f3f6ff 0%, #eef2ff 38%, #e5ebff 70%, #e1d6ff 100%)',
      }}
    >
      {/* Ambient background glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -right-24 -top-24 h-[520px] w-[520px] rounded-full opacity-55 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(165, 180, 252, 0.55) 0%, rgba(196, 181, 253, 0.35) 55%, transparent 75%)',
          }}
        />
        <div
          className="absolute -bottom-24 -left-24 h-[460px] w-[460px] rounded-full opacity-45 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(147, 197, 253, 0.5) 0%, transparent 72%)',
          }}
        />
      </div>

      {/* Glassmorphic Loading Card */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center rounded-3xl border border-white/95 bg-white/80 px-10 py-10 text-center shadow-[0_18px_48px_rgba(79,102,190,0.12)] backdrop-blur-md">
        {/* Brand */}
        <div className="mb-6 flex items-center gap-2.5">
          <svg width="32" height="28" viewBox="0 0 34 30" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="loadLogoGrad" x1="0" y1="0" x2="34" y2="30" gradientUnits="userSpaceOnUse">
                <stop stopColor="#38bdf8" />
                <stop offset="0.5" stopColor="#4f6ef7" />
                <stop offset="1" stopColor="#9366f9" />
              </linearGradient>
            </defs>
            <rect x="2" y="11" width="4" height="8" rx="2" fill="url(#loadLogoGrad)" />
            <rect x="8.5" y="7" width="4" height="16" rx="2" fill="url(#loadLogoGrad)" />
            <rect x="15" y="2" width="4" height="26" rx="2" fill="url(#loadLogoGrad)" />
            <rect x="21.5" y="7" width="4" height="16" rx="2" fill="url(#loadLogoGrad)" />
            <rect x="28" y="11" width="4" height="8" rx="2" fill="url(#loadLogoGrad)" />
          </svg>
          <span className="text-[22px] font-extrabold tracking-tight text-[#0f1b3d]">
            SpeakApp
          </span>
        </div>

        {/* Animated Gradient Spinner */}
        <div className="relative mb-6 flex h-16 w-16 items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
          <div
            className="h-16 w-16 animate-spin rounded-full border-4 border-transparent"
            style={{
              borderTopColor: '#2575fc',
              borderRightColor: '#7c5dfa',
            }}
          />
          <div className="absolute h-3 w-3 rounded-full bg-gradient-to-tr from-[#38bdf8] to-[#6366f1]" />
        </div>

        <p className="text-base font-bold text-[#0c1a3e]">{message}</p>
        <p className="mt-1.5 text-sm text-[#4a5772]">{submessage}</p>
      </div>
    </main>
  )
}
