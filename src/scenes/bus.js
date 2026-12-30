// 15. The Bus Ride: rattling windows, sticky seats, a granny who misses nothing.
import * as P from '../engine/props.js'
import { buildRoom, sign } from '../engine/room.js'

const street = (off) => (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#5ab4f0')
  g.addColorStop(1, '#dff4ff')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  const col = ['#ffb48a', '#ffe08a', '#a8d8b8', '#e8a8c8', '#a8c0e8']
  const bw = 92
  for (let i = -1; i < w / bw + 2; i++) {
    const n = i + Math.floor(off / bw)
    const x = i * bw - (off % bw)
    const bh = h * (0.45 + (((n * 37) % 30) + 30) % 30 / 100)
    c.fillStyle = col[((n % 5) + 5) % 5]
    c.fillRect(x, h - bh, bw - 6, bh)
    c.fillStyle = '#ffffff'
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) c.fillRect(x + 12 + a * 25, h - bh + 12 + b * 26, 14, 16)
  }
  c.fillStyle = '#5a6070'
  c.fillRect(0, h * 0.92, w, h * 0.08)
}
const seat = (k, c) => {
  k.box(0.9, 0.14, 0.44, c, { y: 0.43, r: 0.04, m: 'fabric' })
  k.box(0.9, 0.6, 0.09, c, { y: 0.78, z: 0.22, rx: 0.08, r: 0.035, m: 'fabric' })
  k.box(0.92, 0.06, 0.1, '#ffd23c', { y: 1.1, z: 0.25, r: 0.025, m: 'gloss' })
  k.box(0.7, 0.36, 0.1, '#5a6070', { y: 0.18, m: 'metal' })
}
export default {
  id: 'bus',
  amb: 'street',
  light: { sky: '#f4faff', ground: '#a8a090', hemi: 2, amb: 1.2, sun: 2.7, sunColor: '#fff0c0', sunPos: [5, 5, 1], sunAt: [0, 0.3, -1], shadow: 5.5, env: 0.4, bg: '#a8d8f0', exposure: 1.04 },
  pools: [[0, 0, 1.6, 0.4], [0, -3, 1.6, 0.4]],
  seats: [
    { x: 0.62, z: 1.95, yaw: 0.06, eye: 1.2, reach: 0.56 },
    { x: -0.95, z: 0.6, yaw: -0.2, eye: 1.2, reach: 0.56 },
    { x: 0.95, z: -1.9, yaw: 0.24, eye: 1.2, reach: 0.56 },
  ],
  watch: { pose: 'lap', face: 'sus' },
  idles: [{ pose: 'phone', dur: 4 }, { face: 'sleep', dur: 3 }, { motion: 'nod', dur: 2 }, { look: 0.9, dur: 2 }, { look: -0.9, dur: 2 }],
  lines: { sniff: ['👃 Is it the engine?', '🤢 Next stop, PLEASE', '😷 *opens window*', '🚌 Route number two...'], angry: ['👵 In MY day we held it!', '😡 YOUNG PERSON!', '🧶 I will knit you a CORK!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 2.9, d: 9.4, h: 2.4, floor: { type: 'metal', a: '#8a909c', b: '#767c88', tile: 1.2 }, wall: '#f4f1e8', wallMat: 'gloss', low: '#ff7a3a', lowH: 0.92, lowMat: 'gloss', trim: '#ffd23c', crown: false, ceil: { type: 'plain', color: '#ffffff', lamps: [[0, -3, 0.5, 1.4], [0, 0, 0.5, 1.4], [0, 3, 0.5, 1.4]] } })
    for (const sx of [-1, 1]) {
      const p = k.at(sx * 1.44, 1.52, -0.1, (-sx * Math.PI) / 2, () => {
        k.picture(8.4, 0.92, street(0), { z: 0.012, px: 72, name: sx < 0 ? 'left' : 'right' })
        for (let i = 0; i < 7; i++) k.box(0.1, 1, 0.07, '#3a3f4c', { x: -4.2 + i * 1.4, z: 0.03, m: 'gloss' })
        k.box(8.5, 0.07, 0.07, '#3a3f4c', { y: 0.49, z: 0.03, m: 'gloss' })
        k.box(8.5, 0.07, 0.07, '#3a3f4c', { y: -0.49, z: 0.03, m: 'gloss' })
      })
      void p
      k.cyl(0.022, 0.022, 8.6, '#ffd23c', { x: sx * 0.42, y: 2.1, rx: Math.PI / 2, m: 'gloss', seg: 8, noShadow: true })
      for (let i = 0; i < 7; i++) k.at(sx * 0.42, 2.0, -3.4 + i * 1.05, 0, () => (k.box(0.03, 0.2, 0.015, '#3a3f4c', { y: 0.02 }), k.ring(0.06, 0.014, '#ffffff', { y: -0.13, m: 'gloss', seg: 10 })))
    }
    for (const [x, z] of [[-0.42, -2.9], [0.42, -0.5], [-0.42, 1.3]]) k.cyl(0.022, 0.022, 2.35, '#ffd23c', { x, y: 1.17, z, m: 'gloss', seg: 10 })
    // Front: windscreen, driver's place, signs.
    k.at(0, 0, -4.7, 0, () => {
      k.picture(2.5, 1.1, street(200), { y: 1.55, z: 0.03, px: 70, name: 'front' })
      k.box(2.7, 0.7, 0.4, '#3a3f4c', { y: 0.6, z: 0.24, m: 'gloss' })
      k.box(0.06, 1.15, 0.05, '#3a3f4c', { y: 1.55, z: 0.06 })
      k.picture(1.3, 0.24, sign(['STOPPING... EVENTUALLY'], { bg: '#1a1420', fg: '#ffb04a' }), { y: 2.24, z: 0.05, px: 260 })
      k.at(-0.72, 0.95, 0.55, 0, () => k.ring(0.24, 0.024, '#17131f', { rx: -0.9, m: 'gloss' }))
    })
    for (const [x, z, c] of [[-0.95, -2.6, 0], [0.95, -1.9, 1], [-0.95, -1.15, 1], [0.95, -0.55, 0], [-0.95, 0.6, 0], [0.95, 0.85, 1]]) k.at(x, 0, z + 0.04, 0, () => seat(k, c ? '#2f8ad0' : '#2f6fb0'))
    k.at(0.9, 0, 2, 0, () => seat(k, '#2f6fb0'))
    k.at(-0.95, 0, 2.2, 0, () => seat(k, '#2f8ad0'))
    k.picture(0.66, 0.42, sign(['HOLD ON', '& HOLD IT'], { bg: '#ffd23c', fg: '#17131f', border: '#17131f' }), { x: -1.42, y: 1.52, z: 3.6, ry: Math.PI / 2 })
    k.at(1.2, 0, 1.35, 0.3, () => P.backpack(k, { color: '#e0463c' }), 0.9)
    // Granny in the row ahead, turned toward me, with her knitting.
    s.watcherIs({ skin: '#f3cba4', hair: 'bun', hairColor: '#d8d8e0', shirt: '#c86a9a', glasses: '#c79a45', pearls: true, pants: '#7a4a6a', voice: 1.25 }, { x: -0.5, z: 0.62, yaw: 0.75, sit: true })
    k.part('knit', -0.28, 0.86, 0.95, (p) => (p.box(0.3, 0.3, 0.03, '#ff8a5a', { y: -0.12, m: 'fabric' }), p.box(0.3, 0.05, 0.034, '#ffffff', { y: -0.1, m: 'fabric' }), p.cyl(0.007, 0.007, 0.36, '#e8ecf2', { rz: 1.1, y: 0.05, m: 'metal', seg: 6 }), p.cyl(0.007, 0.007, 0.36, '#e8ecf2', { rz: -1.1, y: 0.05, m: 'metal', seg: 6 })), { ry: 0.75 })
    s.vars.driver = s.npc({ skin: '#6f452b', hat: 'cap', hatColor: '#22305a', hair: 'short', shirt: '#8ab4e0', moustache: '#1c1410', voice: 0.65 }, { x: -0.72, z: -3.6, yaw: Math.PI, sit: true, pose: 'hold' })
    s.npc({ skin: '#ffd9bb', hair: 'mohawk', hairColor: '#4ac86a', shirt: '#22242c', voice: 1 }, { x: 0.95, z: 0.8, yaw: Math.PI, sit: true, pose: 'phone' })
    s.npc({ skin: '#c98f62', hair: 'tails', hairColor: '#1c1410', shirt: '#ffd23c', pack: '#8a54c8', voice: 1.5 }, { x: 0.2, z: -1.6, yaw: 2.6, pose: 'board' })
    s.npc({ skin: '#f0c49a', hair: 'balding', hairColor: '#5a4a3a', shirt: '#ffffff', tie: '#c4202b', voice: 0.8 }, { x: -0.95, z: -1.2, yaw: Math.PI, sit: true, pose: 'read' })
    s.npc({ skin: '#e8b88a', hair: 'long', hairColor: '#8a2f55', shirt: '#26b0a6', voice: 1.2 }, { x: -0.95, z: -2.65, yaw: Math.PI, sit: true })
    s.second = s.crowd[3]
    s.seatNpc(1, { hat: 'headset', hair: 'spiky', shirt: '#3fae5a' }, { x: -1.15, pose: 'lap' })
    s.seatNpc(2, { hair: 'bob', shirt: '#d84a5f' }, { pose: 'lap' })
    s.vars.off = 0
    s.vars.v = 220
  },
  tick(s, dt, t) {
    const v = s.vars
    v.v += ((s.trapOn ? 0 : 220) - v.v) * Math.min(1, dt * 2)
    v.off += v.v * dt
    if ((v.draw = (v.draw ?? 0) - dt) < 0 && v.v > 3) {
      v.draw = 0.07
      s.parts.left.userData.redraw(street(100000 - v.off))
      s.parts.right.userData.redraw(street(v.off))
      if ((v.n = (v.n ?? 0) + 1) % 4 === 0) s.parts.front.userData.redraw(street(200 + v.off * 0.1))
    }
    const k = v.v / 220
    s.root.position.y = Math.sin(t * 13) * 0.004 * k
    s.root.rotation.z = Math.sin(t * 1.7) * 0.006 * k
    s.parts.knit.rotation.z = s.live ? Math.sin(t * 12) * 0.08 : 0
  },
  events: {
    engine: { w: { pose: 'shocked', yaw: -1.6, face: 'angry' }, c: { motion: 'tremble' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.42)), say: '👂 WHAT? SPEAK UP, DEAR!' },
    horn: { w: { pose: 'point', yaw: -2.2, face: 'angry' }, c: { pose: 'shocked', face: 'shock' }, on: (s) => s.say(s.vars.driver, '📣 MOVE IT, PIGEON!', 2.2), say: '😤 These drivers!' },
    bump: { w: { pose: 'cheer', yaw: -1, face: 'shock' }, c: { pose: 'shocked', face: 'shock', motion: 'bounce' }, on: (s) => s.stage.fx.bump(1, 4), tick: (s, dt, t) => (s.root.position.y = Math.abs(Math.sin(t * 7)) * 0.05), say: '😵 Whoooa!' },
    knit: { w: { pose: 'hold', yaw: -0.5, look: [0, 0.5], face: 'focus', motion: 'type' }, say: '🧶 Knit one, purl two...' },
    outside: { w: { pose: 'lean', yaw: -2.1, face: 'happy' }, c: { face: 'happy', look: [0.9, 0] }, say: '🐕 Look, a little doggy!' },
  },
  trap: { w: { pose: 'lap', face: 'sus' }, c: { face: 'sus', n: 3 }, say: '🚦 ...how peaceful.' },
}
