// npm run sim:economy : how long until everything is finished?
//   non-stop player : plays without a break                     target 24 hours
//   normal player   : 2 hours a day + offline, daily and gifts  target 5 days
// "Everything" = all 30 scenes cleared in Normal, Hard and Nightmare, every upgrade at its maximum
// and every collection item bought. Rounds are sampled from the real rules with a simulated player
// (bot.mjs), purchases and rewards run through the real profile code.
import { COSMETICS, DAILY, MODES, UPGRADES, upgradeCost, itemPrice } from '../src/shared/balance.js'
import { applyAction, applyResult, chapterNow, lockOf, newProfile, onJoin, questStep, tickProfile, totalStars } from '../src/shared/profile.js'
import { SCENES } from '../src/shared/scenes.js'
import { playRound } from './bot.mjs'

const TARGET = { nonstop: 24, normal: 5 }
const OVERHEAD = 11 // s per round for the countdown, results and menus
const HOUR = 3_600_000

// Round outcomes by (scene, mode, upgrade level bucket), sampled once.
const cache = new Map()
let seed = 1
function sampleRound(n, mode, up, skill, i) {
  const lvl = Math.round((up.capacity + up.quiet + up.calm) / 3 / 5) * 5
  const key = `${n}|${mode}|${lvl}`
  let list = cache.get(key)
  if (!list) cache.set(key, (list = Array.from({ length: 6 }, () => playRound({ n, mode, up: { capacity: lvl, quiet: lvl, calm: lvl, items: lvl, value: 0 }, skill, seed: seed++, items: 1, dt: 1 / 15 }))))
  const r = list[i % list.length]
  return { ...r, coins: r.coins * (1 + up.value * UPGRADES.value.per) }
}

export function simulate({ hoursPerDay, skill = 0.6, maxHours = 400 }) {
  let now = Date.UTC(2026, 0, 1, 8)
  const start = now
  const p = newProfile(now)
  p.tut = true
  onJoin(p, now)
  let played = 0 // ms
  let today = 0
  let rounds = 0
  let tries = 0
  const log = []
  let chapter = 0
  const src = { rounds: 0, quests: 0, gifts: 0, daily: 0, offline: 0 }
  const act = (m, k) => {
    const r = applyAction(p, m, now)
    if (r.ok && k) src[k] += r.coins ?? 0
    return r.ok
  }
  const claim = () => {
    if (p.offline > 0) act({ do: 'offline' }, 'offline')
    for (let i = 0; i < p.daily.day; i++) if (!p.daily.claimed.includes(i)) act({ do: 'daily', day: i }, 'daily')
    if (p.gift.left <= 0) act({ do: 'gift' }, 'gifts')
  }
  // Spends like a sensible player: the cheapest upgrade first, cosmetics once they are cheap.
  const spend = () => {
    for (;;) {
      const ups = Object.keys(UPGRADES).filter((k) => p.up[k] < UPGRADES[k].max).map((k) => ({ m: { do: 'upgrade', id: k }, c: upgradeCost(k, p.up[k]) * (k === 'value' ? 0.7 : 1) }))
      const cos = Object.keys(COSMETICS).flatMap((kind) => COSMETICS[kind].filter((c) => !p.own[kind].includes(c.id)).map((c) => ({ m: { do: 'cosmetic', kind, id: c.id }, c: c.price * 1.4 })))
      const next = [...ups, ...cos].sort((a, b) => a.c - b.c)[0]
      if (!next) return true
      if (!act(next.m)) return false
    }
  }
  // Next goal: the first uncleared open scene, else more stars, else whatever pays best.
  const choose = () => {
    for (const mode of MODES) for (const s of SCENES) if ((p.stars[s.id]?.[MODES.indexOf(mode)] ?? -1) < 1 && !lockOf(p, s.n, mode)) return [s.n, mode]
    let best = null
    for (const mode of MODES) for (const s of SCENES) {
      const st = p.stars[s.id]?.[MODES.indexOf(mode)] ?? -1
      if (st >= 1 && st < 3 && !lockOf(p, s.n, mode)) best ??= [s.n, mode]
    }
    const allClear = SCENES.every((s) => MODES.every((_, m) => (p.stars[s.id]?.[m] ?? -1) >= 1))
    if (best && !allClear && tries % 2 === 0) return best
    let top = [1, 'normal']
    let pay = 0
    for (const mode of MODES) for (const s of SCENES) if (!lockOf(p, s.n, mode)) {
      const r = sampleRound(s.n, mode, p.up, skill, 0)
      const per = r.coins / (r.time + OVERHEAD)
      if (per > pay) (pay = per), (top = [s.n, mode])
    }
    return top
  }
  const cleared = () => SCENES.reduce((a, s) => a + MODES.filter((_, m) => (p.stars[s.id]?.[m] ?? -1) >= 1).length, 0)
  for (;;) {
    claim()
    const maxed = spend()
    const [n, mode] = choose()
    tries++
    const r = sampleRound(n, mode, p.up, skill, tries)
    const secs = Math.min(r.time, 90) + OVERHEAD
    const got = applyResult(p, { ...r, scene: SCENES[n - 1].id, mode, coins: Math.round(r.coins) }, { now })
    src.rounds += got.coins
    const before = p.coins
    for (const [id, by] of [['gas', r.stats.gas], ['loud', r.stats.loud], ['sneaky', r.stats.sneaky ?? 0], ['perfect', r.stats.perfect], ['close', r.stats.close], ['combo', r.stats.combo >= 4 ? 1 : 0], ['wins', r.win ? 1 : 0], ['star3', r.stars === 3 ? 1 : 0], ['items', 1], ['blame', tries % 4 ? 0 : 1]]) questStep(p, id, by)
    src.quests += p.coins - before
    // Consumables: about one spray per round once affordable.
    const spray = itemPrice('spray', chapterNow(p))
    if (p.inv.spray < 2 && p.coins > spray * 10) act({ do: 'item', id: 'spray' })
    else if (p.inv.spray > 0) p.inv.spray--
    tickProfile(p, secs)
    now += secs * 1000
    played += secs * 1000
    today += secs * 1000
    rounds++
    p.lastSeen = now
    const c = chapterNow(p)
    const days = (now - start) / (24 * HOUR)
    if (c > chapter) {
      chapter = c
      log.push({ what: `chapter ${c} opens`, hours: played / HOUR, days, stars: totalStars(p) })
    }
    const clearedN = cleared()
    for (const [m, what] of [[0, 'all Normal scenes'], [1, 'all Hard scenes'], [2, 'all Nightmare scenes']]) if (SCENES.every((s) => (p.stars[s.id]?.[m] ?? -1) >= 1) && !log.some((l) => l.what === what)) log.push({ what, hours: played / HOUR, days, stars: totalStars(p) })
    if (clearedN === 90 && maxed && !log.some((l) => l.what === 'EVERYTHING')) {
      log.push({ what: 'EVERYTHING', hours: played / HOUR, days, stars: totalStars(p) })
      break
    }
    if (played / HOUR > maxHours) break
    if (hoursPerDay < 24 && today >= hoursPerDay * HOUR) {
      today = 0
      now += (24 - hoursPerDay) * HOUR
      onJoin(p, now)
    }
  }
  const total = Object.values(src).reduce((a, b) => a + b, 0)
  return { log, rounds, played: played / HOUR, days: (now - start) / (24 * HOUR), share: Object.fromEntries(Object.entries(src).map(([k, v]) => [k, `${Math.round((v / total) * 100)}%`])), up: p.up, cleared: cleared(), rate: Math.round(p.rate) }
}

if (process.argv[1]?.endsWith('sim-economy.mjs')) {
  const f = (x) => x.toFixed(1).padStart(6)
  let ok = true
  for (const [name, hoursPerDay] of [['nonstop', 24], ['normal', 2]]) {
    const r = simulate({ hoursPerDay })
    console.log(`\n${name === 'nonstop' ? 'NON-STOP PLAYER' : 'NORMAL PLAYER (2 h a day)'}\n${'milestone'.padEnd(24)}hours   days  stars`)
    for (const l of r.log) console.log(`${l.what.padEnd(22)}${f(l.hours)} ${f(l.days)}  ${l.stars}`)
    const got = name === 'nonstop' ? r.played : r.days
    const off = Math.round((got / TARGET[name] - 1) * 100)
    if (Math.abs(off) > 15 || r.cleared < 90) ok = false
    console.log(`=> ${got.toFixed(1)} ${name === 'nonstop' ? 'hours' : 'days'} (target ${TARGET[name]}, ${off >= 0 ? '+' : ''}${off}%), ${r.rounds} rounds, income: ${JSON.stringify(r.share)}`)
    if (r.cleared < 90) console.log(`   NOT FINISHED: ${r.cleared}/90 cleared, upgrades ${JSON.stringify(r.up)}`)
  }
  console.log(ok ? '\nPacing is on target (within 15%).' : '\nPACING IS OFF TARGET')
  process.exitCode = ok ? 0 : 1
}
export { DAILY }
