import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import InfoOutlined from '@mui/icons-material/InfoOutlined'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import { isPasswordValid, missingPasswordCriteria } from '../auth/passwordPolicy.js'

const passwordRulesTooltip = (
  <Box sx={{ maxWidth: 320, py: 0.25 }}>
    <Typography variant="caption" color="inherit" display="block" sx={{ mb: 0.5, fontWeight: 600 }}>
      Пароль должен:
    </Typography>
    <Typography variant="caption" color="inherit" display="block" component="span">
      • иметь минимум 14 символов
      <br />• содержать хотя бы 1 заглавную латинскую или русскую (A–Z, А–Я, Ё)
      <br />• содержать хотя бы 1 строчную латинскую или русскую (a–z, а–я, ё)
      <br />• содержать хотя бы 1 цифру (0–9)
      <br />• содержать хотя бы 1 спецсимвол (не буква и не цифра)
    </Typography>
  </Box>
)

function passwordFieldProps(shown, onToggle) {
  return {
    endAdornment: (
      <InputAdornment position="end">
        <IconButton
          aria-label={shown ? 'Скрыть пароль' : 'Показать пароль'}
          onClick={onToggle}
          edge="end"
          tabIndex={-1}
        >
          {shown ? <VisibilityOff /> : <Visibility />}
        </IconButton>
      </InputAdornment>
    ),
  }
}

export default function ChangePasswordForm({
  onSubmit,
  onCancel,
  requireCurrentPassword = true,
  submitLabel = 'Сменить пароль',
  cancelLabel = 'Отмена',
  disabled = false,
}) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false)

  const newPasswordMissing = missingPasswordCriteria(newPassword)
  const newPasswordReady = isPasswordValid(newPassword)
  const confirmMismatch = Boolean(confirmNewPassword) && confirmNewPassword !== newPassword
  const newPasswordHelper =
    newPassword && !newPasswordReady
      ? `Пароль должен содержать: ${newPasswordMissing.join(', ')}`
      : undefined

  const submitDisabled =
    disabled
    || (requireCurrentPassword && !currentPassword)
    || !newPassword
    || !confirmNewPassword
    || !newPasswordReady
    || confirmMismatch

  const handleSubmit = (event) => {
    event.preventDefault()
    if (submitDisabled) return
    onSubmit?.({ currentPassword, newPassword })
  }

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Stack spacing={2}>
        {requireCurrentPassword && (
          <TextField
            label="Текущий пароль"
            type={showCurrentPassword ? 'text' : 'password'}
            fullWidth
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            disabled={disabled}
            InputProps={passwordFieldProps(showCurrentPassword, () => setShowCurrentPassword((v) => !v))}
          />
        )}

        <Tooltip title={passwordRulesTooltip} placement="top" arrow enterTouchDelay={0}>
          <Box
            component="span"
            tabIndex={0}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              cursor: 'help',
              color: 'text.secondary',
              alignSelf: 'flex-start',
            }}
            aria-label="Требования к паролю"
          >
            <InfoOutlined sx={{ fontSize: '1rem', opacity: 0.85 }} aria-hidden />
            <Typography variant="caption" color="inherit" component="span">
              Требования к паролю
            </Typography>
          </Box>
        </Tooltip>

        <TextField
          label="Новый пароль"
          type={showNewPassword ? 'text' : 'password'}
          fullWidth
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          helperText={newPasswordHelper}
          error={Boolean(newPasswordHelper)}
          autoComplete="new-password"
          disabled={disabled}
          InputProps={passwordFieldProps(showNewPassword, () => setShowNewPassword((v) => !v))}
        />

        <TextField
          label="Повторите новый пароль"
          type={showConfirmNewPassword ? 'text' : 'password'}
          fullWidth
          value={confirmNewPassword}
          onChange={(e) => setConfirmNewPassword(e.target.value)}
          helperText={confirmMismatch ? 'Пароли не совпадают' : undefined}
          error={confirmMismatch}
          autoComplete="new-password"
          disabled={disabled}
          InputProps={passwordFieldProps(showConfirmNewPassword, () => setShowConfirmNewPassword((v) => !v))}
        />

        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Button variant="outlined" color="error" onClick={onCancel} disabled={disabled}>
            {cancelLabel}
          </Button>
          <Button type="submit" variant="contained" disabled={submitDisabled}>
            {submitLabel}
          </Button>
        </Stack>
      </Stack>
    </Box>
  )
}
