import assert from 'node:assert/strict'
import { test } from 'node:test'
import { simulate } from '../scripts/sim-economy.mjs'

test('pacing: everything takes ~24 h non-stop (within 15%)', () => {
  const r = simulate({ hoursPerDay: 24, maxHours: 40 })
  assert.equal(r.cleared, 90)
  assert.ok(Math.abs(r.played / 24 - 1) <= 0.15, `${r.played} h`)
})
test('pacing: ~5 days for 2 hours a day (within 15%)', () => {
  const r = simulate({ hoursPerDay: 2, maxHours: 40 })
  assert.equal(r.cleared, 90)
  assert.ok(Math.abs(r.days / 5 - 1) <= 0.15, `${r.days} days`)
})
