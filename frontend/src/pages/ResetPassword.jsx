import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import { resetPassword } from '../api/authApi.js'
import { useAuth } from '../context/AuthContext.jsx'
import ChangePasswordForm from '../components/ChangePasswordForm.jsx'

/**
 * Публичная страница ссылки сброса. После пароля сервер открывает сессию, SPA уходит на /.
 */
export default function ResetPassword() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const { fetchUser } = useAuth()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async ({ newPassword }) => {
    setError('')
    if (!token) {
      setError('Ссылка не содержит токен')
      return
    }
    setSubmitting(true)
    try {
      await resetPassword(token, newPassword)
      const user = await fetchUser()
      if (!user) {
        setError('Пароль сохранён, но войти не удалось. Откройте страницу входа.')
        return
      }
      navigate('/', { replace: true })
    } catch (e) {
      setError(e?.message || 'Не удалось сохранить пароль')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
        bgcolor: 'background.default',
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 420 }}>
        <CardContent>
          <Typography variant="h6" component="h1" sx={{ m: '0 0 1.5rem', textAlign: 'center' }}>
            Новый пароль
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 2 }}>
            Задайте новый пароль по ссылке. После сохранения откроется главная страница.
          </Typography>
          {!token && (
            <Typography variant="body2" role="alert" sx={{ mb: 1.5, color: '#8b3a3a' }}>
              Ссылка не содержит токен.
            </Typography>
          )}
          {error && (
            <Typography
              variant="body2"
              role="alert"
              sx={{ mb: 1.5, p: 1, color: '#8b3a3a', bgcolor: '#faf0f0', borderRadius: 1 }}
            >
              {error}
            </Typography>
          )}
          <ChangePasswordForm
            onSubmit={handleSubmit}
            onCancel={() => navigate('/login', { replace: true })}
            requireCurrentPassword={false}
            submitLabel={submitting ? 'Сохранение…' : 'Сохранить пароль'}
            cancelLabel="На страницу входа"
            disabled={submitting || !token}
          />
        </CardContent>
      </Card>
    </Box>
  )
}
