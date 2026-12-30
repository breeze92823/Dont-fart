// A simulated player for balancing: sees only what a client sees, reacts with a human delay.
// skill 0..1 (0.5 = average).
import { Round, gasPct, segAt } from '../src/shared/round.js'
import { SCENES } from '../src/shared/scenes.js'
import { lerp } from '../src/shared/balance.js'
import { makeRng } from '../src/shared/rng.js'

export function playRound({ n, mode = 'normal', up = {}, skill = 0.5, seed = 1, items = 0, dt = 1 / 20 }) {
  const scene = SCENES[n - 1]
  const rng = makeRng(seed * 7919 + 13)
  let result = null
  const round = new Round({ scene, mode, seed, emit: (to, type, data) => type === 'result' && (result = data) })
  const p = round.add('a', up, 0)
  const react = lerp(0.42, 0.2, skill)
  let delay = react
  let lastSeg = -1
  let stopPct = 0
  let sprays = items
  let greedy = false // misreads this window: keeps going into the danger
  let overrun = 0
  let early = false // jumps the gun on a distraction (fake-outs punish it)
  while (!round.over && round.t < 900) {
    const seen = segAt(round.segs, round.t - delay) // what the player has taken in so far
    if (seen && seen.i !== lastSeg) {
      lastSeg = seen.i
      delay = react * rng.range(0.7, 1.4)
      stopPct = rng.range(0, 12)
      if (seen.type === 'cover') greedy = rng() < lerp(0.24, 0.05, skill)
      early = seen.type === 'tell' && rng() < lerp(0.3, 0.08, skill)
      if (seen.type === 'danger' || seen.type === 'trap') overrun = greedy ? round.t + rng.range(0.1, 0.5) : 0
    }
    const g = gasPct(p)
    let want = false
    const slip = rng() < lerp(0.004, 0.0006, skill) // now and then a plain mistake
    if (seen?.type === 'cover') {
      if (seen.cover === 2) want = p.farting ? g > stopPct : g > lerp(20, 12, skill) && p.armed
      else {
        const tapping = p.farting && p.fartT < 0.15
        want = p.farting ? tapping : g > 18 && p.armed && rng() < 0.7
        if (g > 78 && p.sus < 45) want = p.farting ? g > 45 : p.armed // forced to risk a loud one
      }
    } else if (seen?.type === 'warn') want = p.farting && rng() < lerp(0.6, 0.35, skill) && round.t - seen.t0 < 0.3
    else if (g > 93 && seen?.type !== 'trap') want = p.farting ? p.fartT < 0.15 : p.armed // tap in plain sight rather than blow out
    else if (round.t < overrun) want = p.farting
    else if (early && seen?.type === 'tell') want = p.farting ? p.fartT < 0.5 : p.armed && g > 25
    if (seen?.type === 'warn' && greedy) want = p.farting
    if (slip) want = true
    if (sprays > 0 && p.sus > 70) {
      sprays--
      round.item('a', 'spray')
    }
    round.want('a', want)
    round.tick(dt)
    if (p.caught) return { ...round.settle(p), time: round.t }
  }
  return result ?? round.settle(p)
}
