import { Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider, CssBaseline, GlobalStyles } from '@mui/material'
import { theme, globalLegacyAnchorStyles } from './theme.js'
import { AuthProvider } from './context/AuthContext.jsx'
import { ConfirmProvider } from './context/ConfirmContext.jsx'
import ProtectedLayout from './components/ProtectedLayout.jsx'
import AdminOnly from './components/AdminOnly.jsx'
import Home from './pages/Home.jsx'
import NaryadPage from './features/naryad/NaryadPage.jsx'
import Login from './pages/Login.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import Reports from './pages/Reports.jsx'
import Settings from './pages/Settings.jsx'
import ResponsiblePersons from './pages/ResponsiblePersons.jsx'
import Admin from './pages/Admin.jsx'

/**
 * Тема + маршруты: /login публичный, остальное под ProtectedLayout (сессия + AppBar/Drawer).
 * ConfirmProvider — общий confirm/предупреждение для всех страниц.
 */
export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles styles={globalLegacyAnchorStyles(theme)} />
      <AuthProvider>
        <ConfirmProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route element={<ProtectedLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/naryad/:id" element={<NaryadPage />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/responsible-persons" element={<ResponsiblePersons />} />
              <Route element={<AdminOnly />}>
                <Route path="/admin" element={<Admin />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </ConfirmProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
