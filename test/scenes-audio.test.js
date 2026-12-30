import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LOOPS, MOODS, SFX } from '../src/engine/synth.js'
import { SCENES } from '../src/shared/scenes.js'

test('every scene has its sounds and its music', () => {
  for (const id of LOOPS) assert.ok(SFX[id], `loop ${id} has a sound`)
  for (const s of SCENES) {
    assert.ok(MOODS[s.mood], `${s.id}: mood ${s.mood}`)
    for (const c of s.covers) if (c.sfx) assert.ok(SFX[c.sfx], `${s.id}: ${c.sfx}`)
  }
})
