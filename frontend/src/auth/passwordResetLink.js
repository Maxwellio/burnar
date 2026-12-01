/** Ссылка, которую админ копирует и отправляет пользователю. Токен в ответе сервера сырой, один раз. */
export function buildResetPasswordLink(origin, token) {
  const base = String(origin ?? '').replace(/\/+$/, '')
  return `${base}/reset-password?token=${encodeURIComponent(token ?? '')}`
}

/** Сброс доступен только у уже сохранённой учётки, не у ответственного лица и не в режиме добавления. */
export function canIssuePasswordReset({ isAdding = false, usersId = null } = {}) {
  return !isAdding && usersId != null
}

export function canCopyPasswordResetLink(link) {
  return typeof link === 'string' && link.trim() !== ''
}
