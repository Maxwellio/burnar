import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { missingPasswordCriteria, isPasswordValid } from './passwordPolicy.js'

describe('password policy', () => {
  it('accepts a Latin password with case, digit and special', () => {
    assert.deepEqual(missingPasswordCriteria('Abcdefghijkl1!'), [])
    assert.equal(isPasswordValid('Abcdefghijkl1!'), true)
  })

  it('accepts Russian letters in place of Latin', () => {
    assert.equal(isPasswordValid('ПарольПароль1!'), true)
  })

  it('accepts Yo as the required upper and lower letter', () => {
    assert.equal(isPasswordValid(`Ё${'ё'.repeat(11)}1!`), true)
  })

  it('treats a space as a special character', () => {
    assert.equal(isPasswordValid('Abcdefghijkl 1'), true)
  })

  it('names every missing requirement and does not treat Cyrillic as special', () => {
    assert.ok(missingPasswordCriteria('Пароль1!').includes('минимум 14 символов'))
    assert.ok(missingPasswordCriteria('парольпароль1!').includes('заглавная латинская или русская буква'))
    assert.ok(missingPasswordCriteria('ПАРОЛЬПАРОЛЬ1!').includes('строчная латинская или русская буква'))
    assert.ok(missingPasswordCriteria('ПарольПароль!!').includes('минимум 1 цифра 0-9'))
    assert.ok(missingPasswordCriteria('ПарольПароль12').includes('минимум 1 спецсимвол'))
    assert.equal(isPasswordValid('ПарольПароль12'), false)
  })

  it('rejects an empty password', () => {
    assert.equal(missingPasswordCriteria('').length, 5)
    assert.equal(isPasswordValid(null), false)
  })
})
