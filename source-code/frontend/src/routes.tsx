import { Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/auth/AuthProvider'
import { ProtectedRoute } from '@/auth/ProtectedRoute'
import AppLayout from '@/components/AppLayout'
import Home from '@/pages/Home'
import History from '@/pages/History'
import Talk from '@/pages/Talk'
import Sessions from '@/pages/Sessions'
import Login from '@/pages/Login'
import Callback from '@/pages/Callback'
import NotFound from '@/pages/NotFound'

export function AppRoutes() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/callback" element={<Callback />} />

        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Home />} />
          <Route path="/talk/:topicId" element={<Talk />} />
          <Route path="/sessions/:sessionId" element={<Sessions />} />
          <Route path="/history" element={<History />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  )
}
