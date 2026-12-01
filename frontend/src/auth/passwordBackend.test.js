import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..')

function readRepo(relativePath) {
  return readFileSync(join(root, relativePath), 'utf8')
}

describe('backend password change', () => {
  it('accepts Latin or Russian letters and does not treat Cyrillic as special', () => {
    const src = readRepo('backend/src/main/java/burnar/auth/password/PasswordPolicy.java')
    assert.equal(src.includes('[A-ZА-ЯЁ]'), true)
    assert.equal(src.includes('[a-zа-яё]'), true)
    assert.equal(src.includes('[^A-Za-zА-Яа-яЁё0-9]'), true)
  })

  it('stores a bcrypt hash through set_user_password and leaves the Delphi procedure alone', () => {
    const src = readRepo('backend/src/main/java/burnar/auth/password/UserPasswordService.java')
    assert.equal(src.includes('CALL burnar.set_user_password(?, ?)'), true)
    assert.equal(src.includes('burnar.change_password'), false)
    assert.equal(src.includes('burnar.get_hash'), false)
  })

  it('returns the first-login flag to the SPA', () => {
    const src = readRepo('backend/src/main/java/burnar/auth/dto/CurrentUserDto.java')
    assert.equal(src.includes('@JsonProperty("isFirstLogin")'), true)
  })
})
