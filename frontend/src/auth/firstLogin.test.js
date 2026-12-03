import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { mustChangePasswordOnEntry } from './firstLogin.js'

describe('first login gate', () => {
  it('requires a password change only when the flag is strictly true', () => {
    assert.equal(mustChangePasswordOnEntry({ isFirstLogin: true }), true)
    assert.equal(mustChangePasswordOnEntry({ isFirstLogin: false }), false)
    assert.equal(mustChangePasswordOnEntry({ isFirstLogin: null }), false)
    assert.equal(mustChangePasswordOnEntry({}), false)
    assert.equal(mustChangePasswordOnEntry(null), false)
  })
})
