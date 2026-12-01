import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from 'react-router-dom'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import { TranslationProvider } from '@/i18n/useTranslation'
import { getSavedLang, isRtl } from '@/i18n'
import { Layout } from '@/components/layout'
import { LoginPage } from '@/pages/Login'
import { ResetPasswordPage } from '@/pages/ResetPassword'
import { DashboardPage } from '@/pages/Dashboard'
import { StudentsPage } from '@/pages/Students'
import { LessonsPage } from '@/pages/Lessons'
import { PassportPage } from '@/pages/Passport'
import { AnalyticsPage } from '@/pages/Analytics'
import { SkillsPage } from '@/pages/Skills'
import { SettingsPage } from '@/pages/Settings'

export default function App() {
  const [ready, setReady] = useState(false)
  const { isLoading, isAuthenticated } = useAuth()

  useEffect(() => {
    if (!isLoading) setReady(true)
  }, [isLoading])

  if (!ready) return null

  const lang = getSavedLang()
  document.documentElement.lang = lang
  document.documentElement.dir = isRtl(lang) ? 'rtl' : 'ltr'

  return (
    <TranslationProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route
              element={
                <RequireAuth>
                  <Layout lang={lang} />
                </RequireAuth>
              }
            >
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="students" element={<StudentsPage />} />
              <Route path="lessons" element={<LessonsPage />} />
              <Route path="passport" element={<PassportPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="skills" element={<SkillsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TranslationProvider>
  )
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  if (isLoading) return null
  if (!isAuthenticated) {
    navigate('/login', { replace: true, state: { from: location } })
    return null
  }
  return <>{children}</>
}
