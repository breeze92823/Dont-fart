// All sound effects and music are synthesised here as plain sample arrays (no Web Audio, no DOM), so
// it runs in a worker and never stalls a frame. Nothing is downloaded except two short fart samples.
import { makeRng } from '../shared/rng.js'

export const SR = 24000
const TAU = Math.PI * 2
const buf = (s) => new Float32Array(Math.max(1, Math.floor(s * SR)))
let rng = makeRng(1)
const R = (a, b) => a + (b - a) * rng()

// --- Building blocks ---------------------------------------------------------------------------------
const fill = (s, f) => {
  const b = buf(s)
  for (let i = 0; i < b.length; i++) b[i] = f(i / SR, i)
  return b
}
const add = (b, x, at = 0, g = 1) => {
  const o = Math.floor(at * SR)
  for (let i = Math.max(0, -o); i < x.length && i + o < b.length; i++) b[i + o] += x[i] * g
  return b
}
const env = (t, a, d) => (t < 0 ? 0 : t < a ? t / a : Math.exp(-(t - a) / d))
const hump = (t, len) => (t < 0 || t > len ? 0 : Math.sin((t / len) * Math.PI))
const saw = (p) => 2 * (p - Math.floor(p + 0.5))
const sq = (p) => (p % 1 < 0.5 ? 1 : -1)
const noise = (s) => fill(s, () => rng() * 2 - 1)
const lp = (b, f) => {
  let y = 0
  const moving = typeof f === 'function'
  let k = 1 - Math.exp((-TAU * (moving ? f(0) : f)) / SR)
  for (let i = 0; i < b.length; i++) {
    if (moving && i % 16 === 0) k = 1 - Math.exp((-TAU * f(i / SR)) / SR)
    b[i] = y += (b[i] - y) * k
  }
  return b
}
const hp = (b, f) => {
  const l = lp(b.slice(), f)
  for (let i = 0; i < b.length; i++) b[i] -= l[i]
  return b
}
// Resonant band-pass (state variable); f may be a function of time.
const bp = (b, f, q = 4) => {
  let lo = 0
  let ba = 0
  const o = new Float32Array(b.length)
  const moving = typeof f === 'function'
  const coef = (fr) => 2 * Math.sin((Math.PI * Math.min(5200, fr)) / SR)
  let k = coef(moving ? f(0) : f)
  for (let i = 0; i < b.length; i++) {
    if (moving && i % 16 === 0) k = coef(f(i / SR))
    const hi = b[i] - lo - ba / q
    ba += k * hi
    lo += k * ba
    o[i] = ba
  }
  return o
}
const mul = (b, f) => {
  for (let i = 0; i < b.length; i++) b[i] *= typeof f === 'function' ? f(i / SR) : f
  return b
}
const tone = (s, f, shape = Math.sin, g = 1) => {
  let p = 0
  const b = buf(s)
  const moveF = typeof f === 'function'
  const moveG = typeof g === 'function'
  const sine = shape === Math.sin
  let step = moveF ? 0 : f / SR
  for (let i = 0; i < b.length; i++) {
    const t = i / SR
    if (moveF) step = f(t) / SR
    p += step
    b[i] = (sine ? Math.sin(p * TAU) : shape(p)) * (moveG ? g(t) : g)
  }
  return b
}
const sum = (...l) => {
  const b = new Float32Array(Math.max(...l.map((x) => x.length)))
  for (const x of l) for (let i = 0; i < x.length; i++) b[i] += x[i]
  return b
}
const norm = (b, peak = 0.9) => {
  let m = 1e-6
  for (let i = 0; i < b.length; i++) if (b[i] > m) m = b[i]
  else if (-b[i] > m) m = -b[i]
  const g = 1.25 / m
  for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * g) * peak
  return b
}
const reverb = (b, wet = 0.3, time = 1.2) => {
  const o = new Float32Array(b.length + Math.floor(time * SR))
  o.set(b)
  for (const [d, g] of [[0.0297, 0.78], [0.0371, 0.76], [0.0411, 0.74], [0.0437, 0.72]]) {
    const n = Math.floor(d * SR)
    const c = new Float32Array(o.length)
    const fb = Math.min(0.92, g * Math.min(1.15, 0.8 + time * 0.16))
    let l = 0
    for (let i = 0; i < c.length; i++) {
      l += ((i >= n ? c[i - n] : 0) - l) * 0.55
      c[i] = (i < b.length ? b[i] : 0) + l * fb
    }
    for (let i = 0; i < o.length; i++) o[i] += c[i] * wet * 0.25
  }
  return o
}
// Makes the end run into the start.
const loop = (b, x = 0.15) => {
  const n = Math.floor(x * SR)
  const o = b.slice(0, b.length - n)
  for (let i = 0; i < n; i++) {
    const k = i / n
    o[i] = b[i] * Math.sqrt(k) + b[b.length - n + i] * Math.sqrt(1 - k)
  }
  return o
}
const many = (s, count, make) => {
  const b = buf(s)
  for (let i = 0; i < count; i++) {
    const [x, at, g] = make(i)
    add(b, x, at, g)
  }
  return b
}
const bell = (f, s = 2, bright = 1) => sum(...[[1, 1], [2.01, 0.6], [2.76, 0.42], [4.07, 0.25], [5.43, 0.16 * bright], [6.8, 0.1 * bright]].map(([m, g]) => tone(s, f * m, Math.sin, (t) => g * Math.exp((-t * (1.4 + m * 0.7)) / (s * 0.55)))))
const formant = (src, list) => sum(...list.map(([f, q, g]) => mul(bp(src, f, q), g)))
const voice = (s, f, vowel, g = 1) => {
  const V = { a: [[800, 7, 1], [1200, 9, 0.6], [2600, 10, 0.25]], o: [[450, 8, 1], [800, 9, 0.5], [2500, 10, 0.12]], e: [[500, 8, 1], [1900, 10, 0.5], [2600, 10, 0.3]], i: [[300, 8, 1], [2300, 11, 0.5], [3000, 11, 0.3]], u: [[320, 8, 1], [700, 9, 0.35]] }
  return mul(formant(tone(s, f, saw), V[vowel]), g)
}
const thump = (f = 90, s = 0.4, d = 0.1) => tone(s, (t) => f * (1 + 2 * Math.exp(-t * 40)), Math.sin, (t) => env(t, 0.002, d))
const click = (f = 2500, d = 0.012) => mul(bp(noise(0.08), f, 3), (t) => env(t, 0.0005, d) * 3)
const crackle = (s, n, f0, f1, d = 0.01) => many(s, n, () => [click(R(f0, f1), d), R(0, s - 0.08), R(0.2, 1)])

// --- Farts --------------------------------------------------------------------------------------------------
// Lips flapping: a pulse train whose rate wobbles, pushed through a body resonance, plus wet noise.
export function fart(seed, { loud = true, pitch = 1, wet = 0.35, buzz = 0.5, steps = 0, vibrato = 0, len } = {}) {
  rng = makeRng(seed * 131 + 7)
  const s = len ?? (loud ? R(1.6, 2.2) : R(0.22, 0.42))
  const base = (loud ? R(62, 98) : R(150, 260)) * pitch
  const w1 = R(2, 5)
  const w2 = R(7, 15)
  const drift = loud ? R(-0.35, 0.25) : R(0.1, 0.6)
  const seg = Array.from({ length: 24 }, () => R(-1, 1))
  let p = 0
  let gate = 1
  const src = fill(s, (t) => {
    const j = seg[Math.floor((t / s) * 23.9)]
    let f = base * (1 + drift * (t / s) + 0.13 * Math.sin(t * TAU * w1 * 0.5) + 0.07 * Math.sin(t * TAU * w2) + j * (loud ? 0.12 : 0.06) + vibrato * 0.12 * Math.sin(t * TAU * 5.5))
    if (steps) f = base * 2 ** (Math.round(Math.log2(f / base) * steps * 2) / (steps * 2))
    p += f / SR
    const x = p % 1
    if (p % 1 < f / SR) gate = 1 - (loud ? 0.45 : 0.2) * rng() // every flap differs a little
    const flap = Math.exp(-x * (5 + 6 * (1 - buzz * 0.6))) - 0.22
    return (flap + (rng() * 2 - 1) * wet * 0.5 * Math.exp(-x * 4)) * gate
  })
  const f1 = (loud ? 260 : 520) * pitch ** 0.5
  const body = sum(mul(bp(src, (t) => f1 * (1 + 0.25 * Math.sin(t * 7)), 2.2), 1), mul(bp(src, f1 * 2.9, 3), 0.5 + buzz * 0.35), mul(lp(src.slice(), 900), 0.55))
  const bub = wet > 0.6 ? crackle(s, Math.floor(s * 26), 300, 900, 0.02) : null
  if (bub) add(body, bub, 0, 1.2)
  mul(body, (t) => Math.min(1, t / 0.012) * (loud ? 1 : Math.max(0, 1 - (t / s) ** 2.2)) * (0.8 + 0.2 * Math.sin(t * TAU * w1)))
  return norm(loud ? loop(body, 0.12) : body, loud ? 0.95 : 0.7)
}

// --- Effects: id -> () => samples. Those in LOOPS repeat while their event lasts. -----------------------------
export const LOOPS = new Set(['chalk', 'rustle', 'violin', 'speaker', 'rattle', 'popcorn', 'organ', 'applause', 'sob', 'printer', 'jackhammer', 'drumroll', 'projector', 'dentaldrill', 'suction', 'rumble', 'baby', 'snore', 'om', 'kids', 'alarm', 'uproar', 'hairdryer', 'clippers', 'mumble', 'sweep', 'engine', 'glitch', 'fan', 'marker', 'crescendo', 'highnote', 'pencil', 'chimes', 'breath', 'jingle', 'helicopter', 'kettle', 'fanfare', 'bark', 'thruster', 'static', 'munch', 'steps', 'flap', 'jet', 'scanner', 'band', 'anthem', 'chase', 'explosion', 'cough', 'bell', 'thunder', 'crash', 'gong', 'gavel', 'horn', 'slam', 'crowdgasp', 'sonar', 'drip', 'shutter', 'neigh', 'trolley', 'click', 'creak', 'cork', 'cannon', 'flashbang', 'thud', 'pour', 'slurp'])

const clapHit = () => mul(bp(noise(0.05), R(900, 2100), 1.6), (t) => env(t, 0.001, R(0.006, 0.014)))
const crowd = (s, n, lo, hi, v = 'a') => many(s, n, () => {
  const f = R(lo, hi)
  const l = R(0.35, 0.9)
  return [voice(l, (t) => f * (1 + 0.1 * Math.sin(t * R(4, 5))), v, (t) => hump(t, l)), R(0, s - l), R(0.3, 1)]
})
const horn = (f, s) => mul(lp(sum(tone(s, f, saw), tone(s, f * 1.005, saw), tone(s, f * 1.26, saw)), 1900), (t) => Math.min(1, t / 0.03) * Math.min(1, (s - t) / 0.06))
const brass = (f, s, g = 1) => mul(lp(sum(tone(s, f, saw), tone(s, f * 1.004, saw)), (t) => 500 + 2600 * env(t, 0.05, 0.5)), (t) => g * Math.min(1, t / 0.025) * Math.min(1, Math.max(0, s - t) / 0.05))
const midi = (n) => 440 * 2 ** ((n - 69) / 12)
const tune = (s, notes, inst) => {
  const b = buf(s)
  for (const [at, n, d, g = 1] of notes) add(b, inst(midi(n), d), at, g)
  return b
}
const organ = (f, s) => mul(sum(...[[1, 1], [2, 0.6], [3, 0.35], [4, 0.3], [6, 0.12], [0.5, 0.5]].map(([m, g]) => tone(s, f * m, Math.sin, g))), (t) => Math.min(1, t / 0.03) * Math.min(1, Math.max(0, s - t) / 0.08))
const fiddle = (f, s) => mul(bp(tone(s, (t) => f * (1 + 0.012 * Math.sin(t * 36) * Math.min(1, t * 4)), saw), 1500, 0.7), (t) => Math.min(1, t / 0.06) * Math.min(1, Math.max(0, s - t) / 0.07))

export const SFX = {
  // Interface and coins.
  tick: () => sum(tone(0.07, 1400, Math.sin, (t) => env(t, 0.001, 0.016)), click(3000, 0.004)),
  press: () => tone(0.12, (t) => 520 + 900 * t * 6, Math.sin, (t) => env(t, 0.002, 0.03)),
  open: () => sum(tone(0.24, (t) => 340 + 1500 * t, Math.sin, (t) => env(t, 0.01, 0.06)), mul(hp(noise(0.2), 2500), (t) => 0.12 * hump(t, 0.2))),
  close: () => tone(0.2, (t) => 700 - 1700 * t, Math.sin, (t) => env(t, 0.005, 0.05)),
  deny: () => sum(tone(0.3, 180, sq, (t) => 0.5 * (hump(t, 0.1) + hump(t - 0.14, 0.12))), tone(0.3, 135, sq, (t) => 0.4 * (hump(t, 0.1) + hump(t - 0.14, 0.12)))),
  coin: () => sum(tone(0.4, (t) => (t < 0.06 ? 1046 : 1568), Math.sin, (t) => env(t, 0.001, 0.09)), tone(0.4, (t) => (t < 0.06 ? 2093 : 3136), Math.sin, (t) => 0.3 * env(t, 0.001, 0.05))),
  coins: () => many(0.9, 9, (i) => [tone(0.2, 1300 + i * 130 + R(-40, 40), Math.sin, (t) => env(t, 0.001, 0.045)), i * 0.065, 0.7]),
  buy: () => sum(add(buf(0.9), bell(1318, 0.6), 0.09), click(1800, 0.02), add(buf(0.9), bell(1760, 0.7), 0.19), crackle(0.25, 14, 2500, 4500)),
  levelup: () => reverb(tune(0.9, [[0, 72, 0.18], [0.09, 76, 0.18], [0.18, 79, 0.18], [0.27, 84, 0.5]], (f, d) => brass(f, d, 0.8)), 0.4, 0.5),
  star: () => reverb(sum(bell(1568, 0.8), tone(0.5, (t) => 700 + 2600 * t, Math.sin, (t) => 0.4 * env(t, 0.01, 0.12))), 0.4, 0.4),
  perfect: () => reverb(tune(0.8, [[0, 79, 0.3], [0.06, 83, 0.3], [0.12, 86, 0.3], [0.18, 91, 0.5]], (f, d) => bell(f, d + 0.2)), 0.4, 0.4),
  close_call: () => sum(mul(bp(noise(0.5), (t) => 3000 - 4000 * t, 2), (t) => 1.6 * hump(t, 0.35)), tone(0.5, (t) => 900 - 900 * t, Math.sin, (t) => 0.4 * hump(t, 0.4))),
  combo: () => sum(tone(0.25, 880, sq, (t) => 0.4 * env(t, 0.002, 0.05)), tone(0.25, 1320, Math.sin, (t) => env(t, 0.002, 0.07))),
  count: () => sum(tone(0.25, 660, Math.sin, (t) => env(t, 0.002, 0.07)), tone(0.25, 1320, Math.sin, (t) => 0.4 * env(t, 0.002, 0.04))),
  go: () => reverb(sum(brass(523, 0.45), brass(659, 0.45), brass(784, 0.45)), 0.3, 0.3),
  win: () => reverb(tune(1.9, [[0, 67, 0.16], [0.15, 72, 0.16], [0.3, 76, 0.16], [0.45, 79, 0.3], [0.75, 76, 0.14], [0.9, 79, 0.9], [0.9, 72, 0.9, 0.7], [0.9, 84, 0.9, 0.7]], brass), 0.35, 0.8),
  lose: () => reverb(tune(2, [[0, 67, 0.28], [0.3, 66, 0.28], [0.6, 65, 0.28], [0.9, 64, 1]], (f, d) => mul(brass(f / 2, d), (t) => 1 + 0.35 * Math.sin(t * 34) * Math.min(1, t * 2))), 0.3, 0.6),
  caught: () => reverb(sum(thump(60, 1.2, 0.35), brass(196, 0.9), brass(207, 0.9), brass(277, 0.9), mul(bp(noise(0.8), 500, 1), (t) => env(t, 0.005, 0.2))), 0.4, 0.9),
  spotted: () => reverb(sum(tone(0.5, 740, saw, (t) => 0.4 * env(t, 0.003, 0.13)), tone(0.5, 1046, saw, (t) => 0.4 * env(t, 0.003, 0.13)), tone(0.5, 1396, saw, (t) => 0.3 * env(t, 0.003, 0.1))), 0.4, 0.3),
  alert: () => tone(0.35, (t) => 560 + 900 * t, sq, (t) => 0.4 * hump(t, 0.16)),
  tell: () => sum(tone(0.3, (t) => 620 + 1100 * t, Math.sin, (t) => 0.8 * hump(t, 0.22)), tone(0.3, (t) => 1240 + 2200 * t, Math.sin, (t) => 0.2 * hump(t, 0.22))),
  turnback: () => sum(mul(bp(noise(0.4), (t) => 500 + 2400 * t, 2), (t) => hump(t, 0.35)), tone(0.4, (t) => 300 + 500 * t, Math.sin, (t) => 0.4 * hump(t, 0.35))),
  heart: () => sum(thump(52, 0.6, 0.07), add(buf(0.6), thump(46, 0.4, 0.09), 0.17, 0.8), many(0.6, 2, (i) => [thump(430, 0.14, 0.035), i * 0.17, 0.55 - i * 0.12])), // plus a knock that phones can play
  rumbletum: () => mul(lp(tone(0.9, (t) => 70 + 40 * Math.sin(t * 17) + 20 * Math.sin(t * 41), saw), 420), (t) => hump(t, 0.9) * (0.6 + 0.4 * Math.sin(t * 50))),
  spray: () => mul(hp(noise(0.8), 3000), (t) => Math.min(1, t / 0.02) * Math.exp(-Math.max(0, t - 0.4) * 9)),
  chew: () => many(0.8, 5, (i) => [mul(bp(noise(0.09), R(500, 900), 2), (t) => env(t, 0.006, 0.02)), i * 0.15, 1]),
  throw: () => mul(bp(noise(0.35), (t) => 600 + 2200 * t, 2.5), (t) => hump(t, 0.3)),
  squeak: () => tone(0.45, (t) => 900 + 500 * Math.sin(t * 26) + 500 * t, saw, (t) => 0.5 * hump(t, 0.42)),
  party: () => sum(crackle(0.7, 36, 900, 4000, 0.012), brass(700, 0.3, 0.4), thump(140, 0.3, 0.05)),
  nuke: () => reverb(sum(mul(lp(noise(3), (t) => 2400 * Math.exp(-t * 1.6) + 90), (t) => 2.4 * env(t, 0.01, 0.9)), thump(44, 2.6, 0.9), fart(77, { len: 2.4, pitch: 0.55 })), 0.4, 1.4),
  gulp: () => tone(0.25, (t) => 220 + 260 * Math.sin(t * 13), Math.sin, (t) => hump(t, 0.2)),
  pop: () => sum(tone(0.12, (t) => 300 + 1600 * Math.exp(-t * 60), Math.sin, (t) => env(t, 0.001, 0.025))),
  whooshbig: () => mul(bp(noise(0.7), (t) => 300 + 1800 * hump(t, 0.7), 1.2), (t) => hump(t, 0.7)),
  confetti: () => sum(thump(160, 0.3, 0.05), crackle(0.8, 30, 1500, 4500, 0.01)),
  gasp: () => mul(sum(...[1, 1.2, 1.45].map((m) => voice(0.5, (t) => 300 * m + 200 * t, 'a', 0.5)), mul(bp(noise(0.5), 1800, 1.5), 1.5)), (t) => Math.min(1, t / 0.2) * (t < 0.3 ? 1 : Math.exp(-(t - 0.3) * 20))),
  sniffs: () => many(0.9, 3, (i) => [mul(bp(noise(0.16), 2400, 1.4), (t) => hump(t, 0.15)), i * 0.24, 1]),
  bodyfall: () => sum(thump(80, 0.5, 0.1), mul(lp(noise(0.4), 700), (t) => env(t, 0.002, 0.06))),
  // Distractions, quiet ones first.
  chalk: () => many(1.6, 7, (i) => [mul(bp(noise(0.22), R(2400, 3800), 2.5), (t) => hump(t, R(0.12, 0.2)) * (0.6 + 0.4 * Math.sin(t * 300))), i * 0.22 + R(0, 0.04), R(0.5, 1)]),
  marker: () => many(1.5, 5, (i) => [tone(0.22, (t) => 1900 + 300 * Math.sin(t * 40) + i * 60, Math.sin, (t) => 0.4 * hump(t, 0.2)), i * 0.28, 1]),
  rustle: () => many(1.4, 16, () => [mul(hp(noise(0.12), 1800), (t) => hump(t, 0.1)), R(0, 1.25), R(0.2, 1)]),
  phone: () => many(0.9, 2, (i) => [tone(0.2, 1320 + i * 330, Math.sin, (t) => env(t, 0.004, 0.06)), i * 0.12, 1]),
  ding: () => bell(1046, 1.2),
  popcorn: () => many(1.4, 13, () => [mul(bp(noise(0.05), R(700, 2200), 2), (t) => env(t, 0.001, 0.01)), R(0, 1.3), R(0.3, 1)]),
  coin_drop: () => many(1, 6, (i) => [bell(2100 + i * 60, 0.3), i * 0.13 * (1 - i * 0.05), 1 - i * 0.13]),
  aww: () => crowd(1.3, 7, 220, 420, 'o'),
  stamp: () => sum(thump(120, 0.4, 0.04), click(900, 0.02), add(buf(0.4), click(2000, 0.008), 0.16)),
  creak: () => mul(bp(tone(1.1, (t) => 60 + 50 * Math.sin(t * 5) + 30 * t, saw), (t) => 700 + 500 * Math.sin(t * 3), 5), (t) => hump(t, 1.1)),
  blip: () => tone(0.3, 990, Math.sin, (t) => hump(t, 0.12) + hump(t - 0.16, 0.1)),
  snap: () => sum(click(1500, 0.02), thump(200, 0.2, 0.02)),
  trolley: () => sum(many(1.4, 10, () => [bell(R(1800, 3400), 0.2), R(0, 1.2), 0.18]), mul(lp(noise(1.4), 300), 0.5)),
  snore: () => sum(mul(bp(tone(2.6, (t) => 62 + 10 * Math.sin(t * 40), saw), 420, 3), (t) => hump(t, 1.2)), mul(bp(noise(2.6), 1200, 2), (t) => 0.35 * hump(t - 1.35, 1))),
  whoosh: () => mul(bp(noise(0.6), (t) => 400 + 1600 * hump(t, 0.6), 1.6), (t) => hump(t, 0.6)),
  shutter: () => many(1.2, 5, (i) => [sum(click(2600, 0.008), add(buf(0.12), click(1700, 0.01), 0.05)), i * 0.23 + R(0, 0.06), R(0.6, 1)]),
  boing: () => tone(0.8, (t) => 210 + 130 * Math.sin(t * 46) * Math.exp(-t * 4), saw, (t) => 0.6 * env(t, 0.004, 0.2)),
  mumble: () => many(1.8, 9, (i) => [voice(0.16, R(130, 230), 'aeou'[Math.floor(R(0, 4))], (t) => hump(t, 0.15)), i * 0.19 + R(0, 0.04), R(0.6, 1)]),
  sweep: () => many(1.4, 2, (i) => [mul(hp(noise(0.5), 1600), (t) => hump(t, 0.45)), i * 0.7, 1]),
  click: () => many(1.2, 4, (i) => [click(R(1500, 3000), 0.01), i * 0.3, 1]),
  pour: () => mul(bp(noise(1.2), (t) => 700 + 700 * t, 5), (t) => hump(t, 1.2) * (0.6 + 0.4 * Math.sin(t * 60))),
  pencil: () => many(1.3, 9, (i) => [mul(bp(noise(0.12), R(3000, 4600), 2), (t) => hump(t, 0.1)), i * 0.14, R(0.4, 1)]),
  breath: () => mul(bp(noise(3), (t) => 500 + 400 * Math.sin((t * TAU) / 3), 1), (t) => Math.abs(Math.sin((t * Math.PI) / 1.5)) * 0.8),
  match: () => sum(mul(hp(noise(0.7), 2000), (t) => env(t, 0.03, 0.15)), crackle(0.7, 12, 1500, 4000)),
  puff: () => many(0.8, 4, (i) => [mul(lp(noise(0.12), 1600), (t) => hump(t, 0.1)), i * 0.18, 1]),
  slurp: () => mul(bp(noise(0.8), (t) => 900 + 1600 * t, 6), (t) => hump(t, 0.7) * (0.5 + 0.5 * Math.sin(t * 90))),
  drip: () => many(1.4, 4, (i) => [tone(0.15, (t) => 700 + 2600 * t, Math.sin, (t) => env(t, 0.002, 0.03)), i * 0.34 + R(0, 0.1), 1]),
  munch: () => many(1.3, 6, (i) => [crackle(0.14, 8, 700, 2600, 0.008), i * 0.21, 1]),
  steps: () => many(1.4, 3, (i) => [sum(thump(110, 0.2, 0.03), click(700, 0.015)), i * 0.46, 1]),
  flap: () => many(1.1, 9, (i) => [mul(lp(noise(0.1), 900), (t) => hump(t, 0.09)), i * 0.12, 1]),
  projector: () => sum(many(1.2, 24, (i) => [click(1600, 0.006), i * 0.05, 0.5]), mul(lp(noise(1.2), 500), 0.3)),
  // Loud ones.
  cough: () => many(1.9, 6, (i) => [mul(sum(voice(0.3, R(120, 210), 'a', 1.2), mul(bp(noise(0.3), 1100, 1), 1.6)), (t) => env(t, 0.01, 0.055)), [0, 0.24, 0.5, 0.95, 1.18, 1.45][i], R(0.7, 1)]),
  bell: () => many(1.4, 28, (i) => [bell(1900, 0.35), i * 0.05, 0.4]),
  violin: () => tune(3.2, [[0, 76, 0.4], [0.4, 79, 0.4], [0.8, 83, 0.8], [1.6, 81, 0.4], [2, 79, 0.4], [2.4, 78, 0.75], [0, 64, 1.6, 0.4], [1.6, 62, 1.6, 0.4]], fiddle),
  cork: () => sum(tone(0.12, (t) => 260 + 900 * Math.exp(-t * 70), Math.sin, (t) => 2.5 * env(t, 0.001, 0.03)), add(buf(2), crowd(1.7, 10, 200, 460, 'e'), 0.2, 0.6), add(buf(2), many(1.4, 5, () => [bell(R(2200, 3300), 0.5), R(0, 1), 0.3]), 0.4)),
  speaker: () => bp(many(2, 10, (i) => [voice(0.17, (t) => R(300, 420) + 200 * Math.sin(t * 20), 'aeoi'[i % 4], (t) => 1.4 * hump(t, 0.16)), i * 0.19, 1]), 1400, 0.8),
  rattle: () => sum(many(1.4, 26, () => [bell(R(300, 900), 0.2, 2), R(0, 1.2), R(0.2, 0.8)]), mul(lp(noise(1.4), 180), 2.5)),
  explosion: () => sum(many(2.4, 3, (i) => [mul(lp(noise(1.6), (t) => 1700 * Math.exp(-t * 3) + 80), (t) => env(t, 0.004, 0.4)), i * 0.75, 2.4]), many(2.4, 3, (i) => [thump(46, 1, 0.3), i * 0.75, 1]), crackle(2.4, 40, 400, 2400, 0.02)),
  chase: () => sum(mul(bp(tone(2, (t) => 760 + 180 * Math.sin(t * 5) + 60 * Math.sin(t * 31), saw), 1500, 2), (t) => 0.5 + 0.5 * Math.sin(t * 3.1)), mul(lp(tone(2, (t) => 90 + 50 * Math.sin(t * 3), saw), 700), 1)),
  organ: () => reverb(tune(3.2, [[0, 60, 0.8], [0, 64, 0.8], [0, 67, 0.8], [0, 48, 0.8], [0.8, 65, 0.8], [0.8, 69, 0.8], [0.8, 53, 0.8], [1.6, 67, 0.8], [1.6, 71, 0.8], [1.6, 74, 0.8], [1.6, 55, 0.8], [2.4, 72, 0.8], [2.4, 76, 0.8], [2.4, 48, 0.8]], organ), 0.4, 0.4).slice(0, Math.floor(3.2 * SR)),
  applause: () => sum(many(1.8, 520, () => [clapHit(), R(0, 1.74), R(0.2, 1)]), mul(crowd(1.8, 4, 350, 700, 'u'), 0.35)),
  sob: () => many(2, 5, (i) => [voice(0.32, (t) => 420 - 260 * t + 30 * Math.sin(t * 60), 'a', (t) => 1.3 * hump(t, 0.3)), i * 0.39, 1]),
  printer: () => sum(many(1.4, 7, (i) => [mul(bp(tone(0.14, 220 + (i % 3) * 70, saw), 1300, 2), (t) => hump(t, 0.13)), i * 0.2, 1]), crackle(1.4, 30, 900, 3000), mul(bp(noise(1.4), 700, 1), 0.4)),
  jackhammer: () => many(1.2, 22, (i) => [sum(thump(85, 0.08, 0.02), click(1100, 0.014)), i * 0.054, R(0.8, 1)]),
  drumroll: () => many(1.2, 48, (i) => [sum(mul(hp(noise(0.06), 1200), (t) => env(t, 0.001, 0.016)), thump(190, 0.06, 0.014)), i * 0.025, R(0.7, 1)]),
  thunder: () => reverb(sum(mul(lp(noise(2.4), (t) => 900 * Math.exp(-t * 2) + 70), (t) => 2.5 * env(t, 0.01, 0.8) * (0.7 + 0.3 * Math.sin(t * 23))), crackle(0.5, 40, 800, 3500)), 0.3, 0.8),
  crash: () => many(1.4, 16, (i) => [sum(thump(R(80, 180), 0.2, 0.04), click(R(500, 1600), 0.03)), i < 10 ? i * 0.05 : R(0.5, 1.2), R(0.4, 1)]),
  dentaldrill: () => sum(tone(1.4, (t) => 2350 + 160 * Math.sin(t * 4.5), saw, 0.5), tone(1.4, (t) => 4700 + 320 * Math.sin(t * 4.5), Math.sin, 0.3), mul(hp(noise(1.4), 3000), 0.25)),
  suction: () => sum(mul(bp(noise(1.4), (t) => 900 + 200 * Math.sin(t * 6), 1.4), 1.2), crackle(1.4, 34, 300, 900, 0.02)),
  rumble: () => sum(mul(lp(noise(1.8), 130), (t) => 4 * (0.7 + 0.3 * Math.sin(t * 9))), many(1.8, 16, () => [bell(R(400, 1500), 0.15), R(0, 1.6), 0.25])),
  baby: () => many(2.2, 3, (i) => [voice(0.62, (t) => 480 + 120 * hump(t, 0.6) + 18 * Math.sin(t * 50), 'a', (t) => 1.4 * hump(t, 0.6)), i * 0.72, 1]),
  gong: () => sum(...[1, 1.48, 1.93, 2.55, 3.1].map((m, i) => tone(3, (t) => 98 * m * (1 + 0.004 * Math.sin(t * 5 + i)), Math.sin, (t) => (1 / (i + 1)) * env(t, 0.03, 1.3)))),
  om: () => sum(...[98, 99.3, 147, 196, 246].map((f) => voice(2.6, (t) => f * (1 + 0.006 * Math.sin(t * 5)), 'o', 0.7))),
  kids: () => crowd(1.6, 16, 340, 720, 'i'),
  alarm: () => tone(1.2, (t) => (t % 0.6 < 0.3 ? 880 : 660), sq, 0.6),
  gavel: () => many(1.6, 3, (i) => [reverb(sum(thump(170, 0.2, 0.03), click(1100, 0.018)), 0.5, 0.4), i * 0.34, 1]),
  uproar: () => sum(crowd(1.9, 16, 110, 300, 'a'), crowd(1.9, 8, 180, 380, 'o')),
  hairdryer: () => sum(mul(bp(noise(1.2), 1500, 0.8), 1.3), tone(1.2, 320, saw, 0.2), mul(lp(noise(1.2), 500), 0.6)),
  clippers: () => sum(tone(1.2, 118, sq, 0.4), mul(bp(tone(1.2, 118, saw), 2400, 3), 1)),
  engine: () => mul(lp(tone(1.4, (t) => 46 + 6 * Math.sin((t * TAU) / 1.4), saw), 520), (t) => 1 + 0.3 * Math.sin(t * 90)),
  horn: () => add(add(buf(1.6), horn(330, 0.5)), horn(330, 0.8), 0.62),
  thud: () => sum(thump(65, 0.8, 0.12), many(0.8, 6, () => [bell(R(500, 1400), 0.15), R(0, 0.4), 0.3])),
  glitch: () => many(1.4, 12, (i) => [bp(voice(0.1, R(150, 420), 'aeo'[i % 3], (t) => (sq(t * R(20, 60)) + 1) * 0.8), 1300, 1), i * 0.115, 1]),
  fan: () => sum(mul(bp(noise(1.2), 500, 0.7), (t) => 1 + 0.25 * Math.sin(t * TAU * 20)), tone(1.2, 120, saw, 0.2)),
  crescendo: () => reverb(tune(2.8, [[0, 48, 2.8], [0, 60, 2.8], [0, 64, 0.7], [0.7, 65, 0.7], [1.4, 67, 0.7], [2.1, 72, 0.7], [0, 76, 0.7, 0.6], [0.7, 77, 0.7, 0.6], [1.4, 79, 0.7, 0.6], [2.1, 84, 0.7, 0.6]], (f, d) => sum(brass(f, d, 0.7), mul(fiddle(f, d), 0.7))), 0.3, 0.3).slice(0, Math.floor(2.8 * SR)),
  highnote: () => voice(2, (t) => 880 * (1 + 0.03 * Math.sin(t * 38)), 'a', (t) => Math.min(1, t / 0.2)),
  slam: () => reverb(sum(thump(75, 0.7, 0.12), mul(lp(noise(0.5), 1500), (t) => env(t, 0.002, 0.05)), add(buf(1.4), mul(crowd(1, 8, 180, 420, 'a'), 0.7), 0.3)), 0.4, 0.5),
  crowdgasp: () => sum(crowd(1.1, 14, 200, 520, 'a'), mul(bp(noise(1.1), 1700, 1), (t) => 0.8 * hump(t, 0.7))),
  chimes: () => many(2.2, 14, () => [bell(midi([72, 74, 76, 79, 81, 84, 86][Math.floor(R(0, 7))]), 1.1), R(0, 1.5), R(0.3, 0.9)]),
  jingle: () => reverb(tune(2.4, [[0, 60, 0.2], [0.2, 67, 0.2], [0.4, 72, 0.4], [0.8, 70, 0.2], [1, 72, 0.2], [1.2, 75, 0.5], [1.8, 74, 0.5], [0, 48, 0.8], [0.8, 46, 0.4], [1.2, 51, 1.1]], brass), 0.3, 0.3).slice(0, Math.floor(2.4 * SR)),
  helicopter: () => many(1.2, 14, (i) => [sum(mul(lp(noise(0.08), 900), (t) => 2 * hump(t, 0.07)), thump(70, 0.08, 0.02)), i * 0.0855, 1]),
  kettle: () => sum(tone(1.6, (t) => 1900 + 60 * Math.sin(t * 40), Math.sin, 0.6), tone(1.6, (t) => 2330 + 50 * Math.sin(t * 33), Math.sin, 0.4), mul(hp(noise(1.6), 3000), 0.3)),
  fanfare: () => reverb(tune(2, [[0, 67, 0.16], [0.18, 67, 0.16], [0.36, 67, 0.16], [0.54, 72, 0.5], [1.1, 67, 0.2], [1.32, 72, 0.6], [0.54, 64, 0.5], [1.32, 64, 0.6], [1.32, 76, 0.6]], brass), 0.3, 0.3).slice(0, 2 * SR),
  bark: () => many(1.5, 5, (i) => [voice(0.13, (t) => 620 - 1500 * t, 'a', (t) => 2 * env(t, 0.005, 0.04)), [0, 0.2, 0.55, 0.75, 1.1][i], 1]),
  sonar: () => reverb(tone(0.9, 1180, Math.sin, (t) => env(t, 0.005, 0.22)), 0.8, 1.2),
  thruster: () => mul(lp(noise(1.4), 700), (t) => 1.6 * (0.85 + 0.15 * Math.sin(t * 60))),
  static: () => sum(mul(hp(noise(1.6), 900), (t) => 0.7 + 0.3 * sq(t * 7)), mul(bp(many(1.6, 5, (i) => [voice(0.16, 170, 'aeo'[i % 3], (t) => hump(t, 0.15)), i * 0.3, 1]), 1500, 1), 1.6)),
  jet: () => sum(mul(lp(noise(2), (t) => 900 + 500 * Math.sin(t * 2)), 1.6), tone(2, (t) => 1500 + 200 * Math.sin(t * 3.1), saw, 0.1)),
  scanner: () => many(1.4, 14, (i) => [mul(lp(tone(0.08, i % 4 ? 190 : 260, sq), 1500), (t) => env(t, 0.002, 0.05)), i * 0.1, 1]),
  flashbang: () => sum(tone(0.7, (t) => 2000 + 4000 * t, Math.sin, (t) => 0.15 * hump(t, 0.35)), add(buf(1.3), sum(mul(lp(noise(0.7), 3200), (t) => 2 * env(t, 0.002, 0.12)), thump(90, 0.5, 0.1)), 0.36)),
  band: () => sum(tune(2.4, [[0, 65, 0.25], [0.3, 65, 0.12], [0.45, 65, 0.12], [0.6, 70, 0.25], [0.9, 69, 0.25], [1.2, 72, 0.4], [1.8, 70, 0.4], [0, 46, 0.2], [0.6, 41, 0.2], [1.2, 46, 0.2], [1.8, 41, 0.2]], brass), many(2.4, 8, (i) => [i % 2 ? mul(hp(noise(0.1), 1500), (t) => env(t, 0.001, 0.03)) : thump(65, 0.25, 0.07), i * 0.3, 1.2])),
  cannon: () => reverb(sum(thump(48, 1.4, 0.4), mul(lp(noise(1.2), (t) => 2600 * Math.exp(-t * 6) + 100), (t) => 2.4 * env(t, 0.002, 0.25))), 0.4, 0.8),
  neigh: () => voice(1.2, (t) => 700 - 260 * t + 90 * Math.sin(t * 55), 'e', (t) => 1.4 * hump(t, 1.1)),
  anthem: () => reverb(tune(3.6, [[0, 60, 0.6], [0.6, 65, 0.6], [1.2, 67, 0.3], [1.5, 69, 0.3], [1.8, 72, 0.9], [2.7, 70, 0.3], [3, 69, 0.55], [0, 53, 1.2], [1.2, 48, 0.6], [1.8, 53, 0.9], [2.7, 48, 0.9], [0, 45, 1.2], [1.8, 57, 0.9]], (f, d) => sum(brass(f, d), mul(organ(f, d), 0.3))), 0.4, 0.3).slice(0, Math.floor(3.6 * SR)),
}
SFX.coin2 = SFX.coin

// Quiet background beds.
export const AMBIENCE = {
  room: () => mul(lp(noise(4), 240), 1),
  class: () => sum(mul(lp(noise(4), 260), 1), many(4, 8, (i) => [click(1800, 0.005), i * 0.5, 0.35]), many(4, 3, () => [mul(bp(noise(0.3), 3500, 2), (t) => 0.12 * hump(t, 0.3)), R(0, 3.6), 1])),
  dinner: () => sum(mul(crowd(4, 26, 110, 230, 'o'), 0.35), many(4, 7, () => [bell(R(2300, 3600), 0.4), R(0, 3.5), 0.12])),
  hum: () => sum(tone(4, 100, Math.sin, 0.5), tone(4, 150, Math.sin, 0.25), mul(lp(noise(4), 400), 0.5)),
  crowd: () => mul(crowd(4, 36, 110, 300, 'o'), 0.5),
  church: () => reverb(mul(lp(noise(4), 160), 1), 0.4, 0.5).slice(0, 4 * SR),
  cabin: () => sum(mul(lp(noise(4), 520), 1), tone(4, 92, Math.sin, 0.25)),
  water: () => sum(mul(lp(noise(4), 300), 0.9), many(4, 9, () => [tone(0.14, (t) => R(500, 700) + 2000 * t, Math.sin, (t) => 0.4 * env(t, 0.003, 0.03)), R(0, 3.8), 0.6])),
  birds: () => sum(mul(lp(noise(4), 500), 0.4), many(4, 13, () => [tone(0.14, (t) => R(2400, 2500) + 900 * Math.sin(t * 60), Math.sin, (t) => 0.4 * hump(t, 0.13)), R(0, 3.8), R(0.1, 0.6)])),
  street: () => sum(mul(lp(noise(4), 380), 1), mul(lp(tone(4, (t) => 55 + 10 * Math.sin(t * 1.57), saw), 200), 0.5)),
  spooky: () => sum(mul(bp(noise(4), (t) => 380 + 220 * Math.sin(t * 1.57), 5), 0.8), tone(4, 55, Math.sin, 0.3)),
  machine: () => sum(tone(4, 60, saw, 0.12), mul(lp(noise(4), 240), 0.8), many(4, 4, (i) => [tone(0.1, 1900, Math.sin, (t) => 0.1 * hump(t, 0.09)), i, 1])),
}

// --- Music: 8-bar loops per mood ----------------------------------------------------------------------------------
const pluck = (f, s, bright = 1) => fill(Math.min(s, 1.4), (t) => {
  const e = Math.exp(-t * 7) * Math.min(1, t / 0.003)
  return e * (Math.sin(f * TAU * t) + 0.5 * bright * Math.sin(f * 2 * TAU * t) * Math.exp(-t * 6) + 0.25 * bright * Math.sin(f * 3 * TAU * t) * Math.exp(-t * 10))
})
const marimba = (f) => fill(0.7, (t) => Math.exp(-t * 9) * Math.min(1, t / 0.002) * (Math.sin(f * TAU * t) + 0.35 * Math.sin(f * 4 * TAU * t) * Math.exp(-t * 25)))
const box = (f) => bell(f * 2, 1, 0.5)
const pad = (f, s) => mul(sum(tone(s, f, Math.sin, 0.6), tone(s, f * 1.004, Math.sin, 0.5), tone(s, f * 2, Math.sin, 0.16)), (t) => Math.min(1, t / 0.4) * Math.min(1, Math.max(0, s - t) / 0.4))
const bassP = (f, s) => fill(Math.min(s, 0.8), (t) => Math.exp(-t * 5) * Math.min(1, t / 0.004) * (Math.sin(f * TAU * t) + 0.4 * Math.sin(2 * f * TAU * t) * Math.exp(-t * 12)))
const INST = { pluck, marimba: (f) => marimba(f), box: (f) => box(f), pad, fiddle, organ: (f, s) => organ(f, s), brass: (f, s) => brass(f, Math.min(s, 0.5)), synth: (f, s) => mul(lp(tone(Math.min(s, 0.4), f, sq), 1700), (t) => env(t, 0.003, 0.12)) }
const MAJ = [0, 2, 4, 5, 7, 9, 11]
const MIN = [0, 2, 3, 5, 7, 8, 10]
const HAR = [0, 2, 3, 5, 7, 8, 11]
const DOR = [0, 2, 3, 5, 7, 9, 10]
const PEN = [0, 2, 4, 7, 9]
// bpm, root (midi), scale, chords (scale steps), lead, density, swing, pads, percussion
export const MOODS = {
  menu: { bpm: 112, root: 60, scale: MAJ, prog: [0, 4, 5, 3], lead: 'marimba', dens: 0.6, swing: 0.16, perc: 1 },
  sneaky: { bpm: 104, root: 57, scale: HAR, prog: [0, 0, 3, 4], lead: 'pluck', dens: 0.45, swing: 0.2, perc: 0.6 },
  romance: { bpm: 84, root: 62, scale: MAJ, prog: [0, 5, 3, 4], lead: 'fiddle', dens: 0.3, waltz: true, pad: 0.5, perc: 0 },
  elevator: { bpm: 108, root: 65, scale: MAJ, prog: [0, 5, 1, 4], lead: 'box', dens: 0.45, swing: 0.25, perc: 0.5, bossa: true },
  movie: { bpm: 92, root: 50, scale: MIN, prog: [0, 5, 3, 4], lead: 'brass', dens: 0.22, pad: 0.6, perc: 0.4 },
  wedding: { bpm: 90, root: 60, scale: MAJ, prog: [0, 3, 4, 0], lead: 'organ', dens: 0.35, pad: 0.3, perc: 0 },
  office: { bpm: 116, root: 58, scale: DOR, prog: [0, 3, 0, 4], lead: 'synth', dens: 0.4, perc: 0.7 },
  gala: { bpm: 120, root: 60, scale: MAJ, prog: [0, 5, 1, 4], lead: 'brass', dens: 0.42, swing: 0.24, perc: 0.9 },
  quiet: { bpm: 76, root: 60, scale: MIN, prog: [0, 3, 5, 4], lead: 'box', dens: 0.25, pad: 0.35, perc: 0 },
  clinic: { bpm: 100, root: 63, scale: HAR, prog: [0, 4, 0, 3], lead: 'marimba', dens: 0.42, perc: 0.35 },
  travel: { bpm: 110, root: 62, scale: MAJ, prog: [0, 4, 3, 4], lead: 'pluck', dens: 0.5, swing: 0.1, perc: 0.7 },
  zen: { bpm: 66, root: 62, scale: PEN, prog: [0, 3, 1, 2], lead: 'pluck', dens: 0.25, pad: 0.6, perc: 0 },
  classy: { bpm: 96, root: 60, scale: MAJ, prog: [0, 3, 1, 4], lead: 'pluck', dens: 0.5, waltz: true, pad: 0.2, perc: 0 },
  tense: { bpm: 88, root: 52, scale: HAR, prog: [0, 0, 5, 4], lead: 'pluck', dens: 0.25, pad: 0.5, perc: 0.5, tick: true },
  funky: { bpm: 112, root: 57, scale: DOR, prog: [0, 3, 0, 3], lead: 'synth', dens: 0.55, swing: 0.14, perc: 1 },
  opera: { bpm: 100, root: 62, scale: HAR, prog: [0, 3, 4, 0], lead: 'fiddle', dens: 0.4, pad: 0.5, perc: 0.2 },
  news: { bpm: 124, root: 57, scale: MIN, prog: [0, 5, 2, 6], lead: 'synth', dens: 0.35, pad: 0.4, perc: 0.9, tick: true },
  royal: { bpm: 104, root: 62, scale: MAJ, prog: [0, 4, 5, 4], lead: 'box', dens: 0.55, waltz: true, perc: 0.1 },
  deep: { bpm: 72, root: 48, scale: MIN, prog: [0, 0, 5, 4], lead: 'box', dens: 0.2, pad: 0.8, perc: 0.2 },
  space: { bpm: 80, root: 57, scale: MAJ, prog: [0, 2, 3, 3], lead: 'box', dens: 0.35, pad: 0.9, perc: 0 },
  heist: { bpm: 118, root: 52, scale: DOR, prog: [0, 0, 3, 0], lead: 'pluck', dens: 0.45, swing: 0.22, perc: 0.8 },
  spooky: { bpm: 84, root: 54, scale: HAR, prog: [0, 5, 0, 4], lead: 'organ', dens: 0.35, pad: 0.4, waltz: true, perc: 0.2 },
  sunny: { bpm: 106, root: 65, scale: MAJ, prog: [0, 3, 4, 0], lead: 'pluck', dens: 0.5, swing: 0.18, perc: 0.4 },
  playful: { bpm: 126, root: 60, scale: MAJ, prog: [0, 3, 0, 4], lead: 'marimba', dens: 0.6, perc: 0.8 },
  march: { bpm: 112, root: 58, scale: MAJ, prog: [0, 0, 4, 0], lead: 'brass', dens: 0.45, perc: 1, tick: true },
  epic: { bpm: 96, root: 50, scale: MIN, prog: [0, 5, 2, 6], lead: 'brass', dens: 0.35, pad: 0.7, perc: 0.8 },
}
export function music(id) {
  const m = MOODS[id] ?? MOODS.menu
  rng = makeRng([...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7))
  const beats = m.waltz ? 3 : 4
  const beat = 60 / m.bpm
  const bars = 8
  const total = bars * beats * beat
  const tail = 1.2
  const b = buf(total + tail)
  const deg = (d) => m.root + m.scale[((d % m.scale.length) + m.scale.length) % m.scale.length] + 12 * Math.floor(d / m.scale.length)
  const at = (bar, step) => (bar * beats + step / 2 + (step % 2 ? (m.swing ?? 0) / 2 : 0)) * beat
  // One two-bar motif, answered and varied: A A' B A.
  const steps = beats * 2
  const motif = (seed) => {
    const r = makeRng(seed)
    let d = 4 + r.int(4)
    return Array.from({ length: steps * 2 }, (_, i) => {
      const on = r() < m.dens * (i % 2 ? 0.75 : 1.35)
      d += r.int(5) - 2
      d = Math.max(2, Math.min(11, d))
      return on ? d : null
    })
  }
  const seed = m.root * 17 + m.bpm
  const A = motif(seed)
  const B = motif(seed + 5)
  // The same note comes back many times in a loop: render it once.
  const notes = new Map()
  const note = (name, make, n2, d) => {
    const key = `${name}${n2}|${d.toFixed(3)}`
    let x = notes.get(key)
    if (!x) notes.set(key, (x = make(midi(n2), d)))
    return x
  }
  const lead = INST[m.lead]
  const kick = thump(58, 0.25, 0.06)
  for (let bar = 0; bar < bars; bar++) {
    const ch = m.prog[bar % m.prog.length]
    const phrase = [A, A, B, A][Math.floor(bar / 2)]
    for (let s = 0; s < steps; s++) {
      const n = phrase[(bar % 2) * steps + s]
      if (n === null) continue
      let d = n
      if (s % 2 === 0) d = ch + Math.round((n - ch) / 2) * 2 // chord tones on the beat
      add(b, note('l', lead, deg(d) + (m.root < 56 ? 12 : 0), beat * 0.9), at(bar, s), 0.34)
    }
    // Bass and off-beat chords.
    add(b, note('b', bassP, deg(ch) - 24, beat * 1.5), at(bar, 0), 0.85)
    if (!m.waltz) add(b, note('b', bassP, deg(ch + 4) - 24, beat), at(bar, m.bossa ? 3 : 4), 0.6)
    for (let q = 1; q < beats; q += m.waltz ? 1 : 2) for (const t of [0, 2, 4]) add(b, note('c', (f, d2) => pluck(f, d2, 0.4), deg(ch + t), 0.4), at(bar, q * 2), 0.13)
    if (m.pad) for (const t of [0, 2, 4]) add(b, note('p', pad, deg(ch + t) - 12, beats * beat + 0.3), at(bar, 0), 0.16 * m.pad)
    if (m.perc) for (let s = 0; s < steps; s++) {
      if (s % 4 === 0) add(b, kick, at(bar, s), 0.55 * m.perc)
      if (s % 4 === 2) add(b, mul(bp(noise(0.1), 1700, 1), (t) => env(t, 0.001, 0.03)), at(bar, s), 0.4 * m.perc)
      add(b, mul(hp(noise(0.05), 4000), (t) => env(t, 0.001, s % 2 ? 0.012 : 0.02)), at(bar, s), 0.16 * m.perc)
    }
    if (m.tick) for (let s = 0; s < steps; s += 2) add(b, click(s % 4 ? 1700 : 2300, 0.006), at(bar, s), 0.35)
  }
  // The tail of the last notes folds back into the start, so the loop is seamless.
  const n = Math.floor(total * SR)
  for (let i = n; i < b.length; i++) b[i - n] += b[i]
  return norm(b.slice(0, n), 0.8)
}

// --- Entry point ------------------------------------------------------------------------------------------------------
// Peaks say little about loudness: every sound is brought to the same loudness here, so the gains in
// the game mean the same for all of them.
const highpass = (b, f) => {
  const a = Math.exp((-TAU * f) / SR)
  const o = new Float32Array(b.length)
  let y = 0
  let px = 0
  for (let i = 0; i < b.length; i++) {
    y = a * (y + b[i] - px)
    px = b[i]
    o[i] = y
  }
  return o
}
const power = (b) => b.reduce((a, x) => a + x * x, 0)
// dB of the loudest 0.4 s, weighted roughly like the ear (little bass, more treble).
export function loudness(b) {
  const h = highpass(b, 60)
  const t = highpass(h, 1600)
  const w = Math.floor(0.4 * SR)
  let sum = 0
  let max = 0
  const at = (i) => (h[i] + 0.6 * t[i]) ** 2
  for (let i = 0; i < b.length; i++) {
    sum += at(i) - (i >= w ? at(i - w) : 0)
    if (sum > max) max = sum
  }
  return 10 * Math.log10(max / w + 1e-12)
}
// The share of a sound that a phone speaker can play.
export const phoneShare = (b) => power(highpass(highpass(b, 350), 350)) / (power(b) + 1e-9)

function master(b, target, loops) {
  b = highpass(b, 25) // no offset, no inaudible rumble
  // Bass-only sounds get overtones, or phones would play next to nothing.
  const share = phoneShare(b)
  if (share < 0.25) {
    const over = highpass(highpass(b.map((x) => Math.abs(Math.tanh(x * 3)) + 0.5 * Math.tanh(x * 5)), 300), 300)
    const g = Math.sqrt((power(b) * (0.3 - share)) / (power(over) + 1e-9))
    for (let i = 0; i < b.length; i++) b[i] += over[i] * g
  }
  const gain = 10 ** (Math.max(-14, Math.min(6, target - loudness(b))) / 20)
  for (let i = 0; i < b.length; i++) {
    const x = b[i] * gain
    const a = Math.abs(x)
    b[i] = a < 0.7 ? x : Math.sign(x) * (0.7 + 0.25 * Math.tanh((a - 0.7) / 0.25))
  }
  // Loops meet without a step; one-shots end in silence.
  const n = Math.min(b.length >> 2, loops ? 240 : 120)
  const step = b[0] - b[b.length - 1]
  for (let i = 1; i <= n; i++) {
    const k = i / n
    const j = b.length - n + i - 1
    if (loops) b[j] = Math.max(-0.95, Math.min(0.95, b[j] + step * k * k))
    else b[j] *= 1 - k
  }
  return b
}

export function render(job) {
  if (job.kind === 'music') return master(music(job.id), -15, true)
  if (job.kind === 'fart') return master(fart(job.seed, job.opt), job.opt?.loud === false ? -15 : -12, job.opt?.loud !== false)
  rng = makeRng([...job.id].reduce((a, c) => a * 33 + c.charCodeAt(0), 5))
  if (job.kind === 'amb') return master(norm(loop((AMBIENCE[job.id] ?? AMBIENCE.room)(), 0.4), 0.5), -17, true)
  const make = SFX[job.id]
  if (!make) return buf(0.05)
  return master(norm(make(), 0.85), -13, LOOPS.has(job.id))
}
