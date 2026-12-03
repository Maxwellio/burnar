/** Форма смены пароля при входе только для явного true. null и false — обычный вход. */
export function mustChangePasswordOnEntry(user) {
  return user?.isFirstLogin === true
}
