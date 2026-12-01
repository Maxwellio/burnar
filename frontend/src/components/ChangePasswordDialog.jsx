import { useEffect, useState } from 'react'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import DraggableDialog from './DraggableDialog.jsx'
import ChangePasswordForm from './ChangePasswordForm.jsx'

export default function ChangePasswordDialog({ open, onClose, onSubmit }) {
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open) {
      setError('')
      setSubmitting(false)
    }
  }, [open])

  const handleSubmit = async (values) => {
    setError('')
    setSubmitting(true)
    try {
      await onSubmit(values)
    } catch (e) {
      setError(e?.message || 'Не удалось сменить пароль')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <DraggableDialog open={open} onClose={submitting ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Смена пароля</DialogTitle>
      <DialogContent dividers>
        {open && (
          <>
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
              onCancel={onClose}
              submitLabel={submitting ? 'Сохранение…' : 'Сменить пароль'}
              disabled={submitting}
            />
          </>
        )}
      </DialogContent>
    </DraggableDialog>
  )
}
