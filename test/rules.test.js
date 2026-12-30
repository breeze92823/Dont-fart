import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { sharedHash } from '../scripts/sync-shared.mjs'
import { playRound } from '../scripts/bot.mjs'
import { DIFF, ROOM, UPGRADES, itemPrice, roundParams, upgradeCost } from '../src/shared/balance.js'
import { Host } from '../src/shared/host.js'
import { applyAction, applyResult, frontier, lockOf, newProfile, onJoin, readProfile } from '../src/shared/profile.js'
import { Round, Timeline, contextAt, createPlayer, gasPct, publicSeg, stepPlayer } from '../src/shared/round.js'
import { SCENES } from '../src/shared/scenes.js'
import { makeRng } from '../src/shared/rng.js'

const R = roundParams(1)
const exam = SCENES[0]
const ctxFor = (cover, type = cover ? 'cover' : 'danger', scene = exam) => contextAt({}, [{ i: 0, type, t0: -99, cover, trap: null, ev: null }], 0, scene)
const run = (p, secs, ctx, want, emit = () => {}) => {
  p.want = want
  for (let t = 0; t < secs - 1e-9; t += 0.05) stepPlayer(p, 0.05, ctx, R, emit)
}

test('30 scenes: 4+ distractions, at least one loud, one trap, unique ids', () => {
  assert.equal(SCENES.length, 30)
  assert.equal(new Set(SCENES.map((s) => s.id)).size, 30)
  SCENES.forEach((s, i) => {
    assert.equal(s.n, i + 1)
    assert.ok(s.covers.length >= 4, s.id)
    assert.ok(s.covers.some((c) => c.kind === 'loud'), s.id)
    assert.ok(s.trap?.type && s.trap.say, s.id)
  })
})

test('difficulty rises from scene 1 to 30 and starts at the design values', () => {
  assert.equal(R.duration, 35)
  assert.ok(Math.abs(R.gasRate - 100 / 35) < 1e-6)
  const last = roundParams(30)
  assert.equal(last.duration, 90)
  assert.ok(Math.abs(last.gasRate - 100 / 12) < 1e-6)
  for (let n = 2; n <= 30; n++) {
    const a = roundParams(n - 1)
    const b = roundParams(n)
    assert.ok(b.duration >= a.duration && b.gasRate > a.gasRate && b.window[0] < a.window[0] && b.warn < a.warn)
  }
})

test('a quiet tap under "nobody looks" is safe, a loud fart there is not', () => {
  const p = createPlayer('a')
  p.gas = 60
  run(p, 0.1, ctxFor(1), true)
  run(p, 0.3, ctxFor(1), false)
  assert.equal(p.sus, 0)
  assert.equal(p.stats.quiet, 1)
  assert.ok(p.coins > 0)
  run(p, 1, ctxFor(1), true)
  assert.ok(p.sus > 3)
})

test('a loud noise hides loud farts; plain sight never does', () => {
  const p = createPlayer('a')
  p.gas = 90
  run(p, 1, ctxFor(2), true)
  assert.equal(p.sus, 0)
  const q = createPlayer('b')
  q.gas = 90
  run(q, 1, ctxFor(0), true)
  assert.ok(q.sus > 30, String(q.sus))
  assert.ok(p.fCoin > q.fCoin * 3)
})

test('a full meter blows out by itself and suspicion jumps', () => {
  const p = createPlayer('a')
  p.gas = 99.9
  const seen = []
  run(p, 2.2, ctxFor(0), false, (t) => seen.push(t))
  assert.ok(seen.includes('blowout'))
  assert.ok(p.peak >= 30)
  assert.ok(gasPct(p) < 12)
})

test('holding more and letting it go in one window pays more', () => {
  const pay = (gas) => {
    const p = createPlayer('a')
    p.gas = gas
    run(p, 2.4, ctxFor(2), true)
    run(p, 0.1, ctxFor(2), false)
    return p.coins / p.stats.gas
  }
  assert.ok(pay(90) > pay(30) * 1.5)
})

test('latency grace: 150 ms after the cover ends still counts', () => {
  const segs = [{ i: 0, type: 'cover', t0: 0, cover: 2 }, { i: 1, type: 'danger', t0: 5, cover: 0 }]
  assert.equal(contextAt({}, segs, 5.1, exam).cover, 2)
  assert.equal(contextAt({}, segs, 5.2, exam).cover, 0)
})

test('timeline: contiguous, always warned, never reveals durations or fake-outs', () => {
  for (const scene of SCENES) {
    const tl = new Timeline(scene, roundParams(scene.n), makeRng(scene.n))
    let prev = null
    const seen = new Set()
    let traps = 0
    for (let i = 0; i < 300; i++) {
      const s = tl.take(Infinity)
      if (prev) {
        assert.ok(Math.abs(prev.t1 - s.t0) < 1e-6)
        if (s.cover === 0 && prev.cover > 0) assert.equal(prev.type, 'warn', 'cover only ends after a warning')
        if (prev.type === 'warn') assert.ok(prev.t1 - prev.t0 >= 0.35)
      }
      const pub = publicSeg(s)
      assert.ok(!('fake' in pub) && !('t1' in pub))
      if (s.type === 'danger' || s.type === 'cover' || s.type === 'trap') assert.ok(!('dur' in pub))
      if (s.cover) seen.add(s.ev)
      if (s.trap) traps++
      prev = s
    }
    assert.equal(seen.size, scene.covers.length, scene.id)
    assert.ok(traps > 5, scene.id)
  }
})

test('events are never announced more than half a second early', () => {
  const round = new Round({ scene: SCENES[29], seed: 5, emit: (to, type, d) => type === 'seg' && assert.ok(d.t0 - round.t <= 0.5 + 1e-6) })
  round.add('a', {}, 0)
  for (let i = 0; i < 1200; i++) round.tick(0.05)
  assert.ok(ROOM.eventLead <= 0.5)
})

test('an average player beats scene 1, and later scenes are harder', () => {
  const wins = (n, skill) => Array.from({ length: 40 }, (_, i) => playRound({ n, skill, seed: i + 1 })).filter((r) => r.win).length
  assert.ok(wins(1, 0.55) >= 38)
  assert.ok(wins(30, 0.3) < wins(10, 0.3))
})

test('profile: star gates, purchases at server prices, forged input rejected', () => {
  const p = newProfile(0)
  assert.equal(frontier(p), 1)
  assert.deepEqual(lockOf(p, 2), { after: SCENES[0].name })
  for (let i = 0; i < 5; i++) p.stars[SCENES[i].id] = [1, -1, -1]
  assert.deepEqual(lockOf(p, 6), { stars: 10 })
  for (let i = 0; i < 5; i++) p.stars[SCENES[i].id] = [2, -1, -1]
  assert.deepEqual(lockOf(p, 6), { level: 8 })
  assert.deepEqual(lockOf(p, 1, 'hard'), { level: 36 })
  assert.deepEqual(lockOf(p, 1, 'nightmare'), { after: `${SCENES[0].name} (Hard)` })
  p.up.calm = 8
  assert.equal(lockOf(p, 6), null)
  p.up.calm = 0
  assert.equal(applyAction(p, { do: 'upgrade', id: 'value' }).reason, 'coins')
  p.coins = 1000
  assert.ok(applyAction(p, { do: 'upgrade', id: 'value', price: 0 }).ok)
  assert.equal(p.coins, 1000 - upgradeCost('value', 0))
  for (const bad of [null, {}, { do: 'upgrade', id: '__proto__' }, { do: 'cosmetic', kind: 'constructor', id: 'x' }, { do: 'item', id: 'toString' }, { do: 'daily', day: 1.5 }, { do: 'coins', n: 1e9 }]) assert.equal(applyAction(p, bad).ok, false)
  assert.equal(p.coins, 1000 - upgradeCost('value', 0))
  const dirty = readProfile({ coins: 'NaN', up: { value: 9999 }, inv: { nuke: -5 }, eq: { cloud: 'gold' }, stars: { exam: [9, 'x'] } })
  assert.equal(dirty.coins, 0)
  assert.equal(dirty.up.value, UPGRADES.value.max)
  assert.equal(dirty.inv.nuke, 0)
  assert.equal(dirty.eq.cloud, 'green')
  assert.deepEqual(dirty.stars.exam, [3, -1, -1])
})

test('daily, gift and offline rewards follow the given clock', () => {
  const day = 86_400_000
  const p = newProfile(10 * day)
  p.stats.rounds = 1
  onJoin(p, 10 * day)
  assert.equal(p.daily.day, 1)
  assert.ok(applyAction(p, { do: 'daily', day: 0 }, 10 * day).ok)
  assert.equal(applyAction(p, { do: 'daily', day: 0 }, 10 * day).ok, false)
  assert.equal(applyAction(p, { do: 'gift' }, 10 * day).reason, 'wait')
  p.gift.left = 0
  assert.ok(applyAction(p, { do: 'gift' }, 10 * day).ok)
  onJoin(p, 11 * day) // 24 h away: capped at 12 h of 20 %
  assert.equal(p.offline, Math.round(p.rate * 0.2 * 12))
})

const mkHost = () => {
  const inbox = new Map()
  let clock = 1e12
  const host = new Host({ now: () => clock, send: (id, type, d) => inbox.get(id)?.push([type, d]) })
  return {
    host, inbox,
    add(id, extra = {}) {
      inbox.set(id, [])
      return host.join(id, { name: id, profile: newProfile(clock), ...extra })
    },
    step(s) {
      for (let t = 0; t < s; t += 0.05) {
        clock += 50
        host.tick(0.05)
      }
    },
    sizes: () => [...host.instances.values()].map((i) => i.members.size).sort((a, b) => b - a),
  }
}

test('host: ten players on one scene become 3, 3, 2, 2', () => {
  const h = mkHost()
  for (let i = 0; i < 10; i++) {
    h.add(`p${i}`)
    h.host.message(`p${i}`, 'play', { scene: 1 })
    h.step(0.1)
  }
  assert.deepEqual(h.sizes(), [3, 3, 2, 2])
  for (const inst of h.host.instances.values()) assert.equal(new Set([...inst.members.values()].map((m) => m.seat)).size, inst.members.size)
})

test('host: joining closes 8 seconds into the round; friends sit together', () => {
  const h = mkHost()
  h.add('a', { uid: 'ua' })
  h.host.message('a', 'play', { scene: 1 })
  h.step(ROOM.countdown + ROOM.joinWindow + 0.5)
  h.add('b')
  h.host.message('b', 'play', { scene: 1 })
  assert.deepEqual(h.sizes(), [1, 1])
  h.add('c')
  h.host.message('c', 'play', { scene: 1 })
  h.add('d')
  h.host.message('d', 'play', { scene: 1 })
  h.step(0.1)
  h.add('e', { uid: 'ue' })
  h.host.message('e', 'play', { scene: 1 })
  h.add('f', { friends: ['ue'] })
  h.host.message('f', 'play', { scene: 1 })
  assert.equal(h.host.players.get('f').inst, h.host.players.get('e').inst)
})

test('host: a caught player does not end the round for the others, and trolls hurt nobody', () => {
  const h = mkHost()
  h.add('a')
  h.add('b')
  h.host.message('a', 'play', { scene: 1 })
  h.host.message('b', 'play', { scene: 1 })
  h.step(3.2)
  const round = h.host.players.get('a').inst.round
  const b = round.players.get('b')
  const before = { ...b }
  h.host.message('a', 'troll', { id: 'fake' })
  assert.equal(b.sus, before.sus)
  assert.ok(h.inbox.get('b').some(([t]) => t === 'troll'))
  Object.assign(round.players.get('a'), { sus: 100, calmT: 0 })
  h.step(0.2)
  assert.ok(h.inbox.get('a').some(([t]) => t === 'caught'))
  h.host.message('a', 'giveup')
  assert.ok(h.inbox.get('a').some(([t, d]) => t === 'result' && !d.win))
  assert.ok(!round.over)
  round.players.get('b').gas = 0
  while (!round.over) {
    b.gas = Math.min(b.gas, 20)
    h.step(0.5)
  }
  assert.ok(h.inbox.get('b').some(([t, d]) => t === 'result' && d.win && d.stars >= 1))
})

test('host: an ad break or hidden tab can never hurt anyone, and cannot be abused for long', () => {
  const h = mkHost()
  h.add('a')
  h.host.message('a', 'play', { scene: 1 })
  h.step(4)
  const round = h.host.players.get('a').inst.round
  const a = round.players.get('a')
  a.gas = 99
  h.host.message('a', 'hold', { on: true })
  const t = round.t
  h.step(30) // a 30 s ad, alone: the room waits
  assert.ok(round.t - t < 0.1 && a.gas < 100 && a.sus === 0 && a.stats.blowouts === 0)
  h.host.message('a', 'hold', { on: false })
  h.step(1)
  assert.ok(round.t > t + 0.8)
  // With company the round goes on for the others, and the held player stays safe.
  h.add('b')
  h.add('c')
  h.host.message('a', 'quit')
  h.host.message('b', 'play', { scene: 1 })
  h.host.message('c', 'play', { scene: 1 })
  h.step(4)
  const r2 = h.host.players.get('b').inst.round
  assert.equal(r2, h.host.players.get('c').inst.round)
  h.host.message('b', 'hold', { on: true })
  h.step(0.1)
  const [t2, gas] = [r2.t, r2.players.get('b').gas]
  h.step(5)
  assert.ok(r2.t > t2 + 4.8)
  assert.ok(Math.abs(r2.players.get('b').gas - gas) < 0.5 && r2.players.get('c').gas > gas + 8)
  // Holding forever does not work.
  h.host.message('a', 'play', { scene: 1 })
  h.step(3.5)
  h.host.message('a', 'hold', { on: true })
  h.step(ROOM.hold + 3)
  assert.ok(h.host.players.get('a').inst.round.t > 2)
})

test('host: locked scenes, unknown items and empty slots are refused', () => {
  const h = mkHost()
  const a = h.add('a')
  h.host.message('a', 'play', { scene: 30 })
  assert.equal(a.inst, null)
  h.host.message('a', 'play', { scene: 1 })
  h.step(3.5)
  h.host.message('a', 'item', { id: 'shoe' })
  h.host.message('a', 'item', { id: 'nuke' })
  h.host.message('a', 'item', { id: '__proto__' })
  assert.equal(h.inbox.get('a').filter(([t, d]) => t === 'denied' && (d.reason === 'empty' || d.reason === 'coins')).length, 2)
  a.profile.coins = itemPrice('nuke', 1)
  h.host.message('a', 'item', { id: 'nuke' })
  assert.equal(a.profile.coins >= 0 && a.profile.coins < 60, true)
  assert.ok(h.inbox.get('a').some(([t]) => t === 'nuke'))
})

test('a result pays once, records stars and unlocks the next scene', () => {
  const p = newProfile(0)
  const res = { scene: 'exam', mode: 'normal', win: true, stars: 3, time: 35, farts: 5, warnings: 0, peak: 7, coins: 60, raw: 60, stats: { loud: 1, gas: 90, perfect: 1, combo: 2 } }
  const out = applyResult(p, res, { now: 0 })
  assert.equal(out.unlocked, SCENES[1].name)
  assert.equal(out.next, 2)
  assert.equal(p.coins, 120) // first clear doubles
  assert.equal(applyResult(p, res, { now: 0 }).coins, 60)
})

test('hard and nightmare keep every number inside sane limits', () => {
  for (const mode of ['hard', 'nightmare']) for (let n = 1; n <= 30; n++) {
    const r = roundParams(n, mode)
    assert.ok(r.window[0] >= 1.1 && r.warn >= 0.4 && r.gasRate <= 100 / 8, `${mode} ${n}`)
  }
  assert.ok(roundParams(1, 'endless', DIFF.endless.max).window[0] >= 1.1)
})

test('client and server run the same rules (npm run sync:shared)', () => {
  const dir = fileURLToPath(new URL('../src/shared/', import.meta.url))
  assert.equal(readFileSync(dir + 'HASH', 'utf8').trim(), sharedHash(dir), 'shared rules changed: run npm run sync:shared')
  const server = fileURLToPath(new URL('../../Dont-fart-backend/src/shared/', import.meta.url))
  if (existsSync(server)) assert.equal(sharedHash(server), sharedHash(dir), 'the server has other rules: run npm run sync:shared')
})
