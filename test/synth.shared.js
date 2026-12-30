import assert from 'node:assert/strict'
import { AMBIENCE, MOODS, SFX, SR, render } from '../src/engine/synth.js'

const check = (out, name, lo = 0.05, hi = 8) => {
  let peak = 0
  for (const v of out) {
    assert.ok(Number.isFinite(v), `${name}: not a number`)
    peak = Math.max(peak, Math.abs(v))
  }
  assert.ok(peak > 0.2 && peak <= 1, `${name}: peak ${peak}`)
  assert.ok(out.length / SR >= lo && out.length / SR <= hi, `${name}: ${out.length / SR} s`)
}

// The sounds are split over several test files, which node runs at the same time.
export const SHARDS = 4
export function checkShard(n) {
  const jobs = [
    ...Object.keys(SFX).map((id) => ({ kind: 'sfx', id })),
    ...Object.keys(AMBIENCE).map((id) => ({ kind: 'amb', id })),
    ...Object.keys(MOODS).map((id) => ({ kind: 'music', id })),
    ...[1, 2, 3, 4, 5, 6, 7, 8].flatMap((seed) => [true, false].map((loud) => ({ kind: 'fart', id: `fart ${seed}`, seed, opt: { loud } }))),
  ]
  jobs.filter((_, i) => i % SHARDS === n).forEach((j) => check(render(j), j.id, j.kind === 'music' ? 8 : 0.05, j.kind === 'music' ? 32 : 8))
}
