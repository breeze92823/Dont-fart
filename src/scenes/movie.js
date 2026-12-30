// 4. Movie Night: an open-air cinema. Action scenes cover everything, love scenes cover nothing.
import * as P from '../engine/props.js'
import { buildRoom } from '../engine/room.js'

// The film is drawn on a canvas a few times a second.
function film(mode, t) {
  return (c, w, h) => {
    const T = t * 1
    if (mode === 'romance' || mode === 'calm') {
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#070a30')
      g.addColorStop(0.7, '#2a1580')
      g.addColorStop(1, '#0a1a50')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ffffff'
      for (let i = 0; i < 46; i++) c.fillRect((i * 97.3) % w, (i * 53.7) % (h * 0.6), 2, 2)
      c.fillStyle = 'rgba(160,160,255,.25)'
      c.beginPath()
      c.arc(w * 0.26, h * 0.32, h * 0.24, 0, 7)
      c.fill()
      c.fillStyle = '#f6f2ff'
      c.beginPath()
      c.arc(w * 0.26, h * 0.32, h * 0.16, 0, 7)
      c.fill()
      c.fillStyle = '#0a0a1a'
      c.beginPath()
      c.ellipse(w * 0.72, h * 1.04, w * 0.42, h * 0.34, 0, 0, 7)
      c.fill()
      const lean = 0.02 * Math.min(1, T * 0.4)
      for (const s of [-1, 1]) {
        const x = w * (0.66 + s * (0.035 - lean))
        c.fillRect(x - 7, h * 0.58, 15, h * 0.17)
        c.fillRect(x - 10, h * 0.49, 21, h * 0.1)
      }
      c.beginPath()
      c.arc(w * 0.88, h * 0.5, h * 0.13, 0, 7)
      c.fill()
      c.fillRect(w * 0.872, h * 0.55, 12, h * 0.2)
    } else {
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#200000')
      g.addColorStop(1, '#ff5a10')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 16; i++) {
        const bh = h * (0.28 + ((i * 37) % 40) / 100)
        c.fillStyle = i % 2 ? '#2a0806' : '#3a0c08'
        c.fillRect((i * w) / 16, h - bh, w / 16 + 1, bh)
        c.fillStyle = '#ffc85a'
        for (let j = 0; j < 5; j++) if ((i * 3 + j * 5) % 4 === 0) c.fillRect((i * w) / 16 + 8, h - bh + 10 + j * 20, 7, 9)
      }
      if (mode === 'chase') {
        for (const [i, col] of [[0, '#ffe04a'], [1, '#4ab0ff']]) {
          const x = ((T * (420 + i * 60) + i * 200) % (w + 200)) - 100
          c.fillStyle = col
          c.fillRect(x, h * 0.72, 92, 24)
          c.fillRect(x + 20, h * 0.65, 48, 18)
          c.fillStyle = '#111111'
          for (const wx of [18, 72]) (c.beginPath(), c.arc(x + wx, h * 0.72 + 25, 11, 0, 7), c.fill())
        }
      } else for (let i = 0; i < 3; i++) {
        const k = (T * 0.9 + i * 0.37) % 1
        const x = w * (0.22 + ((i * 0.31 + Math.floor(T * 0.9 + i * 0.37) * 0.17) % 0.62))
        for (const [r, col] of [[1, '#e01a08'], [0.72, '#ff7a14'], [0.45, '#ffd84a'], [0.2, '#ffffff']]) {
          c.globalAlpha = Math.max(0, 1 - k * 0.9)
          c.fillStyle = col
          c.beginPath()
          c.arc(x, h * 0.62, h * 0.42 * r * Math.sqrt(k), 0, 7)
          c.fill()
        }
        c.globalAlpha = 1
      }
      c.fillStyle = '#0a0302'
      const x = w * 0.45 + Math.sin(T * 2) * 12
      c.fillRect(x, h * 0.6, 17, 42)
      c.fillRect(x - 1, h * 0.52, 19, 18)
    }
    c.fillStyle = '#000000'
    c.fillRect(0, 0, w, h * 0.06)
    c.fillRect(0, h * 0.94, w, h * 0.06)
  }
}

export default {
  id: 'movie',
  amb: 'crowd',
  light: { sky: '#8a94d8', ground: '#4a3a50', hemi: 1.9, amb: 1.3, ambColor: '#a8a0d0', sun: 1.3, sunColor: '#8a9cff', sunPos: [-3, 7, 4], shadow: 7, env: 0.2, bg: '#070a1c', fog: '#0a0e26', fogNear: 14, fogFar: 40, points: [{ color: '#7a6aff', power: 34, dist: 14, at: [0, 2.6, -5.4] }, { color: '#ffb45a', power: 9, dist: 9, at: [-4.4, 3.1, -1] }], exposure: 1.18 },
  seats: [
    { x: 0, z: 2.5, eye: 1.28, reach: 0.56 },
    { x: -2.2, z: 0.5, yaw: -0.24, eye: 1.28, reach: 0.56 },
    { x: 1.5, z: -1.4, yaw: 0.2, eye: 1.28, reach: 0.56 },
  ],
  watch: { pose: 'hipsHands', face: 'sus' },
  idles: [{ pose: 'tea', dur: 2, face: 'happy' }, { face: 'laugh', dur: 1.4 }, { face: 'sleep', dur: 3 }, { look: 0.7, dur: 1.5 }, { motion: 'nod', dur: 1.4 }],
  lines: { sniff: ['👃 Is this 4D?', '🤢 Who had the nachos?', '😷 *cough*', '🍿 Ruined.'], angry: ['🔦 WHO WAS THAT?!', '🤫 SHHH! And EW!', '😠 I have a flashlight!'] },
  build(s) {
    const { k } = s
    k.shade = 0.35
    buildRoom(k, { w: 16, d: 15, h: 6, open: ['front', 'back', 'left', 'right'], floor: { type: 'grass', a: '#2c5a3a', b: '#1e4630', tile: 3, open: true, w: 26, d: 24 } })
    // Screen in a big red frame.
    k.at(0, 0, -6.4, 0, () => {
      k.picture(8.4, 4, film('calm', 0), { y: 3.35, z: 0.06, px: 76, name: 'screen' })
      for (const x of [-4.5, 4.5]) {
        k.box(0.55, 5.9, 0.6, '#c01820', { x, y: 2.95, m: 'gloss' })
        k.box(0.2, 5.6, 0.66, '#8a0f16', { x, y: 2.8, m: 'gloss' })
      }
      k.box(9.7, 0.6, 0.62, '#c01820', { y: 5.65, m: 'gloss' })
      k.box(9.3, 0.5, 0.55, '#8a0f16', { y: 1.08, m: 'gloss' })
      for (let i = 0; i < 24; i++) k.ball(0.06, '#ffd66a', { x: -4.55 + i * 0.396, y: 5.65, z: 0.34, m: 'glow', glow: 1.2, seg: 6 })
      for (const x of [-5.3, 5.3]) k.at(x, 0, 0.5, 0, () => P.speaker(k, { h: 1.9 }))
    })
    // Lamp posts, hedge, city in the dark, food stand.
    for (const x of [-4.6, 4.6]) for (const z of [-1.2, 3]) {
      k.cyl(0.05, 0.08, 3, '#8a4a1c', { x, y: 1.5, z, m: 'wood', seg: 8 })
      k.box(0.3, 0.32, 0.3, '#fff2c0', { x, y: 3.12, z, m: 'glow', glow: 1.15, r: 0.05 })
      k.box(0.38, 0.05, 0.38, '#3a2016', { x, y: 3.31, z })
    }
    for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) k.at(sx * (6.4 + (i % 2) * 0.5), 0, -5.5 + i * 1.6, i, () => (i % 3 ? P.bush(k, { r: 0.9, color: '#234f35' }) : P.tree(k, { h: 4, leaf: '#1f4a32' })))
    for (let i = 0; i < 12; i++) {
      const bh = 2 + ((i * 37) % 30) / 10
      k.box(1.7, bh, 0.4, '#131a3a', { x: -11 + i * 2, y: bh / 2, z: -10.6, r: 0, noShadow: true })
      for (let j = 0; j < 4; j++) if ((i + j * 3) % 3) k.box(0.16, 0.2, 0.02, '#ffcf6a', { x: -11.4 + i * 2 + (j % 2) * 0.7, y: 0.9 + j * 0.42, z: -10.38, m: 'glow', glow: 0.8, r: 0 })
    }
    k.at(-5.6, 0, -3.4, 0.9, () => {
      k.box(1.7, 1, 0.8, '#ffe9c4', { y: 0.5, m: 'gloss' })
      for (let i = 0; i < 6; i++) k.box(0.3, 0.07, 1.2, i % 2 ? '#ffffff' : '#d8262f', { x: -0.78 + i * 0.31, y: 2.1, z: 0.2, rx: 0.25, m: 'fabric' })
      for (const x of [-0.8, 0.8]) k.cyl(0.03, 0.03, 2.1, '#e6e6ee', { x, y: 1.05, z: 0.35, m: 'metal', seg: 8 })
      for (const x of [-0.5, 0, 0.5]) k.at(x, 1, 0, 0, () => P.popcorn(k))
    })
    // String lights.
    for (let i = 0; i <= 18; i++) k.ball(0.045, ['#ffd66a', '#ff8aa8', '#8ad8ff'][i % 3], { x: -4.6 + i * 0.511, y: 3.25 - Math.sin((i / 18) * Math.PI) * 0.6, z: -1.2, m: 'glow', glow: 1.1, seg: 6 })
    // Seats: rows of folding armchairs.
    const row = (z, xs) => xs.forEach((x) => k.at(x, 0, z, 0, () => P.sofaSeat(k, { color: '#b01c28', cup: false })))
    row(-3.2, [-2.3, -1, 0.35, 1.7])
    row(-1.4, [-2.7, -1.3, 1.5])
    row(0.5, [-2.2, 0.75, 2.2])
    row(2.5, [-1.3, 1.3])
    k.at(0, 0, 2.5, 0, () => P.sofaSeat(k, { color: '#b01c28' }))
    k.at(0.44, 0.61, 2.18, 0, () => P.popcorn(k))
    // The usher with a flashlight patrols beside the screen.
    s.watcherIs({ skin: '#c98f62', hair: 'short', hairColor: '#1c1410', hat: 'police', hatColor: '#a01822', shirt: '#a01822', belt: '#ffd23c', bowtie: '#ffd23c', pants: '#2a2030', voice: 0.8 }, { x: 2.7, z: -3.7, yaw: -0.35 })
    k.part('torch', 2.42, 1.02, -3.42, (p) => (p.cyl(0.03, 0.022, 0.16, '#2a2c36', { rx: Math.PI / 2, m: 'metal' }), p.cyl(0.045, 0.045, 0.03, '#fff6c8', { z: 0.09, rx: Math.PI / 2, m: 'glow', glow: 1.4 })), { ry: -0.35 })
    const sit = (x, z, o) => s.npc({ ...o }, { x, z, yaw: Math.PI, sit: true, pose: 'lap' })
    sit(-1, -3.2, { hair: 'afro', hairColor: '#1c1410', skin: '#6f452b', shirt: '#3a8ad8', voice: 0.9 })
    sit(0.35, -3.2, { hair: 'long', hairColor: '#7a2a5a', skin: '#ffd9bb', shirt: '#e86a9e', voice: 1.4 })
    sit(-2.7, -1.4, { hat: 'beanie', hatColor: '#2f9a6a', hair: 'short', skin: '#e8b88a', shirt: '#f0a92c', voice: 1.1 })
    sit(-1.3, -1.4, { hair: 'bun', hairColor: '#c9973f', skin: '#f3cba4', shirt: '#8a54c8', voice: 1.3 })
    sit(0.75, 0.5, { hair: 'spiky', hairColor: '#2b1b12', skin: '#ffd9bb', shirt: '#e0463c', voice: 1.2 })
    sit(2.2, 0.5, { hair: 'tails', hairColor: '#4a2f1c', skin: '#c98f62', shirt: '#26b0a6', voice: 1.5 })
    s.seatNpc(1, { hat: 'cap', hatColor: '#3a6ad8', shirt: '#e8e4da' }, { pose: 'lap' })
    s.seatNpc(2, { hair: 'bob', hairColor: '#e6c66a', shirt: '#d84a5f' }, { pose: 'lap' })
    s.vars.film = 'calm'
    s.vars.ft = 0
  },
  tick(s, dt, t) {
    const v = s.vars
    v.ft += dt
    v.draw = (v.draw ?? 0) - dt
    if (v.draw < 0) {
      v.draw = 0.09
      s.parts.screen.userData.redraw(film(v.film, v.ft))
    }
    const hot = v.film === 'explosion' || v.film === 'chase'
    const p = s.stage.points[0]
    p.color.set(hot ? '#ff6a1a' : '#6a6aff')
    p.intensity = hot ? 60 + Math.sin(t * 14) * 26 : 30
    // The flashlight swings with the usher.
    s.parts.torch.rotation.y = s.watcher.root.rotation.y + Math.sin(t * 1.3) * 0.15
  },
  events: {
    explosion: { w: { pose: 'peek', yaw: 2.6, face: 'shock' }, c: { pose: 'shocked', face: 'shock' }, on: (s) => ((s.vars.film = 'explosion'), (s.vars.ft = 0)), off: (s) => (s.vars.film = 'calm') },
    chase: { w: { pose: 'point', yaw: 2.6, face: 'laugh' }, c: { face: 'laugh', motion: 'bounce' }, on: (s) => ((s.vars.film = 'chase'), (s.vars.ft = 0)), off: (s) => (s.vars.film = 'calm'), say: '🚗 GO GO GO!' },
    snack: { w: { pose: 'tea', yaw: -1.4, face: 'happy', look: [0, 0.4] }, c: { pose: 'tea', face: 'happy', motion: 'sip' }, say: '🍿 Just one handful...' },
    jump: { w: { pose: 'peek', face: 'shock', motion: 'tremble' }, c: { pose: 'peek', face: 'shock', motion: 'tremble' }, say: '🙈 I cannot look!' },
  },
  trap: { w: { pose: 'hipsHands', face: 'angry' }, c: { face: 'kiss', motion: 'nod' }, on: (s) => ((s.vars.film = 'romance'), (s.vars.ft = 0)), off: (s) => (s.vars.film = 'calm') },
}
