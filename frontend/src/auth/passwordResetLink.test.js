import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  buildResetPasswordLink,
  canCopyPasswordResetLink,
  canIssuePasswordReset,
} from './passwordResetLink.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..')

function readRepo(relativePath) {
  return readFileSync(join(root, relativePath), 'utf8')
}

describe('password reset link', () => {
  it('builds a same-origin link and encodes the token', () => {
    assert.equal(
      buildResetPasswordLink('https://burnar.example/', 'a+b/c'),
      'https://burnar.example/reset-password?token=a%2Bb%2Fc',
    )
  })

  it('enables reset only for a saved account', () => {
    assert.equal(canIssuePasswordReset({ isAdding: false, usersId: 7 }), true)
    assert.equal(canIssuePasswordReset({ isAdding: false, usersId: null }), false)
    assert.equal(canIssuePasswordReset({ isAdding: true, usersId: 7 }), false)
  })

  it('enables copy only when a link is present', () => {
    assert.equal(canCopyPasswordResetLink(''), false)
    assert.equal(canCopyPasswordResetLink('   '), false)
    assert.equal(canCopyPasswordResetLink('https://burnar.example/reset-password?token=x'), true)
  })

  it('stores a hash, expires the link in 24 hours and opens a session', () => {
    const sql = readRepo('docs/password-reset.sql')
    const service = readRepo('backend/src/main/java/burnar/auth/password/PasswordResetService.java')
    const security = readRepo('backend/src/main/java/burnar/config/SecurityConfig.java')
    const spa = readRepo('backend/src/main/java/burnar/web/controller/SpaForwardController.java')
    const app = readRepo('frontend/src/App.jsx')
    const form = readRepo('frontend/src/pages/AdminUserFormPanel.jsx')

    assert.equal(sql.includes('password_reset_token_hash'), true)
    assert.equal(sql.includes("now() + interval '24 hours'"), true)
    assert.equal(sql.includes('burnar.consume_password_reset'), true)
    assert.equal(sql.includes('burnar.set_first_login'), true)
    assert.equal(sql.includes('password_reset_token_hash = NULL'), true)
    assert.equal(service.includes('HttpSessionSecurityContextRepository'), true)
    assert.equal(service.includes('CALL burnar.issue_password_reset(?, ?)'), true)
    assert.equal(security.includes('"/api/password-reset", "POST"'), true)
    assert.equal(spa.includes('"/reset-password"'), true)
    assert.equal(app.includes('path="/reset-password"'), true)
    assert.equal(form.includes('Первый вход'), true)
    assert.equal(form.includes('Сбросить пароль'), true)
    assert.equal(form.includes('Копировать'), true)
  })
})
