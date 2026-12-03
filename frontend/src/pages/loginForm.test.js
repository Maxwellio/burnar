import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'Login.jsx'), 'utf8')

describe('login form', () => {
  it('keeps the title, logo and ownership notice from main', () => {
    assert.equal(src.includes('Расчет наряда на производство буровых работ'), true)
    assert.equal(src.includes("url(/icon2.png)"), true)
    assert.equal(src.includes('ПАО "Сургутнефтегаз"'), true)
    assert.equal(src.includes('коммерческой тайны'), true)
  })
})
