// One audio manager. Channels: music, sfx, voice, ambience -> master -> limiter -> speakers.
// Sounds are rendered in a worker (synth.js) and cached; playing one never blocks a frame.
import { LOOPS, SR, render } from './synth.js'

const MAX_VOICES = 22 // simultaneous one-shots
let ctx = null
let ch = null
const buffers = new Map() // key -> AudioBuffer
const waiting = new Map() // key -> { promise, resolve }
let worker = null
let volumes = { master: 0.8, music: 0.8 }
let muted = false // ad break
let hidden = false
let live = 0
let unlocked = false

function makeWorker() {
  try {
    worker = new Worker(new URL('./synth.worker.js', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }) => settle(data.key, data.out)
    worker.onerror = () => {
      worker = null // blocked: render on the main thread instead
      for (const [key, w] of waiting) setTimeout(() => waiting.has(key) && settle(key, render(w.job)))
    }
  } catch {
    worker = null
  }
}

export function initAudio() {
  if (ctx) return
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  ctx = new AC({ latencyHint: 'interactive' })
  const gain = (v, to) => {
    const g = ctx.createGain()
    g.gain.value = v
    g.connect(to)
    return g
  }
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -9
  limiter.knee.value = 6
  limiter.ratio.value = 14
  limiter.attack.value = 0.002
  limiter.release.value = 0.16
  limiter.connect(ctx.destination)
  const master = gain(0.8, limiter)
  ch = { limiter, master, duck: null, music: null, sfx: gain(0.9, master), voice: gain(0.8, master), amb: gain(0.32, master) }
  ch.duck = gain(1, master)
  ch.music = gain(0.4, ch.duck)
  makeWorker()
  applyVolumes()
  const unlock = () => {
    unlocked = true
    resume()
  }
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) window.addEventListener(e, unlock, { passive: true, capture: true })
  document.addEventListener('visibilitychange', () => {
    hidden = document.hidden
    resume()
  })
}

function resume() {
  if (!ctx) return
  if (hidden || muted) ctx.suspend().catch(() => {})
  else if (unlocked && ctx.state !== 'running') ctx.resume().catch(() => {})
}

export function setVolumes(v) {
  volumes = { ...volumes, ...v }
  applyVolumes()
}
function applyVolumes() {
  if (!ch) return
  ch.master.gain.setTargetAtTime(volumes.master, ctx.currentTime, 0.05)
  ch.music.gain.setTargetAtTime(volumes.music * 0.5, ctx.currentTime, 0.05)
}
// Ad breaks silence everything until they end.
export function setMuted(on) {
  muted = on
  resume()
}

function settle(key, data) {
  const w = waiting.get(key)
  waiting.delete(key)
  if (!ctx || !data?.length) return w?.resolve(null)
  const b = ctx.createBuffer(1, data.length, SR)
  b.copyToChannel(data, 0)
  buffers.set(key, b)
  w?.resolve(b)
}

function get(key, job) {
  if (buffers.has(key)) return Promise.resolve(buffers.get(key))
  if (waiting.has(key)) return waiting.get(key).promise
  let resolve
  const promise = new Promise((r) => (resolve = r))
  waiting.set(key, { promise, resolve, job })
  if (worker) worker.postMessage({ key, job })
  else setTimeout(() => settle(key, render(job)))
  return promise
}
const sfxJob = (id) => ({ kind: 'sfx', id })

// Renders sounds ahead of time so they play instantly when needed.
export function preload(ids) {
  if (!ctx) return
  for (const id of ids) if (id) get(id, sfxJob(id))
}

function start(buffer, { to = ch.sfx, gain = 1, rate = 1, pan = 0, loop = false, at = 0 } = {}) {
  const src = ctx.createBufferSource()
  src.buffer = buffer
  src.playbackRate.value = rate
  src.loop = loop
  const g = ctx.createGain()
  g.gain.value = gain
  src.connect(g)
  let end = g
  if (pan && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner()
    p.pan.value = Math.max(-1, Math.min(1, pan))
    g.connect(p)
    end = p
  }
  end.connect(to)
  src.start(ctx.currentTime + at)
  src.onended = () => {
    live--
    end.disconnect()
    g.disconnect()
  }
  live++
  return { src, g }
}

export function play(id, o = {}) {
  if (!ctx || ctx.state !== 'running' || live > MAX_VOICES) return
  const b = buffers.get(id)
  const go = (x) => x && start(x, { ...o, rate: (o.rate ?? 1) * (o.vary === false ? 1 : 0.96 + Math.random() * 0.08), to: ch[o.ch] ?? ch.sfx })
  if (b) go(b)
  else {
    const asked = performance.now()
    get(id, sfxJob(id)).then((x) => performance.now() - asked < 300 && go(x)) // a late sound is worse than none
  }
}

// A distraction's sound: rises, keeps going, fades. Returns { fade(seconds), stop() }.
export function playEvent(id, { gain = 1, pan = 0, attack = 0.12 } = {}) {
  let v = null
  let done = false
  let level = gain
  if (ctx && id) get(id, sfxJob(id)).then((b) => {
    if (!b || done || ctx.state !== 'running') return
    v = start(b, { gain: 0.0001, pan, loop: LOOPS.has(id) })
    v.g.gain.setTargetAtTime(level, ctx.currentTime, attack)
  })
  const fade = (s = 0.25) => {
    done = true
    if (!v) return
    v.g.gain.cancelScheduledValues(ctx.currentTime)
    v.g.gain.setTargetAtTime(0.0001, ctx.currentTime, s / 3)
    v.src.stop(ctx.currentTime + s + 0.1)
    v = null
  }
  const setGain = (x) => {
    level = x
    v?.g.gain.setTargetAtTime(x, ctx.currentTime, 0.12)
  }
  return { fade, gain: setGain, stop: () => fade(0.03) }
}

// --- Farts ------------------------------------------------------------------------------------------------
// A pool of rendered variations per sound style, plus the two recorded samples in "classic".
// The same one never plays twice in a row.
const FILES = { classic: ['audio/fart_1.mp3', 'audio/fart_2.mp3'] }
const pools = new Map() // style id -> { quiet: [], loud: [], last }
const LOUD_N = 5
const QUIET_N = 5
export function preloadFarts(style) {
  if (!ctx || !style || pools.has(style.id)) return
  const pool = { quiet: [], loud: [], files: [], last: null }
  pools.set(style.id, pool)
  const hash = [...style.id].reduce((a, c) => a * 7 + c.charCodeAt(0), 3) % 997
  for (let i = 0; i < Math.max(LOUD_N, QUIET_N); i++) for (const loud of [true, false]) {
    if (i >= (loud ? LOUD_N : QUIET_N)) continue
    const key = `fart:${style.id}:${loud}:${i}`
    get(key, { kind: 'fart', id: key, seed: hash + i * 17 + (loud ? 1 : 2), opt: { loud, pitch: style.pitch, wet: style.wet, buzz: style.buzz, steps: style.steps, vibrato: style.vibrato } }).then((b) => b && pool[loud ? 'loud' : 'quiet'].push(b))
  }
  for (const f of FILES[style.id] ?? []) {
    fetch(`${import.meta.env.BASE_URL}${f}`).then((r) => r.arrayBuffer()).then((a) => ctx.decodeAudioData(a)).then((b) => pool.files.push(b)).catch(() => {})
  }
}
function pickFart(pool, kind) {
  let list = pool[kind]
  if (kind === 'end') list = pool.files
  const fresh = list.filter((b) => b !== pool.last)
  const b = (fresh.length ? fresh : list)[Math.floor(Math.random() * (fresh.length || list.length))]
  if (b) pool.last = b
  return b
}

// Starts a fart sound. quiet: a short toot now; loud(): swells into the loud loop; stop(pct): ends it.
export function startFart(style, { gain = 1, pan = 0, blow = false } = {}) {
  const pool = pools.get(style?.id) ?? pools.get('classic')
  if (!ctx || ctx.state !== 'running' || !pool) return null
  const rate = 0.88 + Math.random() * 0.26
  let head = null
  let body = null
  const toot = !blow && pickFart(pool, 'quiet')
  if (toot) head = start(toot, { gain: 0.42 * gain, rate, pan })
  const h = {
    loud() {
      if (body) return
      const b = pickFart(pool, 'loud')
      if (!b) return
      body = start(b, { gain: 0.0001, rate: rate * (blow ? 0.8 : 1), pan, loop: true })
      body.g.gain.setTargetAtTime(gain * (blow ? 1.15 : 0.95), ctx.currentTime, 0.06)
      body.src.playbackRate.setTargetAtTime(rate * (blow ? 0.62 : 0.86), ctx.currentTime + 0.2, 1.2) // sinks as it empties
      head?.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04)
      duck(0.35, 0.5)
    },
    stop(pct = 0) {
      if (body) {
        const t = ctx.currentTime
        body.src.playbackRate.cancelScheduledValues(t)
        body.src.playbackRate.setTargetAtTime(rate * 1.5, t, 0.08) // the squeaky finish
        body.g.gain.setTargetAtTime(0.0001, t + 0.05, 0.05)
        body.src.stop(t + 0.4)
        body = null
        if (pct > 45 && pool.files.length) start(pickFart(pool, 'end'), { gain: 0.5 * gain, rate: 0.9 + Math.random() * 0.3, pan })
      }
      head = null
    },
  }
  if (blow) h.loud()
  return h
}

// --- Voices: gibberish syllables, one per speech bubble --------------------------------------------------------
export function babble(pitch = 1, pan = 0, n = 4) {
  if (!ctx || ctx.state !== 'running') return
  for (let i = 0; i < n; i++) {
    const o = ctx.createOscillator()
    const f = ctx.createBiquadFilter()
    const g = ctx.createGain()
    o.type = 'sawtooth'
    const t = ctx.currentTime + i * 0.095 + Math.random() * 0.02
    o.frequency.setValueAtTime(pitch * (170 + Math.random() * 70), t)
    o.frequency.linearRampToValueAtTime(pitch * (150 + Math.random() * 90), t + 0.08)
    f.type = 'bandpass'
    f.Q.value = 3
    f.frequency.value = 500 + Math.random() * 1300
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.28, t + 0.015)
    g.gain.linearRampToValueAtTime(0, t + 0.085)
    o.connect(f).connect(g).connect(ch.voice)
    o.start(t)
    o.stop(t + 0.1)
    if (i === n - 1) o.onended = () => g.disconnect()
  }
}

// --- Music and ambience: one track each, crossfaded ----------------------------------------------------------------
const track = { music: { id: null, v: null }, amb: { id: null, v: null } }
function setTrack(kind, id, seconds = 1.2) {
  const t = track[kind]
  if (!ctx || t.id === id) return
  t.id = id
  const old = t.v
  t.v = null
  const fadeOld = () => {
    if (!old) return
    old.g.gain.setTargetAtTime(0.0001, ctx.currentTime, seconds / 3)
    old.src.stop(ctx.currentTime + seconds + 0.3)
  }
  if (!id) return fadeOld()
  const key = `${kind}:${id}`
  get(key, { kind: kind === 'amb' ? 'amb' : 'music', id }).then((b) => {
    fadeOld()
    if (!b || t.id !== id) return
    t.v = start(b, { to: kind === 'amb' ? ch.amb : ch.music, gain: 0.0001, loop: true })
    live-- // tracks do not count against the one-shot limit
    t.v.g.gain.setTargetAtTime(1, ctx.currentTime, seconds / 3)
    const src = t.v.src
    const g = t.v.g
    src.onended = () => g.disconnect()
    // Keep the cache small: only the two latest tracks stay in memory.
    const keys = [...buffers.keys()].filter((k) => k.startsWith(`${kind}:`))
    for (const k of keys.slice(0, -2)) if (k !== key) buffers.delete(k)
  })
}
export const setMusic = (id) => setTrack('music', id)
export const setAmbience = (id) => setTrack('amb', id)
export const preloadMusic = (id) => ctx && get(`music:${id}`, { kind: 'music', id })

// Music steps back for a moment. level 0..1.
export function duck(level = 0.3, seconds = 0.8) {
  if (!ch) return
  const g = ch.duck.gain
  const t = ctx.currentTime
  g.cancelScheduledValues(t)
  g.setTargetAtTime(level, t, 0.05)
  g.setTargetAtTime(1, t + seconds, 0.35)
}
let hush = 1
// Trap silences: the music drops to almost nothing until released.
export function setHush(level) {
  if (!ch || hush === level) return
  hush = level
  const t = ctx.currentTime
  ch.duck.gain.cancelScheduledValues(t)
  ch.duck.gain.setTargetAtTime(level, t, 0.15)
  ch.amb.gain.setTargetAtTime(0.32 * (0.25 + 0.75 * level), t, 0.15)
}

// Forgets sounds that no longer belong to any scene in use.
export function trim(keep) {
  const set = new Set(keep)
  for (const k of [...buffers.keys()]) if (!k.includes(':') && !set.has(k)) buffers.delete(k)
}
export const audioStats = () => ({ state: ctx?.state, buffers: buffers.size, live, waiting: waiting.size, seconds: Math.round([...buffers.values()].reduce((a, b) => a + b.duration, 0)) })
