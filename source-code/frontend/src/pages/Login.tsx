import { useEffect, useState } from 'react'
import { useAuth } from 'react-oidc-context'
import { useLocation } from 'react-router-dom'

const WAVEFORM_BARS = [14, 24, 16, 34, 26, 18, 30, 40, 22, 36, 26, 18, 14]

export default function Login() {
  const auth = useAuth()
  const location = useLocation()
  const returnTo = (location.state as { returnTo?: string } | null)?.returnTo ?? '/'
  const [loading, setLoading] = useState(false)

  // Reset loading state when returning to this page via browser Back button (bfcache)
  useEffect(() => {
    const resetLoading = () => setLoading(false)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        setLoading(false)
      }
    }

    window.addEventListener('pageshow', resetLoading)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      window.removeEventListener('pageshow', resetLoading)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  const handleLogin = () => {
    setLoading(true)
    void auth.signinRedirect({ state: { returnTo } }).catch(() => {
      setLoading(false)
    })
  }

  return (
    <main
      className="relative flex min-h-screen flex-col justify-between overflow-hidden"
      style={{
        background:
          'linear-gradient(112deg, #f3f6ff 0%, #eef2ff 38%, #e5ebff 70%, #e1d6ff 100%)',
      }}
    >
      {/* Ambient background shapes & bottom wave */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Soft left glow */}
        <div
          className="absolute -left-24 top-[15%] h-[560px] w-[560px] rounded-full opacity-50 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(191, 219, 254, 0.55) 0%, transparent 72%)',
          }}
        />
        {/* Top-right soft lavender/sky sweep */}
        <div
          className="absolute -right-20 -top-24 h-[680px] w-[680px] rounded-full opacity-60 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(165, 180, 252, 0.6) 0%, rgba(196, 181, 253, 0.4) 50%, transparent 75%)',
          }}
        />
        <div
          className="absolute right-[12%] top-[20%] h-[520px] w-[520px] rounded-full opacity-50 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(147, 197, 253, 0.55) 0%, transparent 70%)',
          }}
        />
        {/* Bottom sweeping pastel wave */}
        <svg
          className="absolute bottom-0 left-0 w-full"
          viewBox="0 0 1440 200"
          fill="none"
          preserveAspectRatio="none"
          style={{ height: '180px' }}
        >
          <path
            d="M0 130C240 160 480 140 780 102C1080 65 1280 112 1440 35V200H0V130Z"
            fill="url(#bottomWave1)"
          />
          <path
            d="M0 158C320 172 620 138 920 122C1170 110 1330 136 1440 90V200H0V158Z"
            fill="url(#bottomWave2)"
          />
          <defs>
            <linearGradient id="bottomWave1" x1="0" y1="90" x2="1440" y2="90" gradientUnits="userSpaceOnUse">
              <stop stopColor="#dce8ff" stopOpacity="0.78" />
              <stop offset="0.55" stopColor="#d4e2ff" stopOpacity="0.68" />
              <stop offset="1" stopColor="#d5caff" stopOpacity="0.82" />
            </linearGradient>
            <linearGradient id="bottomWave2" x1="0" y1="145" x2="1440" y2="145" gradientUnits="userSpaceOnUse">
              <stop stopColor="#d4e4ff" stopOpacity="0.6" />
              <stop offset="1" stopColor="#c7bcff" stopOpacity="0.68" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1600px] items-center gap-4 px-6 pt-7 pb-2 sm:px-10 lg:px-16">
        <div className="flex items-center gap-3">
          {/* Waveform Logo */}
          <svg width="42" height="36" viewBox="0 0 34 30" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="logoGrad" x1="0" y1="0" x2="34" y2="30" gradientUnits="userSpaceOnUse">
                <stop stopColor="#38bdf8" />
                <stop offset="0.5" stopColor="#4f6ef7" />
                <stop offset="1" stopColor="#9366f9" />
              </linearGradient>
            </defs>
            <rect x="2" y="11" width="4" height="8" rx="2" fill="url(#logoGrad)" />
            <rect x="8.5" y="7" width="4" height="16" rx="2" fill="url(#logoGrad)" />
            <rect x="15" y="2" width="4" height="26" rx="2" fill="url(#logoGrad)" />
            <rect x="21.5" y="7" width="4" height="16" rx="2" fill="url(#logoGrad)" />
            <rect x="28" y="11" width="4" height="8" rx="2" fill="url(#logoGrad)" />
          </svg>
          <span className="text-[26px] font-extrabold tracking-tight text-[#0f1b3d]">
            SpeakApp
          </span>
        </div>
        <div className="h-6 w-px bg-slate-300/90" />
        <span className="text-sm font-medium text-slate-500 sm:text-base">
          AI English Speaking Practice
        </span>
      </header>

      {/* Main Hero */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 items-center px-6 py-6 sm:px-10 lg:px-16">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Column */}
          <div className="flex flex-col items-start lg:col-span-6">
            {/* Pill Badge */}
            <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-indigo-200/80 bg-[#e4ebff]/90 px-5 py-2.5 text-[15px] font-semibold text-[#3451d1] shadow-[0_2px_12px_rgba(59,91,219,0.1)] backdrop-blur-sm">
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M7 1.5L8.35 5.45L12.3 6.8L8.35 8.15L7 12.1L5.65 8.15L1.7 6.8L5.65 5.45L7 1.5Z"
                  fill="#4c6ef5"
                />
                <path
                  d="M12.5 10L13.1 11.7L14.8 12.3L13.1 12.9L12.5 14.6L11.9 12.9L10.2 12.3L11.9 11.7L12.5 10Z"
                  fill="#748ffc"
                />
              </svg>
              Luyện nói tiếng Anh cùng AI
            </div>

            {/* Headline */}
            <h1 className="mb-7 text-[48px] font-extrabold leading-[1.12] tracking-tight text-[#0c1a3e] sm:text-[62px] xl:text-[74px] 2xl:text-[82px]">
              Nói tự tin hơn
              <br />
              với{' '}
              <span className="relative inline-block">
                <span
                  className="bg-clip-text pr-2 font-extrabold italic text-transparent"
                  style={{
                    backgroundImage:
                      'linear-gradient(95deg, #22b8cf 0%, #4c6ef5 52%, #9775fa 100%)',
                  }}
                >
                  AI
                </span>
                {/* Hand-drawn curved underline under AI */}
                <svg
                  className="pointer-events-none absolute -bottom-2.5 -left-2 w-[135%]"
                  height="14"
                  viewBox="0 0 110 12"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8.5C32 2.4 74 2 107 7"
                    stroke="url(#aiUnderline)"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="aiUnderline" x1="0" y1="6" x2="110" y2="6" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#60a5fa" />
                      <stop offset="0.5" stopColor="#8b5cf6" />
                      <stop offset="1" stopColor="#c084fc" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>{' '}
              thông minh
            </h1>

            {/* Subheading */}
            <p className="mb-10 max-w-[580px] text-lg leading-[1.65] text-[#4a5772] sm:text-[20px] xl:text-[22px]">
              Trò chuyện với AI, nhận phản hồi tức thì,
              <br className="hidden sm:inline" /> và cải thiện phát âm của bạn mỗi ngày.
            </p>

            {/* Primary CTA Button */}
            <button
              type="button"
              onClick={handleLogin}
              disabled={loading}
              className="mb-12 inline-flex min-w-[340px] cursor-pointer items-center justify-center gap-3.5 rounded-full px-11 py-5 text-[18px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-75 sm:min-w-[390px] sm:text-[19px]"
              style={{
                background: loading
                  ? 'linear-gradient(90deg, #5c8df6 0%, #6d9cf8 100%)'
                  : 'linear-gradient(90deg, #1b6cf5 0%, #2575fc 55%, #1668f2 100%)',
                boxShadow:
                  '0 18px 36px -6px rgba(37, 117, 252, 0.52), 0 4px 12px -2px rgba(37, 117, 252, 0.28)',
              }}
            >
              {loading ? (
                <>
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="white"
                      strokeWidth="3"
                      strokeDasharray="30 70"
                    />
                  </svg>
                  Đang chuyển hướng...
                </>
              ) : (
                <>
                  {/* Login door/arrow icon */}
                  <svg width="24" height="24" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M11 3.5H15C15.8284 3.5 16.5 4.17157 16.5 5V15C16.5 15.8284 15.8284 16.5 15 16.5H11"
                      stroke="white"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                    />
                    <path
                      d="M3.5 10H12.5M12.5 10L9.25 6.75M12.5 10L9.25 13.25"
                      stroke="white"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Đăng nhập / Đăng ký</span>
                  <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M6.25 3.75L10.5 8L6.25 12.25"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </>
              )}
            </button>

            {/* Bottom Feature Bar (cohesive glass card) */}
            <div className="inline-flex w-full max-w-[660px] flex-wrap items-center justify-between gap-y-3 rounded-2xl border border-white/95 bg-white/75 px-5 py-4.5 shadow-[0_12px_34px_rgba(79,102,190,0.09)] backdrop-blur-md sm:flex-nowrap">
              {/* Feature 1 */}
              <div className="flex items-center gap-3.5 px-2.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="2" y="9" width="3" height="6" rx="1.5" fill="#748ffc" />
                    <rect x="6.5" y="6" width="3" height="12" rx="1.5" fill="#5c7cfa" />
                    <rect x="11" y="3" width="3" height="18" rx="1.5" fill="#4c6ef5" />
                    <rect x="15.5" y="6" width="3" height="12" rx="1.5" fill="#748ffc" />
                    <rect x="20" y="9" width="2.5" height="6" rx="1.25" fill="#91a7ff" />
                  </svg>
                </span>
                <div className="leading-snug">
                  <div className="text-[15px] font-bold text-[#1e293b]">Hội thoại</div>
                  <div className="text-[13px] text-slate-500">với AI giọng nói</div>
                </div>
              </div>

              <div className="hidden h-10 w-px bg-slate-200/80 sm:block" />

              {/* Feature 2 */}
              <div className="flex items-center gap-3.5 px-2.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="3" y="13" width="4" height="8" rx="1.5" fill="#91a7ff" />
                    <rect x="10" y="9" width="4" height="12" rx="1.5" fill="#5c7cfa" />
                    <rect x="17" y="4" width="4" height="17" rx="1.5" fill="#4c6ef5" />
                  </svg>
                </span>
                <div className="leading-snug">
                  <div className="text-[15px] font-bold text-[#1e293b]">Phân tích</div>
                  <div className="text-[13px] text-slate-500">lỗi sai chi tiết</div>
                </div>
              </div>

              <div className="hidden h-10 w-px bg-slate-200/80 sm:block" />

              {/* Feature 3 */}
              <div className="flex items-center gap-3.5 px-2.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M7 4H17V10C17 12.7614 14.7614 15 12 15C9.23858 15 7 12.7614 7 10V4Z"
                      fill="#5c7cfa"
                    />
                    <path
                      d="M7 6H4.5C4.5 9 5.5 10.5 7 11M17 6H19.5C19.5 9 18.5 10.5 17 11"
                      stroke="#748ffc"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path d="M12 15V19M8.5 19.5H15.5" stroke="#4c6ef5" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                </span>
                <div className="leading-snug">
                  <div className="text-[15px] font-bold text-[#1e293b]">Theo dõi</div>
                  <div className="text-[13px] text-slate-500">tiến bộ học tập</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column — 3D Robot & Floating Glass Cards */}
          <div className="relative mx-auto flex w-full max-w-[680px] items-center justify-center py-4 lg:col-span-6 lg:max-w-none">
            {/* Concentric soft glowing circles behind robot */}
            <div
              className="pointer-events-none absolute h-[420px] w-[420px] rounded-full border border-white/65 sm:h-[540px] sm:w-[540px] xl:h-[620px] xl:w-[620px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(219, 234, 254, 0.65) 0%, rgba(199, 210, 254, 0.28) 58%, transparent 74%)',
              }}
            />
            <div className="pointer-events-none absolute h-[320px] w-[320px] rounded-full border border-white/55 sm:h-[420px] sm:w-[420px] xl:h-[480px] xl:w-[480px]" />

            {/* 3D Robot Illustration */}
            <div className="relative z-10 w-[360px] sm:w-[490px] xl:w-[580px] 2xl:w-[630px]">
              <img
                src="/hero-robot.jpg"
                alt="SpeakApp AI Robot"
                className="h-auto w-full select-none object-contain mix-blend-multiply"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(circle at 50% 50%, black 46%, transparent 72%)',
                  maskImage:
                    'radial-gradient(circle at 50% 50%, black 46%, transparent 72%)',
                }}
              />
            </div>

            {/* Subtle sound/sparkle lines top-right of robot */}
            <svg
              className="pointer-events-none absolute right-[13%] top-[12%] z-20 hidden sm:block"
              width="42"
              height="42"
              viewBox="0 0 34 34"
              fill="none"
              aria-hidden="true"
            >
              <path d="M6 16L14 4" stroke="#748ffc" strokeWidth="3" strokeLinecap="round" />
              <path d="M13 21L26 12" stroke="#91a7ff" strokeWidth="3" strokeLinecap="round" />
              <path d="M16 28L28 26" stroke="#a5b4fc" strokeWidth="2.5" strokeLinecap="round" />
            </svg>

            {/* Floating Card 1: Top-left Speech Bubble */}
            <div className="animate-float-slow absolute left-0 top-2 z-20 -rotate-6 rounded-[26px] border border-white/95 bg-white/88 px-7 py-4 shadow-[0_14px_32px_rgba(79,102,190,0.14)] backdrop-blur-md sm:left-2 sm:top-6">
              <p className="text-[15px] font-bold leading-snug text-[#273c85] sm:text-[18px]">
                Let&apos;s practice
                <br />
                English together!
              </p>
              {/* Speech bubble tail */}
              <div className="absolute -bottom-1.5 right-8 h-4 w-4 rotate-45 border-b border-r border-white/95 bg-white/88" />
            </div>

            {/* Floating Card 2: Mid-left Waveform Card */}
            <div className="animate-float-slow-delayed absolute left-0 top-[44%] z-20 -rotate-6 rounded-2xl border border-white/95 bg-white/85 px-6 py-4.5 shadow-[0_14px_30px_rgba(79,102,190,0.12)] backdrop-blur-md sm:left-1">
              <div className="flex h-10 items-center gap-[4px]">
                {WAVEFORM_BARS.map((height, idx) => (
                  <span
                    key={idx}
                    className="w-[4.5px] rounded-full"
                    style={{
                      height: `${height}px`,
                      background: 'linear-gradient(180deg, #60a5fa 0%, #6366f1 100%)',
                      opacity: 0.72 + (idx % 3) * 0.09,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Floating Card 3: Top-right Checklist Card */}
            <div className="animate-float-slow-delayed absolute right-0 top-[24%] z-20 rotate-3 rounded-2xl border border-white/95 bg-white/88 px-6 py-4.5 shadow-[0_14px_30px_rgba(79,102,190,0.13)] backdrop-blur-md sm:right-1">
              <div className="flex flex-col gap-3.5">
                {[66, 50, 58].map((w, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#4c8bf5] text-white">
                      <svg width="11" height="11" viewBox="0 0 10 10" fill="none">
                        <path
                          d="M2 5.2L4.1 7.3L8.2 3"
                          stroke="white"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <div className="flex flex-col gap-1.5">
                      <span
                        className="block h-2 rounded-full bg-slate-300/80"
                        style={{ width: `${w}px` }}
                      />
                      <span
                        className="block h-1.5 rounded-full bg-slate-200/85"
                        style={{ width: `${w - 16}px` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Floating Card 4: Bottom-right Improve Your English Card */}
            <div className="animate-float-slow absolute bottom-4 right-0 z-20 -rotate-3 rounded-2xl border border-white/95 bg-white/88 px-6 py-4 shadow-[0_14px_32px_rgba(79,102,190,0.14)] backdrop-blur-md sm:bottom-8 sm:right-2">
              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8f0ff]">
                  <svg width="22" height="22" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M3 14.5L8 9.5L11.5 12.5L17 6.5"
                      stroke="#3b82f6"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M13.5 6.5H17V10"
                      stroke="#3b82f6"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="text-[15px] font-bold leading-tight text-[#273c85] sm:text-[17px]">
                  Improve
                  <br />
                  Your English
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
