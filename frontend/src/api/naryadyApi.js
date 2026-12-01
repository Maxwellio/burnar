// API списка нарядов и дерева месяцев для боковой панели DynamicDateList.
import { buildQuery, request, requestJson } from './http.js'

/** Текст Spring `message` (отказ процедуры, незаблокированные работы) важнее голого статуса. */
async function requestAction(path, options = {}) {
  const res = await request(path, {
    headers: { Accept: 'application/json', ...(options.headers || {}) },
    ...options,
  })
  if (!res.ok) {
    let message = `Request failed: ${res.status}`
    try {
      const data = await res.json()
      if (typeof data?.message === 'string' && data.message.trim()) {
        message = data.message
      }
    } catch {
      // не JSON — оставляем статус
    }
    throw new Error(message)
  }
  if (res.status === 204) return null
  return res.json()
}

/** @returns {Promise<Array<{ year: number, month: string[] }>>} */
export function fetchNaryadyPeriods(dateMode = 0, orgUnitId) {
  return requestJson(
    `/naryady/periods${buildQuery({
      dateMode,
      orgUnitId: orgUnitId == null || orgUnitId === '' ? undefined : orgUnitId,
    })}`,
  )
}

/** Заголовок карточки: id, nameNar, флаги описателей и закрытия. */
export function fetchNaryadHeader(id) {
  return requestJson(`/naryady/${id}`)
}

/** Бригады для создания наряда: id = spr_workers.key, nm = путь подразделения. */
export function fetchCreateBrigades() {
  return requestAction('/naryady/create-brigades')
}

/** Новый наряд. В ответе { id }. Пустые имя и дата начала не передаются. */
export function createNaryad(body) {
  return requestAction('/naryady', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

/** Удаление одного наряда со списка. */
export function deleteNaryadListItem(id) {
  return requestAction(`/naryady/${id}`, { method: 'DELETE' })
}

/** Текст алгоритма выбранной операции (пустой, если тип не 80). */
export function fetchNaryadAlgorithm(algorithmPath, nodeId) {
  return requestJson(`${algorithmPath}${buildQuery({ nodeId })}`)
}

/** Обновляет Delphi BGR-цвет одной строки задания или выполнения. */
export function updateNaryadRowColor(id, part, nodeId, color) {
  return requestJson(`/naryady/${id}/${part}/${nodeId}/color`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ color }),
  })
}

/** Сумма листьев: задание { duration }, выполнение { normDuration, factDuration }. */
export function fetchNaryadTotals(id, part) {
  return requestJson(`/naryady/${id}/${part}/totals`)
}

/** closed: true закрывает часть от изменений, false открывает. */
export function setNaryadPartClosed(id, part, closed) {
  return requestAction(`/naryady/${id}/${part}/closed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ closed }),
  })
}

/** Признаки locked всех работ выполнения: [{ id, locked }]. Один раз на загрузку дерева. */
export function fetchNaryadWorkLocks(id) {
  return requestJson(`/naryady/${id}/vipolnenie/lock-flags`)
}

/** Блокировка выполнения: сервер берёт самую позднюю выбранную строку. */
export function lockNaryadWorks(id, nodeIds) {
  return requestAction(`/naryady/${id}/vipolnenie/lock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nodeIds }),
  })
}

/** Разблокировка выполнения: сервер берёт самую раннюю выбранную строку. */
export function unlockNaryadWorks(id, nodeIds) {
  return requestAction(`/naryady/${id}/vipolnenie/unlock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nodeIds }),
  })
}

/** Поля единственной строки для кнопки «удалить блок без вложенных работ». */
export function fetchNaryadWorkAction(id, part, nodeId) {
  return requestJson(`/naryady/${id}/${part}/nodes/${nodeId}/action`)
}

/** actDelSelOpers: одна или несколько выбранных работ, вместе с вложенными. */
export function deleteNaryadWorks(id, part, nodeIds) {
  return requestAction(`/naryady/${id}/${part}/works/delete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nodeIds }),
  })
}

/** actCreateCopyNarVip: пустой описатель выполнения и копия сквозных параметров. */
export function createEmptyVipolnenie(id) {
  return requestAction(`/naryady/${id}/vipolnenie`, { method: 'POST' })
}

/** actImportRabZad: перенос работ задания, datein остаётся пустой. */
export function importZadanieWorks(id) {
  return requestAction(`/naryady/${id}/vipolnenie/import-zadanie`, { method: 'POST' })
}

/** ToolButton23: заменить работы задания работами выполнения. */
export function replaceZadanieFromVipolnenie(id) {
  return requestAction(`/naryady/${id}/vipolnenie/replace-zadanie`, { method: 'POST' })
}

/** Родитель, тип и имя всех строк части. Кнопки буфера смотрят сюда, не в таблицу. */
export function fetchNaryadStructure(id, part) {
  return requestJson(`/naryady/${id}/${part}/structure`)
}

/** Вставка снимка: place before, after или inside. */
export function pasteNaryadClipboard(id, part, payload) {
  return requestAction(`/naryady/${id}/${part}/clipboard/paste`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

/** Пустой блок перед выбранной строкой или сразу после неё. Пустое имя создаёт блок. */
export function addNaryadEmptyBlock(id, part, beforeNodeId, name, place) {
  return requestAction(`/naryady/${id}/${part}/blocks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ beforeNodeId, name, place }),
  })
}

/** Вставка из каталога: mode full|empty, place before|after|end|inside. */
export function insertNaryadCatalog(id, part, payload) {
  return requestAction(`/naryady/${id}/${part}/catalog`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

/** actRenameBlock. */
export function renameNaryadBlock(id, part, nodeId, name) {
  return requestAction(`/naryady/${id}/${part}/blocks/${nodeId}/name`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
}

/** act*_del_block: снять блок и поднять вложенные работы на его уровень. */
export function deleteNaryadBlock(id, part, nodeId) {
  return requestAction(`/naryady/${id}/${part}/blocks/${nodeId}/delete`, {
    method: 'POST',
  })
}

/** Обновляет цвет всех переданных строк одной части наряда. */
export function updateNaryadRowsColor(id, part, nodeIds, color) {
  return requestJson(`/naryady/${id}/${part}/colors`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ color, nodeIds }),
  })
}


/** Шапка сквозных параметров: { begDate, closed, closedDate, readOnly, readOnlyReason }. */
export function fetchNaryadSkvHeader(id, part) {
  return requestAction(`/naryady/${id}/${part}/skv`)
}

/** Расчёт операции: { rebuilt, node, dates }. rebuilt — расчёт не выполнялся. */
export function calcNaryadOper(id, part, nodeId) {
  return requestAction(`/naryady/${id}/${part}/${nodeId}/calc`, { method: 'POST' })
}

/** actReOrderRab: номера соседей выбранной строки. Тело ответа пустое. */
export function renumberNaryadLevel(id, part, nodeId) {
  return requestAction(`/naryady/${id}/${part}/nodes/${nodeId}/renumber`, { method: 'POST' })
}

/** actShowOk: [{ fileName }] — имена htm из istochniki.lnkfile. */
export function fetchNaryadOcards(id, part, nodeId) {
  return requestAction(`/naryady/${id}/${part}/nodes/${nodeId}/ocards`)
}

/** Значение параметра операции. value — число или код списка, null очищает. */
export function saveNaryadOperParam(id, part, nodeId, parcode, value) {
  return requestAction(`/naryady/${id}/${part}/${nodeId}/params/${parcode}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value }),
  })
}

/** Периоды выполнения наряда, по началу и окончанию. */
export function fetchVipolneniePeriods(id) {
  return requestAction(`/naryady/${id}/vipolnenie/periods`)
}

/** Новый период. Ключ назначает триггер вставки. */
export function createVipolneniePeriod(id, body) {
  return requestAction(`/naryady/${id}/vipolnenie/periods`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function updateVipolneniePeriod(id, periodKey, body) {
  return requestAction(`/naryady/${id}/vipolnenie/periods/${periodKey}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function deleteVipolneniePeriod(id, periodKey) {
  return requestAction(`/naryady/${id}/vipolnenie/periods/${periodKey}`, {
    method: 'DELETE',
  })
}

/** Текущая дата начала работы. null — в диалоге стоит текущий момент. */
export function fetchVipolnenieBegoperdate(id, nodeId) {
  return requestAction(`/naryady/${id}/vipolnenie/nodes/${nodeId}/begoperdate`)
}

/** Факт выполнения в часах. null очищает. Ответ — { id, fact } как в дереве. */
export function saveVipolnenieFact(id, nodeId, value) {
  return requestAction(`/naryady/${id}/vipolnenie/${nodeId}/fact`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value }),
  })
}

/** Норма на объём экспериментальной работы, в часах. null очищает. */
export function saveZadanieExperimentalNorm(id, nodeId, value) {
  return requestAction(`/naryady/${id}/zadanie/${nodeId}/norm`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value }),
  })
}

/** Ручная дата начала. Ответ — текст колонки дерева. */
export function setVipolnenieBegoperdate(id, nodeId, begoperdate) {
  return requestAction(`/naryady/${id}/vipolnenie/nodes/${nodeId}/begoperdate`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ begoperdate }),
  })
}

/** Пишет период выбранным работам выполнения. */
export function bindVipolneniePeriod(id, periodKey, nodeIds) {
  return requestAction(`/naryady/${id}/vipolnenie/periods/bind`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ periodKey, nodeIds }),
  })
}

/** Шапка общих параметров, бригады и флажки отчёта. Таблица — отдельно, для BaseTable. */
export function fetchNaryadGlobal(id) {
  return requestAction(`/naryady/${id}/global`)
}

/** Строки znparams общих параметров, вместе со справочными названиями. */
export function fetchNaryadGlobalParams(id) {
  return requestAction(`/naryady/${id}/global/params`)
}

/** Загрузка кустов и скважин из ИС «Бурение»: CALL public.getkustwell. */
export function refreshWellsByTehmesto(tehmesto) {
  return requestAction('/naryady/wells/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tehmesto }),
  })
}

/** Шапка, изменённые строки znparams и, если флажки менялись, их новый состав. */
export function saveNaryadGlobal(id, payload) {
  return requestAction(`/naryady/${id}/global`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

/** Дата начала работ и изменённые строки сквозных параметров: { dateChanged, paramsChanged }. */
export function saveNaryadSkv(id, part, payload) {
  return requestAction(`/naryady/${id}/${part}/skv`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}
