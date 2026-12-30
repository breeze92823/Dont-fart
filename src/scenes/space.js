// 23. The Space Capsule: four astronauts, one air supply.
import * as P from '../engine/props.js'
import { buildRoom } from '../engine/room.js'

const earth = (t) => (c, w, h) => {
  c.fillStyle = '#04061a'
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#ffffff'
  for (let i = 0; i < 90; i++) c.fillRect((i * 97.3 + t * 2) % w, (i * 57.7) % h, i % 7 ? 2 : 3, i % 7 ? 2 : 3)
  const R = h * 0.62
  const x = w * 0.5
  const y = h * 0.98
  c.save()
  c.beginPath()
  c.arc(x, y, R, 0, 7)
  c.shadowColor = '#6ac8ff'
  c.shadowBlur = 40
  c.fillStyle = '#2a86e0'
  c.fill()
  c.shadowBlur = 0
  c.clip()
  c.fillStyle = '#4ab860'
  for (const [a, b, r] of [[-0.5, -0.6, 0.3], [-0.2, -0.35, 0.24], [0.35, -0.55, 0.32], [0.62, -0.2, 0.2], [-0.75, -0.15, 0.2]]) {
    const px = ((a + 1 + t * 0.012) % 2) - 1
    c.beginPath()
    c.ellipse(x + px * R, y + b * R, r * R, r * R * 0.6, a, 0, 7)
    c.fill()
  }
  c.fillStyle = 'rgba(255,255,255,.75)'
  for (let i = 0; i < 6; i++) (c.beginPath(), c.ellipse(x + (((i * 0.37 + t * 0.02) % 2) - 1) * R, y - (0.3 + (i % 3) * 0.2) * R, R * 0.2, R * 0.035, 0, 0, 7), c.fill())
  c.restore()
}
export default {
  id: 'space',
  amb: 'machine',
  light: { sky: '#e4f0ff', ground: '#6a7a9a', hemi: 1.6, amb: 1.05, ambColor: '#c8d8f4', sun: 2.4, sunColor: '#ffffff', sunPos: [3, 4.5, -4], sunAt: [0, 0.4, 1], shadow: 5, env: 0.55, bg: '#04061a', points: [{ color: '#5ab4ff', power: 12, dist: 6, at: [0, 1.6, -2.6] }], exposure: 1.06 },
  pools: [[0, 0, 2, 0.4]],
  seats: [
    { x: 0, z: 1.9, eye: 1.2, reach: 0.56 },
    { x: -1.35, z: 0.35, yaw: -0.3, eye: 1.2, reach: 0.56 },
    { x: 1.35, z: -0.4, yaw: 0.4, eye: 1.2, reach: 0.56 },
  ],
  watch: { pose: 'crossed', face: 'sus' },
  idles: [{ pose: 'hold', motion: 'type', dur: 3 }, { pose: 'relax', dur: 4, face: 'sleep' }, { look: 0.7, dur: 1.6 }, { motion: 'nod', dur: 1.5 }],
  lines: { sniff: ['👃 Houston... we have a problem', '🤢 It just FLOATS there!', '😷 Helmets ON!', '🧑‍🚀 One small fart for man...'], angry: ['🚀 There is NO window to open!', '😡 That was OUR oxygen!', '📡 Mission control HEARD that!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 5, d: 7.4, h: 2.9, floor: { type: 'metal', a: '#aab4c8', b: '#94a0b8', tile: 1.2 }, wall: '#e8edf5', wallMat: 'gloss', trim: '#5ab4ff', trimMat: 'glow', ceil: { type: 'plain', color: '#dfe6f0' } })
    // The big window with Earth, hexagon frame, consoles below.
    k.at(0, 1.72, -3.7, 0, () => {
      k.picture(3.6, 1.9, earth(0), { z: 0.03, px: 130, name: 'earth' })
      k.box(3.9, 0.16, 0.22, '#c8d0de', { y: 1, z: 0.08, m: 'metal' })
      k.box(3.9, 0.16, 0.22, '#c8d0de', { y: -1, z: 0.08, m: 'metal' })
      for (const x of [-1.85, -0.6, 0.6, 1.85]) k.box(0.12, 1.95, 0.16, '#c8d0de', { x, z: 0.08, m: 'metal' })
      for (const sx of [-1, 1]) k.box(0.7, 0.14, 0.16, '#c8d0de', { x: sx * 1.62, y: 0.76, z: 0.08, rz: -sx * 0.75, m: 'metal' })
    })
    k.at(0, 0, -3.1, 0, () => P.console_(k, { w: 3.4, h: 0.72, d: 0.6, color: '#c8d0de', seed: 6 }))
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 4; i++) k.at(sx * 2.4, 0, -2 + i * 1.45, (-sx * Math.PI) / 2, () => {
        k.box(1.25, 1.1, 0.16, '#f4f7fb', { y: 1.5, z: 0.04, r: 0.05, m: 'gloss' })
        k.box(1.25, 0.72, 0.2, '#dfe5ef', { y: 0.5, z: 0.05, r: 0.05, m: 'gloss' })
        k.box(0.9, 0.1, 0.02, ['#ff8a3a', '#5ab4ff'][i % 2], { y: 1.92, z: 0.125, m: 'glow', glow: 0.8 })
        for (let j = 0; j < 6; j++) k.box(0.1, 0.1, 0.02, ['#5cff9a', '#ffd23c', '#ff5a6a', '#5ab4ff'][(i + j) % 4], { x: -0.4 + (j % 3) * 0.16, y: 1.62 - Math.floor(j / 3) * 0.16, z: 0.13, m: 'glow', glow: 0.7 })
        k.box(0.32, 0.34, 0.02, '#17202c', { x: 0.3, y: 1.54, z: 0.125, m: 'gloss' })
        k.ring(0.1, 0.02, '#ff8a3a', { x: 0, y: 0.55, z: 0.16, m: 'gloss', seg: 12 })
      })
      P.pipe(k, [sx * 2.2, 2.7, -3.6], [sx * 2.2, 2.7, 3.6], { r: 0.06, color: '#ff8a3a', bands: 7 })
    }
    k.at(0, 0, 3.65, Math.PI, () => (k.cyl(0.85, 0.85, 0.12, '#c8d0de', { y: 1.35, rx: Math.PI / 2, m: 'metal', seg: 28 }), k.ring(0.42, 0.05, '#ff8a3a', { y: 1.35, z: 0.1, m: 'gloss' })))
    const pod = (c = '#3a4a6a') => (k.box(0.62, 0.14, 0.6, c, { y: 0.42, r: 0.05, m: 'fabric' }), k.box(0.6, 0.95, 0.16, c, { y: 0.86, z: 0.32, rx: 0.12, r: 0.06, m: 'fabric' }), k.box(0.7, 0.34, 0.5, '#c8d0de', { y: 0.17, m: 'metal' }), [-0.2, 0.2].forEach((x) => k.box(0.06, 0.8, 0.02, '#ff8a3a', { x, y: 0.85, z: 0.22, rx: 0.12 })))
    for (const [x, z, r] of [[0, 1.95, 0], [-1.35, 0.4, -0.3], [1.35, -0.35, 0.4], [-0.75, -1.6, 0]]) k.at(x, 0, z, r, () => pod())
    // Things that float.
    k.part('pen', 0.4, 1.5, -0.7, (p) => (p.cyl(0.014, 0.014, 0.17, '#2f86ff', { m: 'gloss', seg: 8 }), p.cone(0.014, 0.03, '#ffd23c', { y: 0.1, seg: 8 })))
    k.part('banana', -0.55, 1.72, -0.2, (p) => [0, 1, 2, 3].forEach((i) => p.cyl(0.028, 0.03, 0.07, '#ffd83a', { x: i * 0.05, y: Math.sin(i * 1.05) * 0.03, rz: 1.2 - i * 0.35 + 0.35, m: 'gloss', seg: 8 })))
    k.part('duck', 0.95, 1.95, 0.4, (p) => (p.ball(0.07, '#ffd21f', { s: [1, 0.8, 1.2], m: 'gloss' }), p.ball(0.045, '#ffd21f', { y: 0.075, z: 0.05, m: 'gloss' }), p.box(0.03, 0.015, 0.04, '#ff8a1f', { y: 0.07, z: 0.1 })))
    k.part('drops', -0.2, 1.35, 0.4, (p) => [[0, 0, 0.03], [0.09, 0.05, 0.02], [-0.07, 0.08, 0.016]].forEach(([x, y, r]) => p.ball(r, '#8ad8ff', { x, y, m: 'gloss', seg: 8 })))
    const suit = { shirt: '#f4f6fa', sleeve: '#f4f6fa', pants: '#f4f6fa', belt: '#ff8a3a', cuff: '#ff8a3a', pack: '#dfe5ef', shoes: '#8a94a8', gloves: '#c8d0de' }
    s.watcherIs({ ...suit, skin: '#c98f62', hair: 'bun', hairColor: '#1c1410', badge: '#5ab4ff', voice: 1.05 }, { x: 0.62, y: 0.1, z: -1.75, yaw: -0.15 })
    s.vars.tim = s.npc({ ...suit, skin: '#f3cba4', hair: 'spiky', hairColor: '#c9973f', badge: '#ffd23c', voice: 0.9 }, { x: -0.75, z: -1.62, yaw: Math.PI, sit: true, pose: 'hold' })
    s.vars.floaty = s.npc({ ...suit, skin: '#6f452b', hat: 'helmet', hatColor: '#ffffff', badge: '#ff5a6a', voice: 0.8 }, { x: 1.7, y: 0.75, z: -2.1, yaw: -0.7, pose: 'relax' })
    s.second = s.vars.tim
    s.seatNpc(1, { ...suit, hair: 'side' }, { pose: 'lap' })
    s.seatNpc(2, { ...suit, hair: 'long' }, { pose: 'lap' })
  },
  tick(s, dt, t) {
    ;['pen', 'banana', 'duck', 'drops'].forEach((n, i) => {
      const p = s.parts[n]
      const h = p.userData.home.p
      const kick = s.vars.kick ?? 0
      p.position.set(h.x + Math.sin(t * 0.4 + i * 2) * 0.22 + kick * Math.sin(i * 3) * 0.5, h.y + Math.sin(t * 0.6 + i) * 0.13, h.z + Math.cos(t * 0.33 + i) * 0.2 + kick * 0.6)
      p.rotation.set(t * 0.3 + i, t * 0.5, t * 0.2)
    })
    s.vars.kick = Math.max(0, (s.vars.kick ?? 0) - dt * 0.5)
    const f = s.vars.floaty
    f.root.position.y = 0.75 + Math.sin(t * 0.7) * 0.14
    f.root.rotation.z = Math.sin(t * 0.4) * 0.35
    s.watcher.root.position.y = 0.1 + Math.sin(t * 0.9) * 0.04
    if ((s.vars.d = (s.vars.d ?? 0) - dt) < 0) (s.vars.d = 0.2, s.parts.earth.userData.redraw(earth(t)))
  },
  events: {
    thrusters: { w: { pose: 'cheer', yaw: 2.6, face: 'shock' }, c: { pose: 'shocked', face: 'shock' }, tick: (s) => ((s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.5)), (s.vars.kick = 1)), say: '🚀 BURN BURN BURN!' },
    static: { w: { pose: 'call', yaw: 1.8, face: 'angry' }, c: { n: 2, face: 'shock' }, say: '📻 HOUSTON? YOU ARE BREAKING UP!' },
    earth: { w: { pose: 'hipsHands', yaw: 3, face: 'happy' }, c: { face: 'happy' }, say: '🌍 I can see my house!' },
    float: { w: { pose: 'board', yaw: 1.4, look: [0, -0.4], face: 'focus', motion: 'board' }, tick: (s, dt, t) => (s.parts.pen.position.y += Math.sin(t * 3) * 0.2), say: '🖊️ Come HERE, you little...' },
  },
  trap: { w: { pose: 'nose', face: 'sniff', motion: 'sniff' }, c: { n: 2, pose: 'nose', face: 'sniff' }, say: '🫧 Is that from TUESDAY?!' },
}
