export const IMPORT_CONFIRM =
  'Все существующие работы в выполнении будут удалены, Вы уверены?'

/**
 * Импорт доступен у открытого выполнения и когда в нём уже есть работы,
 * в том числе заблокированные. Вопрос перед вызовом предупреждает, что они будут удалены.
 */
export function canImportZadanieWorks({ closed, pending = false } = {}) {
  return closed === false && !pending
}
