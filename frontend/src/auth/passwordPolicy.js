const UPPERCASE = /[A-ZА-ЯЁ]/
const LOWERCASE = /[a-zа-яё]/
const DIGIT = /[0-9]/
const SPECIAL = /[^A-Za-zА-Яа-яЁё0-9]/

export const PASSWORD_MIN_LENGTH = 14

/** Те же критерии, что PasswordPolicy на сервере. Пустая строка не проходит ни один. */
export function missingPasswordCriteria(password) {
  const value = password ?? ''
  const missing = []
  if (value.length < PASSWORD_MIN_LENGTH) missing.push('минимум 14 символов')
  if (!UPPERCASE.test(value)) missing.push('заглавная латинская или русская буква')
  if (!LOWERCASE.test(value)) missing.push('строчная латинская или русская буква')
  if (!DIGIT.test(value)) missing.push('минимум 1 цифра 0-9')
  if (!SPECIAL.test(value)) missing.push('минимум 1 спецсимвол')
  return missing
}

export function isPasswordValid(password) {
  return missingPasswordCriteria(password).length === 0
}
