import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Add from '@mui/icons-material/Add'
import Remove from '@mui/icons-material/Remove'
import { Bell, Calculator, FolderTree, Link2, SquareArrowOutUpRight, TriangleAlert } from 'lucide-react'
import { saveVipolnenieFact, saveZadanieExperimentalNorm } from '../../../api/naryadyApi.js'
import { paramColumnDefs, paramRowNumber } from '../actions/params/paramColumns.js'
import { ParamValueCell } from '../actions/params/operParamColumns.jsx'
import { workFieldValue } from '../actions/calc/workPatches.js'
import { HoursValueCell } from './HoursValueCell.jsx'
import { canEditExperimentalNorm, canEditFact } from './gridEditRules.js'
import { useNaryadWorkspace } from './NaryadWorkspaceContext.jsx'
import {
  naryadCorrelationIconName,
  naryadLockIconName,
  naryadOperIconName,
  naryadUncalculatedIconName,
} from './naryadOperIcons.js'

/** Отступ одного уровня (~32px), как в каталоге тематических разделов. */
const LEVEL_INDENT = 4
/** Кнопка раскрытия задаёт нижнюю границу высоты строки дерева. */
const EXPANDER_SIZE = 20
const OPER_ICON_SIZE = 22

/**
 * Потолок ресайза. В mainComponent defaultColumn.maxSize = 500.
 * minSize не задаём: остаётся пакетный минимум 30.
 */
const COLUMN_MAX_SIZE = 4000

/** Имена из naryadOperIconName → компоненты lucide-react 0.469.0. */
const OPER_TYPE_ICONS = {
  calculator: Calculator,
  'square-arrow-out-up-right': SquareArrowOutUpRight,
  'folder-tree': FolderTree,
}

const UNCALCULATED_HINT = 'операция не рассчитана'

const OPER_TYPE_LABELS = {
  calculator: 'Комбинация или алгоритм',
  'square-arrow-out-up-right': 'Ненормируемая работа',
  'folder-tree': 'Структура',
}

function OperTypeMark({ node }) {
  const { workValues } = useNaryadWorkspace()
  const name = naryadOperIconName(node)
  const Icon = name ? OPER_TYPE_ICONS[name] : null
  const uncalculated = naryadUncalculatedIconName(node, workValues.overrides) != null
  if (!Icon && !uncalculated) return null
  return (
    <>
      {uncalculated ? (
        <Tooltip title={UNCALCULATED_HINT}>
          <Box
            component="span"
            role="img"
            aria-label={UNCALCULATED_HINT}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              flexShrink: 0,
              height: EXPANDER_SIZE,
              mr: 0.5,
              color: 'error.main',
            }}
          >
            <TriangleAlert size={OPER_ICON_SIZE} aria-hidden />
          </Box>
        </Tooltip>
      ) : null}
      {Icon ? (
        <Box
          component="span"
          role="img"
          aria-label={OPER_TYPE_LABELS[name]}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            flexShrink: 0,
            height: EXPANDER_SIZE,
            mr: 0.75,
            color: 'text.secondary',
          }}
        >
          <Icon size={OPER_ICON_SIZE} aria-hidden />
        </Box>
      ) : null}
    </>
  )
}

function WorkNameCell({ row, getValue }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', minWidth: 0, minHeight: EXPANDER_SIZE }}>
      {row.depth > 0 ? (
        <Box
          aria-hidden
          sx={{
            width: (theme) => theme.spacing(LEVEL_INDENT * row.depth),
            flexShrink: 0,
          }}
        />
      ) : null}
      {row.getCanExpand() ? (
        <IconButton
          size="small"
          disableRipple
          aria-label={row.getIsExpanded() ? 'Свернуть' : 'Развернуть'}
          onClick={(e) => {
            e.stopPropagation()
            row.getToggleExpandedHandler()()
          }}
          sx={{
            p: 0,
            mr: 0.75,
            width: EXPANDER_SIZE,
            height: EXPANDER_SIZE,
            color: 'text.primary',
            borderRadius: 0,
            backgroundColor: 'transparent',
            '&:hover': { backgroundColor: 'transparent' },
            '&:focus': { backgroundColor: 'transparent' },
            '&:active': { backgroundColor: 'transparent' },
          }}
        >
          {row.getIsExpanded() ? (
            <Remove sx={{ fontSize: 26 }} />
          ) : (
            <Add sx={{ fontSize: 26 }} />
          )}
        </IconButton>
      ) : (
        <Box sx={{ width: EXPANDER_SIZE, flexShrink: 0, mr: 0.75 }} />
      )}
      <OperTypeMark node={row.original} />
      <Box
        component="span"
        sx={{ minWidth: 0, whiteSpace: 'normal' }}
      >
        {getValue() ?? ''}
      </Box>
    </Box>
  )
}

/** Правка расчёта или сброса нормы поверх уже загруженной строки. */
function useWorkField(row, field, getValue) {
  const { workValues } = useNaryadWorkspace()
  const patch = workValues.overrides.get(String(row.original?.id))
  if (patch && Object.prototype.hasOwnProperty.call(patch, field)) {
    return workFieldValue(row.original, field, workValues.overrides)
  }
  const value = getValue()
  return value == null ? '' : value
}

function OverrideTextCell({ row, getValue, field }) {
  return useWorkField(row, field, getValue)
}

function overrideCell(field) {
  return function WorkFieldCell(props) {
    return <OverrideTextCell {...props} field={field} />
  }
}

function FactCell({ row, getValue }) {
  const ctx = useNaryadWorkspace()
  const value = useWorkField(row, 'fact', getValue)
  if (!canEditFact(row.original, ctx.closed)) return value
  return (
    <HoursValueCell
      value={value}
      label="Факт"
      persist={(next) => saveVipolnenieFact(ctx.naryadId, row.original.id, next)}
      onSaved={(result) => {
        ctx.workValues.apply([{ id: result?.id ?? row.original.id, fact: result?.fact ?? '' }])
        ctx.refreshTotals()
      }}
    />
  )
}

function ExperimentalNormCell({ row, getValue }) {
  const ctx = useNaryadWorkspace()
  const value = useWorkField(row, 'n2', getValue)
  if (!canEditExperimentalNorm(row.original, ctx.closed)) return value
  return (
    <HoursValueCell
      value={value}
      label="Н.в. на объём"
      persist={(next) => saveZadanieExperimentalNorm(ctx.naryadId, row.original.id, next)}
      onSaved={(result) => {
        ctx.workValues.apply([{ id: result?.id ?? row.original.id, n2: result?.n2 ?? '' }])
        ctx.refreshTotals()
      }}
    />
  )
}

function col(prefix, accessorKey, header, size, extra = {}) {
  return {
    id: `${prefix}_${accessorKey}`,
    accessorKey,
    header,
    size,
    maxSize: COLUMN_MAX_SIZE,
    enableColumnFilter: false,
    ...extra,
  }
}

/** Общая ячейка шапки над несколькими колонками. BaseTreeTable рисует её как в BaseTable. */
function group(prefix, id, header, columns) {
  return {
    id: `${prefix}_${id}`,
    header,
    columns,
    maxSize: COLUMN_MAX_SIZE,
  }
}

function MarkedValueCell({ getValue, iconName, Icon, label, color = 'text.secondary' }) {
  const text = getValue() ?? ''
  if (!iconName) {
    return text
  }
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', minWidth: 0 }}>
      <Box
        component="span"
        role="img"
        aria-label={label}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          flexShrink: 0,
          height: EXPANDER_SIZE,
          mr: 0.75,
          color,
        }}
      >
        <Icon size={OPER_ICON_SIZE} aria-hidden />
      </Box>
      <Box component="span" sx={{ minWidth: 0, whiteSpace: 'normal' }}>
        {text}
      </Box>
    </Box>
  )
}

/** Image5: замок выполнения в «№ п/п». На задании этой картинки нет. */
function VipOrdCell({ row, getValue }) {
  return (
    <MarkedValueCell
      getValue={getValue}
      iconName={naryadLockIconName(row.original)}
      Icon={Link2}
      label="Работа заблокирована"
    />
  )
}

/** Image4: правило корреляции в «Н.в. на объём», красный колокольчик. */
function VipNormVolumeCell({ row, getValue }) {
  const value = useWorkField(row, 'n2', getValue)
  return (
    <MarkedValueCell
      getValue={() => value}
      iconName={naryadCorrelationIconName(row.original)}
      Icon={Bell}
      label="Есть правило корреляции"
      color="error.main"
    />
  )
}

/**
 * Колонки дерева без «Факт»/«Период»; каждый вызов — новые объекты (ресайз не течёт между вкладками).
 * vipMarks включает Image4/Image5 только у выполнения.
 */
function makePlanTreeColumns(prefix, { vipMarks = false } = {}) {
  return [
    //col(prefix, 'id', 'Код', 70),
    col(prefix, 'ord', '№ п/п', vipMarks ? 120 : 80, vipMarks ? { cell: VipOrdCell } : {}),
    col(prefix, 'nm', 'Название работы', 250, { cell: WorkNameCell }),
    col(prefix, 'begoperdate', 'Время начала работы', 180, { cell: overrideCell('begoperdate') }),
    col(prefix, 'istnorm', 'Источник нормирования', 140, { cell: overrideCell('istnorm') }),
    group(prefix, 'interval', 'Интервал', [
      col(prefix, 'ot', 'от', 50, { cell: overrideCell('ot') }),
      col(prefix, 'do_', 'до', 50, { cell: overrideCell('do_') }),
    ]),
    group(prefix, 'norm', 'Норма времени', [
      col(prefix, 'n1', 'на ед. измер.', 90, { cell: overrideCell('n1') }),
      col(prefix, 'n2', 'на объём раб.', vipMarks ? 150 : 110, {
        cell: vipMarks ? VipNormVolumeCell : ExperimentalNormCell,
      }),
    ]),
  ]
}

function ParamNumberCell({ row }) {
  return paramRowNumber(row.index)
}

function makeParamColumns(prefix) {
  return paramColumnDefs(prefix).map((column) => {
    const next = { ...column, maxSize: COLUMN_MAX_SIZE }
    if (column.id.endsWith('_num')) next.cell = ParamNumberCell
    if (column.id.endsWith('_val')) next.cell = ParamValueCell
    return next
  })
}

/**
 * Колонки дерева задания (Delphi trGrdNar, видимые).
 * Expander в «Название работы» — в BaseTreeTable шеврона нет.
 */
export const naryadZadanieColumns = [
  ...makePlanTreeColumns('zad'),
  // col('zad', 'tipbur', 'ЭКС', 80),
]

/** Как у задания, плюс «Факт» сразу после нормы времени и перед «Период». */
export const naryadVipolnenieColumns = [
  ...makePlanTreeColumns('vip', { vipMarks: true }),
  col('vip', 'fact', 'Факт', 70, { cell: FactCell }),
  // col('vip', 'tipbur', 'ЭКС', 80),
  col('vip', 'period_nm', 'Период', 180),
]

/** Параметры операции задания (Delphi GrdParams). */
export const naryadZadanieParamColumns = makeParamColumns('zadp')

/** Параметры операции выполнения — отдельный массив, без общих ссылок с заданием. */
export const naryadVipolnenieParamColumns = makeParamColumns('vipp')
