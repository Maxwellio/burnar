import { useEffect, useState } from 'react'
import { changePassword, login as apiLogin } from '../api/authApi.js'
import { mustChangePasswordOnEntry } from '../auth/firstLogin.js'

/**
 * Вход и обязательная смена пароля при isFirstLogin.
 * После обычного входа — fetchUser и переход на /.
 * При первом входе остаёмся на /login, только что введённый пароль уходит как текущий.
 */
export function useLogin(fetchUser, navigate, logout) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [changePasswordError, setChangePasswordError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [sessionChecked, setSessionChecked] = useState(false)
  const [firstLoginPending, setFirstLoginPending] = useState(false)
  const [firstLoginOldPassword, setFirstLoginOldPassword] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchUser().then(() => {
      if (!cancelled) setSessionChecked(true)
    })
    return () => {
      cancelled = true
    }
  }, [fetchUser])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await apiLogin(username.trim(), password)
      if (!res.ok) {
        if (res.status === 401) {
          setError('Неверный логин или пароль')
        } else {
          setError('Ошибка входа. Попробуйте позже.')
        }
        return
      }
      const user = await fetchUser()
      if (mustChangePasswordOnEntry(user)) {
        setFirstLoginPending(true)
        setFirstLoginOldPassword(password)
        return
      }
      navigate('/', { replace: true })
    } catch {
      setError('Ошибка соединения. Проверьте подключение.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleFirstLoginPasswordSubmit = async ({ currentPassword, newPassword }) => {
    setChangePasswordError('')
    setChangingPassword(true)
    try {
      const oldPassword = firstLoginOldPassword || currentPassword || ''
      await changePassword(oldPassword, newPassword)
      setFirstLoginOldPassword('')
      setFirstLoginPending(false)
      setPassword('')
      const user = await fetchUser()
      if (mustChangePasswordOnEntry(user)) {
        setChangePasswordError('Пароль изменён, но первый вход не снят. Обратитесь к администратору.')
        return
      }
      navigate('/', { replace: true })
    } catch (e) {
      setChangePasswordError(e?.message || 'Не удалось сменить пароль')
    } finally {
      setChangingPassword(false)
    }
  }

  const handleCancelFirstLogin = async () => {
    try {
      await logout()
    } finally {
      setFirstLoginOldPassword('')
      setFirstLoginPending(false)
      setPassword('')
      setChangePasswordError('')
    }
  }

  return {
    username,
    password,
    error,
    changePasswordError,
    submitting,
    changingPassword,
    sessionChecked,
    firstLoginPending,
    setUsername,
    setPassword,
    handleSubmit,
    handleFirstLoginPasswordSubmit,
    handleCancelFirstLogin,
  }
}
