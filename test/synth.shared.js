import assert from 'node:assert/strict'
import { AMBIENCE, LOOPS, MOODS, SFX, SR, loudness, phoneShare, render } from '../src/engine/synth.js'

const check = (out, name, lo = 0.05, hi = 8) => {
  let peak = 0
  for (const v of out) {
    assert.ok(Number.isFinite(v), `${name}: not a number`)
    peak = Math.max(peak, Math.abs(v))
  }
  assert.ok(peak > 0.2 && peak <= 1, `${name}: peak ${peak}`)
  assert.ok(out.length / SR >= lo && out.length / SR <= hi, `${name}: ${out.length / SR} s`)
}
// Even loudness, audible on a phone, and loops without a click.
const TARGET = { sfx: -13, amb: -17, music: -15 }
const checkMix = (out, j) => {
  const want = j.kind === 'fart' ? (j.opt.loud ? -12 : -15) : TARGET[j.kind]
  const l = loudness(out)
  assert.ok(l < want + 1.5 && l > want - 7, `${j.id}: ${l.toFixed(1)} dB instead of ${want}`)
  if (j.kind === 'fart' || j.id === 'heart') assert.ok(phoneShare(out) > 0.12, `${j.id}: phones cannot play it`)
  if (j.kind === 'music' || j.kind === 'amb' || LOOPS.has(j.id)) assert.ok(Math.abs(out[0] - out.at(-1)) < 0.02, `${j.id}: the loop clicks`)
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
  jobs.filter((_, i) => i % SHARDS === n).forEach((j) => {
    const out = render(j)
    check(out, j.id, j.kind === 'music' ? 8 : 0.05, j.kind === 'music' ? 32 : 8)
    checkMix(out, j)
  })
}
