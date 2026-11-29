import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Close from '@mui/icons-material/Close'

const titleButtonSx = { color: 'text.secondary' }

/**
 * Заголовок формы карточки с крестиком, как у сквозных параметров.
 * Кнопка вызывает тот же onClose, что Escape и подложка.
 * Пока сохранение отключает закрытие, крестик не рисуется.
 */
export default function ClosableDialogTitle({ children, onClose }) {
  return (
    <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pr: 1, py: 1.25 }}>
      <Typography component="span" variant="h6" sx={{ flex: 1, minWidth: 0, fontSize: '1.1rem' }}>
        {children}
      </Typography>
      {onClose ? (
        <Tooltip title="Закрыть">
          <IconButton aria-label="Закрыть" onClick={onClose} sx={titleButtonSx}>
            <Close />
          </IconButton>
        </Tooltip>
      ) : null}
    </DialogTitle>
  )
}
