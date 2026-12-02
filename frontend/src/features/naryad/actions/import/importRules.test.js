import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { IMPORT_CONFIRM, canImportZadanieWorks } from './importRules.js'

describe('canImportZadanieWorks', () => {
  const ready = {
    closed: false,
    pending: false,
  }

  it('imports into an open vipolnenie even when it already has works', () => {
    assert.equal(canImportZadanieWorks(ready), true)
    assert.equal(canImportZadanieWorks({ ...ready, lockFlags: new Map() }), true)
    assert.equal(canImportZadanieWorks({ ...ready, lockFlags: null }), true)
    assert.equal(canImportZadanieWorks({ ...ready, lockFlags: new Map([['1', 0]]) }), true)
    assert.equal(canImportZadanieWorks({ ...ready, lockFlags: new Map([['1', 1], ['2', 0]]) }), true)
    assert.equal(IMPORT_CONFIRM, 'Все существующие работы в выполнении будут удалены, Вы уверены?')
  })

  it('refuses a closed part and a pending mutation', () => {
    assert.equal(canImportZadanieWorks({ ...ready, closed: true }), false)
    assert.equal(canImportZadanieWorks({ ...ready, closed: null }), false)
    assert.equal(canImportZadanieWorks({ ...ready, pending: true }), false)
  })
})
