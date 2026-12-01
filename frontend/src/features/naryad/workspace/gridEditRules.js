import { isWorkLocked } from '../actions/lock/lockRules.js'

function operType(node) {
  if (node?.operlifetype == null || node.operlifetype === '') return null
  const type = Number(node.operlifetype)
  return Number.isFinite(type) ? type : null
}

/** Факт выполнения: открытая часть, не блок, не тип 81, строка не заблокирована. */
export function canEditFact(node, closed) {
  if (closed === true || node == null) return false
  if (isWorkLocked(node.locked)) return false
  const type = operType(node)
  return type != null && type !== 81
}

/**
 * Ответ сохранения факта. n2 есть только когда сработало правило factkorr,
 * и тогда ячейка нормы на объём тоже обновляется.
 */
export function factSavePatch(id, result) {
  const patch = { id: result?.id ?? id, fact: result?.fact ?? '' }
  if (result != null && Object.prototype.hasOwnProperty.call(result, 'n2')) {
    patch.n2 = result.n2 ?? ''
  }
  return patch
}

/** Н.в. на объём в задании: только открытая экспериментальная работа (тип 82). */
export function canEditExperimentalNorm(node, closed) {
  if (closed === true || node == null) return false
  return operType(node) === 82
}
