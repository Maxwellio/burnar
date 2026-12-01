import { useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import { continuousCommitValue } from '../actions/params/operParamRules.js'
import { sanitizeSkvNumberInput } from '../skv/skvRules.js'
import { useNaryadWorkspace } from './NaryadWorkspaceContext.jsx'

const inputSx = {
  bgcolor: 'transparent',
  '& .MuiInputBase-root': { bgcolor: 'transparent' },
  '& .MuiInputBase-input': {
    py: 0,
    fontSize: '0.875rem',
    lineHeight: 1.15,
    bgcolor: 'transparent',
  },
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function cellText(value) {
  return value == null || value === '' ? '' : String(value)
}

/**
 * Числовая ячейка дерева: тот же ввод, что у непрерывного параметра.
 * Сохранение сразу, в одной очереди с расчётом. Ошибка возвращает прежний текст.
 */
export function HoursValueCell({ value, label, persist, onSaved }) {
  const ctx = useNaryadWorkspace()
  const original = cellText(value)
  const [text, setText] = useState(original)
  const [busy, setBusy] = useState(false)
  const skip = useRef(false)

  useEffect(() => {
    setText(original)
  }, [original])

  async function commit(nextText) {
    const decision = continuousCommitValue(original, nextText)
    if (!decision.save) {
      if (decision.revert) setText(original)
      return
    }
    setBusy(true)
    try {
      await ctx.enqueueSave(async () => {
        while (ctx.mutation.isPending()) await wait(20)
        if (!ctx.mutation.acquire()) {
          setText(original)
          return
        }
        try {
          const result = await persist(decision.value)
          onSaved(result)
        } catch (error) {
          setText(original)
          await ctx.showAlert(error?.message || 'Операция не выполнена')
        } finally {
          ctx.mutation.release()
        }
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Box
      onClick={(event) => event.stopPropagation()}
      onMouseDown={(event) => event.stopPropagation()}
      sx={{ width: '100%' }}
    >
      <TextField
        value={text}
        disabled={busy}
        onChange={(event) => setText(sanitizeSkvNumberInput(event.target.value))}
        onBlur={() => {
          if (skip.current) {
            skip.current = false
            return
          }
          void commit(text)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            skip.current = true
            setText(original)
            event.currentTarget.blur()
          } else if (event.key === 'Enter') {
            event.preventDefault()
            event.currentTarget.blur()
          }
        }}
        variant="standard"
        size="small"
        fullWidth
        InputProps={{ disableUnderline: true }}
        inputProps={{ inputMode: 'decimal', 'aria-label': label }}
        sx={inputSx}
      />
    </Box>
  )
}
