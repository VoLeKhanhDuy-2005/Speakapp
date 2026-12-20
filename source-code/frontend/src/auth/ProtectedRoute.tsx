import { type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from 'react-oidc-context'
import LoadingScreen from '@/components/LoadingScreen'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const auth = useAuth()
  const location = useLocation()

  if (auth.isLoading) {
    return (
      <LoadingScreen
        message="Đang kiểm tra phiên đăng nhập..."
        submessage="Vui lòng chờ trong giây lát"
      />
    )
  }

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" state={{ returnTo: location.pathname }} replace />
  }

  return <>{children}</>
}
