import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

const navigationPath = join(dirname(fileURLToPath(import.meta.url)), 'Navigation.jsx')

describe('sidebar password change', () => {
  it('places the password button above the divider and the logout button', () => {
    const src = readFileSync(navigationPath, 'utf8')
    const change = src.indexOf('Сменить пароль')
    const divider = src.indexOf('<Divider')
    const logout = src.indexOf('logoutMenuItem.icon')

    assert.ok(change > 0)
    assert.ok(divider > change)
    assert.ok(logout > divider)
  })
})
