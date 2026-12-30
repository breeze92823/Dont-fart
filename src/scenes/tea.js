// 21. The Royal Tea: gold on gold, tiny cakes, one corgi, and a butler with a very fine nose.
import * as P from '../engine/props.js'
import { buildRoom, wallWindow } from '../engine/room.js'

const teacup = (k, c = '#ffffff') => {
  P.plate(k, { r: 0.075, color: c })
  k.lathe([[0.022, 0.012], [0.028, 0.016], [0.05, 0.06], [0.046, 0.06], [0.02, 0.024]], c, { m: 'gloss', seg: 16 })
  k.cyl(0.043, 0.043, 0.004, '#b86a2a', { y: 0.05, noShadow: true })
  k.ring(0.016, 0.005, '#ffc83a', { x: 0.055, y: 0.04, m: 'metal', seg: 8 })
}
function queen(c, w, h) {
  c.fillStyle = '#6a1a2a'
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#8a5ad0'
  c.fillRect(w * 0.18, h * 0.62, w * 0.64, h * 0.38)
  c.fillStyle = '#ffd9bb'
  c.fillRect(w * 0.3, h * 0.27, w * 0.4, h * 0.38)
  c.fillStyle = '#e8e8f0'
  c.fillRect(w * 0.25, h * 0.2, w * 0.5, h * 0.13)
  c.fillRect(w * 0.23, h * 0.24, w * 0.08, h * 0.3)
  c.fillRect(w * 0.69, h * 0.24, w * 0.08, h * 0.3)
  c.fillStyle = '#ffc83a'
  c.fillRect(w * 0.3, h * 0.13, w * 0.4, h * 0.08)
  for (let i = 0; i < 4; i++) (c.beginPath(), c.arc(w * (0.34 + i * 0.107), h * 0.1, w * 0.035, 0, 7), c.fill())
  c.fillStyle = '#17131f'
  c.fillRect(w * 0.39, h * 0.43, w * 0.045, h * 0.05)
  c.fillRect(w * 0.565, h * 0.43, w * 0.045, h * 0.05)
  c.fillRect(w * 0.45, h * 0.57, w * 0.1, h * 0.014)
}
export default {
  id: 'tea',
  amb: 'room',
  light: { sky: '#fff6e8', ground: '#d8a878', hemi: 1.9, amb: 1.2, ambColor: '#fff0d8', sun: 2.6, sunColor: '#ffeabb', sunPos: [-5.5, 6, 0.5], sunAt: [0.3, 0, -0.4], shadow: 7, env: 0.5, bg: '#ffe8c4', exposure: 1.04 },
  pools: [[0, 0, 2.8, 0.45], [-2.6, 0, 2, 0.4]],
  seats: [
    { x: 0, z: 2.05, eye: 1.24, table: 0.76, reach: 0.6 },
    { x: -2.05, z: 0.35, yaw: -1.1, eye: 1.24, table: 0.76, reach: 0.6 },
    { x: 2.05, z: 0.35, yaw: 1.1, eye: 1.24, table: 0.76, reach: 0.6 },
  ],
  watch: { pose: 'lap', face: 'sus' },
  idles: [{ pose: 'tea', motion: 'sip', dur: 3 }, { motion: 'nod', dur: 1.5, face: 'happy' }, { face: 'grit', dur: 2 }],
  lines: { sniff: ['👃 One detects... an aroma', '🤢 Good heavens!', '😷 Fetch the smelling salts!', '🐕 It was the corgi. Surely.'], angry: ['👑 We are NOT amused.', '😡 To the TOWER!', '🫖 In front of the SCONES?!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 9.4, d: 9.4, h: 4.4, floor: { type: 'marble', a: '#fff2dc', b: '#e0b878', tile: 2 }, wall: '#8ad0d8', low: '#ffffff', lowH: 1, lowMat: 'gloss', trim: '#ffc83a', trimMat: 'metal', ceil: { type: 'plain', color: '#fffaf0' } })
    k.cyl(2.9, 2.9, 0.014, '#c4304a', { y: 0.008, z: 0.3, m: 'fabric', seg: 48, noShadow: true })
    k.cyl(2.65, 2.65, 0.016, '#ffe0c0', { y: 0.009, z: 0.3, m: 'fabric', seg: 48, noShadow: true })
    k.cyl(2.45, 2.45, 0.018, '#d8485a', { y: 0.01, z: 0.3, m: 'fabric', seg: 48, noShadow: true })
    // The table: tiered cakes, silver pot, flowers.
    k.at(0, 0, 0.3, 0, () => {
      P.roundTable(k, { r: 1.22, h: 0.76, cloth: '#ffffff', skirt: 0.62 })
      k.cyl(1.24, 1.24, 0.02, '#ffc83a', { y: 0.745, m: 'metal', seg: 40, open: true, noShadow: true })
      for (const [a, c] of [[0, '#ffd8e4'], [1.95, '#d8ecff'], [-1.95, '#ffffff'], [Math.PI, '#ffffff']]) k.at(Math.sin(a) * 0.88, 0.76, Math.cos(a) * 0.88, a, () => (teacup(k, c), k.at(0.24, 0, 0.02, 0, () => (P.plate(k, { r: 0.085 }), k.box(0.07, 0.04, 0.05, '#e8b468', { y: 0.035, r: 0.015 }), k.ball(0.016, '#d42a3a', { y: 0.066, seg: 6 })))))
      k.at(-0.6, 0.76, -0.05, 0, () => {
        k.cyl(0.012, 0.012, 0.56, '#ffc83a', { y: 0.28, m: 'metal' })
        for (const [y, r] of [[0.04, 0.27], [0.24, 0.2], [0.43, 0.13]]) {
          k.cyl(r, r, 0.012, '#ffffff', { y, m: 'gloss', seg: 26 })
          const n = Math.round(r * 32)
          for (let i = 0; i < n; i++) k.box(0.05, 0.045, 0.05, ['#ff9ab8', '#fff0b0', '#8a5a3a', '#b8e8a8'][i % 4], { x: Math.cos((i / n) * 6.283) * r * 0.76, y: y + 0.03, z: Math.sin((i / n) * 6.283) * r * 0.76, ry: i, r: 0.014 })
        }
        k.ball(0.028, '#ffc83a', { y: 0.58, m: 'metal' })
      })
      k.at(0.5, 0.76, 0.1, -0.6, () => (k.ball(0.12, '#e8ecf4', { y: 0.12, s: [1, 0.9, 1], m: 'metal' }), k.cyl(0.05, 0.07, 0.03, '#e8ecf4', { y: 0.015, m: 'metal' }), k.cyl(0.015, 0.028, 0.16, '#e8ecf4', { x: 0.16, y: 0.15, rz: -0.8, m: 'metal' }), k.ring(0.06, 0.012, '#e8ecf4', { x: -0.14, y: 0.13, m: 'metal' }), k.ball(0.022, '#ffc83a', { y: 0.24, m: 'metal' })))
      k.at(0.82, 0.76, -0.45, 0, () => P.flowers(k, { colors: ['#ff8ab0', '#ffffff', '#ffd86a'], n: 9 }))
    })
    for (const [x, z, r] of [[0, 2.15, 0], [-2.12, 0.33, -1.35], [2.12, 0.33, 1.35]]) k.at(x, 0, z, r, () => P.fancyChair(k, { wood: '#ffc83a', cushion: '#5a8ad8' }))
    // The Queen's throne, portrait, curtains, columns, chandelier.
    k.at(0, 0, -1.22, Math.PI, () => {
      k.box(0.86, 0.16, 0.7, '#ffc83a', { y: 0.38, m: 'metal' })
      k.box(0.74, 0.1, 0.6, '#a01a3a', { y: 0.49, m: 'fabric', r: 0.04 })
      k.box(0.9, 1.45, 0.12, '#ffc83a', { y: 1.15, z: 0.34, m: 'metal', r: 0.05 })
      k.box(0.7, 1.12, 0.1, '#a01a3a', { y: 1.12, z: 0.3, m: 'fabric', r: 0.04 })
      for (const x of [-0.42, 0.42]) (k.box(0.1, 0.32, 0.6, '#ffc83a', { x, y: 0.62, m: 'metal' }), k.ball(0.09, '#ffc83a', { x, y: 1.95, z: 0.34, m: 'metal' }))
      k.cone(0.2, 0.24, '#ffc83a', { y: 2.0, z: 0.34, m: 'metal', seg: 5 })
    })
    k.at(0, 2.65, -4.7, 0, () => P.frame(k, 1.6, 2.1, queen))
    for (const sx of [-1, 1]) {
      k.at(sx * 2.7, 0, -4.4, 0, () => P.column(k, { h: 4.3, r: 0.2, color: '#ffffff', cap: '#ffc83a' }))
      for (let i = 0; i < 5; i++) k.cyl(0.09, 0.12, 3.3, i % 2 ? '#c4304a' : '#d8485a', { x: sx * (1.35 + i * 0.15), y: 2.1, z: -4.55 + (i % 2) * 0.06, m: 'fabric', seg: 8 })
      k.at(sx * 3.7, 0, -3.8, 0, () => (k.cyl(0.2, 0.16, 0.9, '#ffffff', { up: true, m: 'gloss' }), k.at(0, 0.9, 0, 0, () => P.flowers(k, { colors: ['#ff8ab0', '#ffffff'], n: 12, h: 0.5, vase: '#5a8ad8' }), 1.6)))
    }
    for (const z of [-2, 1.6]) k.at(-4.7, 2.1, z, Math.PI / 2, () => wallWindow(k, 1.7, 2.6, { frame: '#ffffff', bars: 2, cross: true, curtain: '#d8485a', rod: '#ffc83a' }))
    k.at(4.7, 1.9, -0.4, -Math.PI / 2, () => P.frame(k, 1.8, 1.2, (c, w, h) => {
      c.fillStyle = '#bfe0a8'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#e08a3a'
      c.fillRect(w * 0.28, h * 0.42, w * 0.42, h * 0.26)
      c.fillRect(w * 0.6, h * 0.26, w * 0.18, h * 0.26)
      c.fillStyle = '#ffffff'
      c.fillRect(w * 0.66, h * 0.4, w * 0.13, h * 0.12)
      for (const x of [0.32, 0.42, 0.56, 0.64]) c.fillRect(w * x, h * 0.66, w * 0.045, h * 0.14)
      c.fillStyle = '#17131f'
      c.fillRect(w * 0.7, h * 0.34, w * 0.02, h * 0.03)
    }))
    k.at(0, 3.45, 0.2, 0, () => P.chandelier(k, { arms: 10, r: 0.8, drop: 0.7, color: '#ffc83a' }))
    // The corgi.
    k.part('corgi', 1.25, 0, -1.2, (p) => {
      const o = '#f09a3a'
      p.box(0.24, 0.22, 0.46, o, { y: 0.25, r: 0.06, m: 'fabric' })
      p.box(0.2, 0.12, 0.3, '#ffffff', { y: 0.18, z: 0.05, r: 0.04, m: 'fabric' })
      p.box(0.22, 0.2, 0.2, o, { y: 0.42, z: 0.28, r: 0.05, m: 'fabric' })
      p.box(0.11, 0.09, 0.12, '#ffffff', { y: 0.38, z: 0.4, r: 0.03, m: 'fabric' })
      p.ball(0.022, '#17131f', { y: 0.405, z: 0.465, seg: 6 })
      for (const x of [-0.055, 0.055]) p.ball(0.016, '#17131f', { x, y: 0.46, z: 0.385, seg: 6 })
      for (const x of [-0.075, 0.075]) p.cone(0.045, 0.13, o, { x, y: 0.57, z: 0.27, seg: 4 })
      for (const x of [-0.07, 0.07]) for (const z of [-0.15, 0.16]) p.box(0.065, 0.15, 0.07, '#ffffff', { x, y: 0.075, z })
      p.box(0.2, 0.04, 0.2, '#c4304a', { y: 0.33, z: 0.24 })
    }, { ry: 0.5 })
    s.watcherIs({ skin: '#ffd9bb', hat: 'crown', hatColor: '#ffc83a', hair: 'bob', hairColor: '#e8e8f0', shirt: '#8a5ad0', dress: true, gown: true, sash: '#5a8ad8', pearls: true, gloves: '#ffffff', earrings: '#ffffff', voice: 1.15 }, { x: 0, z: -1.06, yaw: 0, sit: true })
    s.vars.butler = s.npc({ skin: '#f3cba4', hair: 'balding', hairColor: '#5a5a66', shirt: '#ffffff', jacket: '#17131f', bowtie: '#17131f', gloves: '#ffffff', pants: '#17131f', voice: 0.65 }, { x: -1.5, z: -1.75, yaw: 0.6, pose: 'hold' })
    s.second = s.vars.butler
    s.npc({ skin: '#6f452b', hat: 'bearskin', shirt: '#d42a2a', belt: '#ffffff', pants: '#17131f', voice: 0.7 }, { x: 2.35, z: -3.9, yaw: 0 })
    s.npc({ skin: '#6f452b', hat: 'bearskin', shirt: '#d42a2a', belt: '#ffffff', pants: '#17131f', voice: 0.7 }, { x: -2.35, z: -3.9, yaw: 0 })
    s.seatNpc(1, { hat: 'sun', hatColor: '#ffb8d0', shirt: '#ffb8d0', dress: true, pearls: true }, { pose: 'tea' })
    s.seatNpc(2, { hair: 'side', shirt: '#ffffff', jacket: '#22305a', sash: '#d42a2a' }, { pose: 'lap' })
  },
  tick(s, dt, t) {
    const c = s.parts.corgi
    const run = s.live === s.def.events.corgi
    s.vars.a = (s.vars.a ?? 0) + (run ? dt * 5 : 0)
    if (run) {
      c.position.set(Math.cos(s.vars.a) * 1.75, Math.abs(Math.sin(t * 16)) * 0.09, 0.3 + Math.sin(s.vars.a) * 1.75)
      c.rotation.y = -s.vars.a
    } else {
      const h = c.userData.home
      c.position.lerp(h.p, Math.min(1, dt * 3))
      c.rotation.y += (h.r.y - (c.rotation.y % 6.283)) * Math.min(1, dt * 4)
      c.rotation.z = Math.sin(t * 9) * 0.03
    }
    // The butler glides over in the trap.
    const b = s.vars.butler
    const to = s.trapOn ? { x: s.eye.x * 0.75 - 0.75, z: s.eye.z * 0.75 - 0.7 } : { x: b.home.x, z: b.home.z }
    b.root.position.x += (to.x - b.root.position.x) * Math.min(1, dt * 2.6)
    b.root.position.z += (to.z - b.root.position.z) * Math.min(1, dt * 2.6)
  },
  events: {
    kettle: { w: { pose: 'shocked', yaw: 1.2, face: 'shock' }, c: { pose: 'shocked', face: 'shock' }, tick: (s, dt) => Math.random() < dt * 12 && s.stage.fx.cloud({ x: 0.65, y: 1.05, z: 0.35 }, { n: 1, size: 0.2, color: '#ffffff', alpha: 0.7 }), say: '🫖 The kettle! THE KETTLE!' },
    fanfare: { w: { pose: 'wave', yaw: 0.9, face: 'happy', motion: 'wave' }, c: { pose: 'salute', face: 'focus' }, on: (s) => s.stage.fx.confetti({ x: 0, y: 3, z: -2 }, 22), say: '🎺 Oh, is that for ME?' },
    corgi: { w: { pose: 'cheer', yaw: -0.8, face: 'laugh' }, c: { face: 'laugh', pose: 'shocked' }, say: '🐕 BISCUIT! DOWN! DOWN BOY!' },
    sip: { w: { pose: 'tea', face: 'sleep', motion: 'sip' }, say: '☕ *very long sip*' },
    portrait: { w: { pose: 'hipsHands', yaw: 2.9, face: 'kiss' }, c: { n: 2, face: 'happy' }, say: '🖼️ We look MARVELLOUS.' },
  },
  trap: { w: { pose: 'point', face: 'sus' }, on: (s) => (s.vars.butler.act('nose', 99, { face: 'sniff', motion: 'sniff' }), s.vars.butler.lookAt(s.eye), s.say(s.vars.butler, '🧐 If I MAY, sir...', 2)), off: (s) => (s.vars.butler.actT = 0.01), say: '👑 Jeeves, INSPECT them.' },
}
