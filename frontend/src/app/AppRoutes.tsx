import { Navigate, Route, Routes, useNavigate } from 'react-router'
import { LoginScreen } from '../features/auth/LoginScreen'
import { RegisterScreen } from '../features/auth/RegisterScreen'

// The screens do not know about URLs. These small "page" components connect each
// screen's callbacks to navigate(), which changes the URL (and so the screen).

function LoginPage() {
  const navigate = useNavigate()
  return (
    <LoginScreen
      onLoggedIn={() => navigate('/')}
      // This screen does not exist yet: until it does, the "*" route below sends
      // the person back to the login screen.
      onForgotPassword={() => navigate('/forgot-password')}
      onRegister={() => navigate('/register')}
    />
  )
}

function RegisterPage() {
  const navigate = useNavigate()
  return <RegisterScreen onRegistered={() => navigate('/')} onLogin={() => navigate('/login')} />
}

// Temporary: replaced by the dashboard in a later step.
function HomePage() {
  return (
    <main>
      <h1>XPulse</h1>
      <p>Shared achievements, real rewards.</p>
    </main>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      {/* Any other address: go to login. "replace" keeps the wrong address out of the history. */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
