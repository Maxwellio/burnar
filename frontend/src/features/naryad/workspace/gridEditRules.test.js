import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { canEditExperimentalNorm, canEditFact, factSavePatch } from './gridEditRules.js'

describe('fact cell', () => {
  it('is editable on an open unlocked work that is not a block and not type 81', () => {
    assert.equal(canEditFact({ operlifetype: 78, locked: 0 }, false), true)
    assert.equal(canEditFact({ operlifetype: 79, locked: 0 }, false), true)
    assert.equal(canEditFact({ operlifetype: 80, locked: '0' }, false), true)
    assert.equal(canEditFact({ operlifetype: 82, locked: null }, false), true)
    assert.equal(canEditFact({ operlifetype: 81, locked: 0 }, false), false)
    assert.equal(canEditFact({ operlifetype: '', locked: 0 }, false), false)
    assert.equal(canEditFact({ operlifetype: null, locked: 0 }, false), false)
    assert.equal(canEditFact({ locked: 0 }, false), false)
    assert.equal(canEditFact({ operlifetype: 79, locked: 1 }, false), false)
    assert.equal(canEditFact({ operlifetype: 79, locked: '1' }, false), false)
    assert.equal(canEditFact({ operlifetype: 79, locked: true }, false), false)
    assert.equal(canEditFact({ operlifetype: 79, locked: 0 }, true), false)
    assert.equal(canEditFact(null, false), false)
  })
})

describe('fact save patch', () => {
  it('keeps the volume norm unless correlation returned one', () => {
    assert.deepEqual(factSavePatch(4, { id: 4, fact: 1.5 }), { id: 4, fact: 1.5 })
    assert.deepEqual(factSavePatch(4, { id: 4, fact: null }), { id: 4, fact: '' })
    assert.deepEqual(factSavePatch(4, { id: 4, fact: 1.2, n2: 0.8 }), { id: 4, fact: 1.2, n2: 0.8 })
    assert.deepEqual(factSavePatch(4, { id: 4, fact: 1.2, n2: null }), { id: 4, fact: 1.2, n2: '' })
    assert.deepEqual(factSavePatch(4, null), { id: 4, fact: '' })
  })
})

describe('experimental norm cell', () => {
  it('is editable only for an open type 82 work', () => {
    assert.equal(canEditExperimentalNorm({ operlifetype: 82 }, false), true)
    assert.equal(canEditExperimentalNorm({ operlifetype: '82' }, false), true)
    assert.equal(canEditExperimentalNorm({ operlifetype: 82, locked: 1 }, false), true)
    assert.equal(canEditExperimentalNorm({ operlifetype: 82 }, true), false)
    assert.equal(canEditExperimentalNorm({ operlifetype: 79 }, false), false)
    assert.equal(canEditExperimentalNorm({ operlifetype: 80 }, false), false)
    assert.equal(canEditExperimentalNorm({ operlifetype: 78 }, false), false)
    assert.equal(canEditExperimentalNorm({ operlifetype: null }, false), false)
    assert.equal(canEditExperimentalNorm(null, false), false)
  })
})
