// 24. The Vault Heist: laser light, a giant steel door, and a sensor that hears everything.
import * as P from '../engine/props.js'
import { buildRoom } from '../engine/room.js'

const meter = (v, on) => (c, w, h) => {
  c.fillStyle = '#0a0e14'
  c.fillRect(0, 0, w, h)
  const n = 10
  for (let i = 0; i < n; i++) {
    c.fillStyle = i / n < v ? (i > 7 ? '#ff3a3a' : i > 5 ? '#ffc83a' : '#4aff8a') : '#1c2836'
    c.fillRect(w * 0.06 + i * w * 0.089, h * 0.42, w * 0.07, h * 0.46)
  }
  c.fillStyle = on ? '#ff5a5a' : '#8aa8c8'
  c.font = `900 ${h * 0.24}px Montserrat`
  c.fillText(on ? 'ARMED' : 'SOUND SENSOR', w * 0.06, h * 0.3, w * 0.88)
}
export default {
  id: 'heist',
  amb: 'machine',
  light: { sky: '#a8b8f0', ground: '#3a3a5a', hemi: 1.45, amb: 0.95, ambColor: '#98a8e0', sun: 2, sunColor: '#d8e4ff', sunPos: [3, 6, 2], sunAt: [0, 0, -1], shadow: 6, env: 0.6, bg: '#0c1024', fog: '#141a38', fogNear: 9, fogFar: 26, points: [{ color: '#ffc85a', power: 14, dist: 6, at: [0.4, 1.8, -3] }, { color: '#ff2a3a', power: 5, dist: 5, at: [-2.4, 1.6, -1] }], exposure: 1.12 },
  pools: [[0, -1.6, 2.4, 0.5]],
  seats: [
    { x: 0, z: 2.1, eye: 1.0, reach: 0.56, handY: 0.44 },
    { x: -2.1, z: 0.35, yaw: -0.5, eye: 1.0, reach: 0.56, handY: 0.44 },
    { x: 2.1, z: -0.3, yaw: 0.55, eye: 1.0, reach: 0.56, handY: 0.44 },
  ],
  watch: { pose: 'crossed', face: 'sus' },
  idles: [{ look: 0.8, dur: 1.4, face: 'sus' }, { look: -0.8, dur: 1.4, face: 'sus' }, { face: 'grit', motion: 'tremble', dur: 2 }, { motion: 'nod', dur: 1.2 }],
  lines: { sniff: ['👃 Tear gas?!', '🤢 Abort! ABORT!', '😷 That is NOT in the plan', '💰 Worth it. Maybe.'], angry: ['🚨 WHO IS THERE?!', '😠 I HEARD that!', '🔦 Come out! And... ew.'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 9, d: 9, h: 3.8, floor: { type: 'marble', a: '#3a4468', b: '#5a6a98', tile: 2 }, wall: '#4a5684', wallMat: 'gloss', low: '#2c3458', lowH: 0.9, lowMat: 'gloss', trim: '#8a9ad8', trimMat: 'metal', ceil: { type: 'plain', color: '#262e50' } })
    // The vault door: huge, round, bolted, slightly open with gold light behind.
    k.at(0.4, 1.75, -4.45, 0, () => {
      k.box(4, 3.4, 0.2, '#6a7498', { z: 0.02, m: 'metal', noShadow: true })
      k.cyl(1.62, 1.62, 0.28, '#3c4668', { z: 0.1, rx: Math.PI / 2, m: 'metal', seg: 44 })
      k.cyl(1.42, 1.5, 0.34, '#c8d0e4', { z: 0.24, rx: Math.PI / 2, m: 'metal', seg: 44 })
      k.cyl(1.08, 1.08, 0.38, '#a8b2cc', { z: 0.27, rx: Math.PI / 2, m: 'metal', seg: 44 })
      for (let i = 0; i < 16; i++) k.cyl(0.07, 0.07, 0.1, '#ffc83a', { x: Math.cos((i / 16) * 6.283) * 1.26, y: Math.sin((i / 16) * 6.283) * 1.26, z: 0.42, rx: Math.PI / 2, m: 'metal', seg: 10 })
    })
    k.part('wheel', 0.4, 1.75, -3.92, (p) => {
      p.ring(0.46, 0.05, '#ffc83a', { m: 'metal', seg: 30 })
      for (let i = 0; i < 3; i++) p.box(1.05, 0.06, 0.05, '#ffc83a', { rz: (i / 3) * Math.PI, m: 'metal' })
      p.cyl(0.13, 0.13, 0.14, '#ffd86a', { rx: Math.PI / 2, m: 'metal' })
    })
    // Deposit boxes, gold, cash, our gear.
    for (const sx of [-1, 1]) k.at(sx * 3.35, 0, -4.35, 0, () => {
      k.box(1.7, 3, 0.2, '#5a668c', { y: 1.5, m: 'metal' })
      for (let r = 0; r < 7; r++) for (let i = 0; i < 4; i++) (k.box(0.37, 0.37, 0.05, (r * 3 + i) % 7 ? '#98a4c4' : '#ffc83a', { x: -0.6 + i * 0.4, y: 0.3 + r * 0.4, z: 0.12, m: 'metal', r: 0.02, noShadow: true }), k.ball(0.02, '#ffc83a', { x: -0.48 + i * 0.4, y: 0.3 + r * 0.4, z: 0.155, m: 'metal', seg: 5, noShadow: true }))
    })
    const gold = (x, z, n) => { for (let l = 0; l < n; l++) for (let i = 0; i < n - l; i++) k.box(0.3, 0.1, 0.14, '#ffc52a', { x: x + i * 0.32 + l * 0.16, y: 0.36 + l * 0.105, z: z + (l % 2) * 0.03, m: 'metal', r: 0.022 }) }
    for (const [x, z, n] of [[-1.9, -2.9, 4], [2.1, -3, 3]]) (k.box(n * 0.36 + 0.2, 0.3, 0.6, '#5a4632', { x: x + (n - 1) * 0.16, y: 0.15, z, m: 'wood' }), gold(x, z, n), gold(x, z - 0.17, n))
    for (let i = 0; i < 7; i++) k.box(0.3, 0.09, 0.16, '#6ac878', { x: -0.95 + (i % 3) * 0.33, y: 0.05 + Math.floor(i / 3) * 0.095, z: 0.95, ry: i * 0.2, m: 'fabric' })
    k.at(0.95, 0, 0.75, 0.4, () => (k.box(0.66, 0.36, 0.34, '#22283c', { y: 0.18, r: 0.08, m: 'fabric' }), k.ring(0.13, 0.02, '#17131f', { y: 0.38, seg: 12 }), k.box(0.3, 0.05, 0.16, '#6ac878', { y: 0.37, rz: 0.2 })))
    k.part('drill', 0.7, 0.95, -3.2, (p) => (p.box(0.2, 0.24, 0.5, '#e0a01a', { m: 'gloss' }), p.cone(0.055, 0.44, '#c8d0e4', { z: -0.45, rx: -Math.PI / 2, m: 'metal' }), p.box(0.07, 0.24, 0.1, '#22283c', { y: -0.2, z: 0.1 })))
    k.at(0.7, 0, -3.1, 0, () => [0, 1, 2].forEach((i) => k.at(0, 0, 0, i * 2.09, () => k.cyl(0.02, 0.02, 0.9, '#22283c', { y: 0.42, z: 0.18, rx: -0.4, m: 'metal', seg: 6 }))))
    // Lasers, sensor screen, cameras.
    const beams = [[-4.4, 0.7, -2.2, 4.4, 1.5], [-4.4, 1.9, -1.5, 4.4, 0.9], [-4.4, 1.2, -2.8, 4.4, 2.3], [-4.4, 2.6, -2, 4.4, 2]]
    for (const [x1, y1, z, x2, y2] of beams) (k.cyl(0.011, 0.011, Math.hypot(x2 - x1, y2 - y1), '#ff2a4a', { x: 0, y: (y1 + y2) / 2, z, rz: Math.PI / 2 + Math.atan2(y2 - y1, x2 - x1), m: 'glow', glow: 1.6, seg: 5, noShadow: true }), k.box(0.1, 0.12, 0.12, '#17131f', { x: x1, y: y1, z }), k.box(0.1, 0.12, 0.12, '#17131f', { x: x2, y: y2, z }))
    k.at(-2.95, 2.75, -4.3, 0.2, () => (k.box(1.5, 0.62, 0.1, '#17131f', { m: 'gloss' }), k.picture(1.4, 0.52, meter(0.2), { z: 0.06, px: 170, name: 'meter' })))
    for (const sx of [-1, 1]) k.at(sx * 4.2, 3.35, -3.9, sx * -0.7, () => (k.box(0.16, 0.16, 0.36, '#dfe5ef', { rx: 0.35, m: 'gloss' }), k.cyl(0.05, 0.05, 0.05, '#17131f', { y: -0.07, z: 0.2, rx: Math.PI / 2 + 0.35 }), k.ball(0.02, '#ff2a2a', { y: 0.05, z: 0.18, m: 'glow', glow: 1.5, seg: 6 })))
    for (const [x, z] of [[-1.25, 1.15], [1.35, 1.35]]) k.at(x, 0, z, x, () => P.crate(k, { s: 0.55, color: '#7a6a5a' }))
    s.watcherIs({ skin: '#e8b88a', hat: 'police', hatColor: '#22305a', hair: 'short', shirt: '#6a9ad8', belt: '#17131f', badge: '#ffc83a', pants: '#22305a', moustache: '#4a2f1c', voice: 0.65, scale: 1.05 }, { x: -1.35, z: -1.9, yaw: 0.25 })
    s.vars.guard2 = s.npc({ skin: '#6f452b', hat: 'police', hatColor: '#22305a', hair: 'bun', hairColor: '#1c1410', shirt: '#6a9ad8', belt: '#17131f', badge: '#ffc83a', pants: '#22305a', voice: 1.1 }, { x: 2.85, z: -2.2, yaw: -0.5, pose: 'crossed' })
    s.second = s.vars.guard2
    const thief = { hat: 'beanie', hatColor: '#17131f', shirt: '#22283c', stripe: '#dfe5ef', pants: '#17131f', extra: (b) => b.box(0.42, 0.11, 0.02, 'head', '#17131f', { y: 0.27, z: 0.195 }), gloves: '#17131f' }
    s.vars.driller = s.npc({ ...thief, skin: '#f3cba4', voice: 0.9 }, { x: 0.72, y: -0.1, z: -2.55, yaw: Math.PI, pose: 'hold' })
    s.seatNpc(1, { ...thief, skin: '#c98f62', hat: undefined, hair: 'bun' }, { y: -0.16, sit: true, pose: 'zen', face: 'grit' })
    s.seatNpc(2, { ...thief, skin: '#ffd9bb' }, { y: -0.16, sit: true, pose: 'zen', face: 'grit' })
    s.vars.v = 0.2
  },
  tick(s, dt, t) {
    const loud = s.live && s.data.covers.find((c) => s.def.events[c.id] === s.live)?.kind === 'loud'
    const want = loud ? 0.95 : 0.18 + s.stage.fx.shake * 0.9
    s.vars.v += (want - s.vars.v) * Math.min(1, dt * 9)
    if ((s.vars.d = (s.vars.d ?? 0) - dt) < 0) (s.vars.d = 0.09, s.parts.meter.userData.redraw(meter(s.vars.v + Math.random() * 0.12, !loud)))
    s.parts.wheel.rotation.z = Math.sin(t * 0.4) * 0.4
    // Guards on patrol walk off while the event lasts.
    const go = s.live === s.def.events.patrol ? 1 : 0
    s.vars.p = (s.vars.p ?? 0) + (go - (s.vars.p ?? 0)) * Math.min(1, dt * 1.6)
    s.watcher.root.position.x = s.watcher.home.x - s.vars.p * 2.3
    s.parts.drill.rotation.x = s.live === s.def.events.drill ? Math.sin(t * 70) * 0.03 : 0
  },
  events: {
    drill: { w: { pose: 'shocked', yaw: -2, face: 'shock' }, on: (s) => s.vars.driller.act('hold', 9, { face: 'grit', motion: 'tremble' }), tick: (s, dt) => ((s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.35)), Math.random() < dt * 14 && s.stage.fx.confetti({ x: 0.6, y: 1, z: -3.7 }, 2)), say: '🎧 Great song, this one!' },
    alarmtest: { w: { pose: 'shocked', yaw: 1.8, face: 'angry' }, c: { pose: 'shocked', face: 'shock' }, tick: (s, dt, t) => (s.stage.points[1].intensity = Math.sin(t * 9) > 0 ? 34 : 2), off: (s) => (s.stage.points[1].intensity = 5), say: '🚨 IT IS A TEST! RELAX!' },
    donut: { w: { pose: 'tea', yaw: -1.4, face: 'happy', motion: 'sip' }, on: (s) => s.vars.guard2.act('tea', 9, { face: 'happy' }), say: '🍩 Ooh, sprinkles!' },
    patrol: { w: { pose: 'walk', yaw: -Math.PI / 2, motion: 'walk', face: 'neutral' }, on: (s) => s.vars.guard2.face_(2.5), off: (s) => s.vars.guard2.face_(s.vars.guard2.homeYaw), say: '🚶 Nothing here. Hum de dum...' },
  },
  trap: { w: { pose: 'point', face: 'sus' }, c: { face: 'grit', motion: 'tremble' }, say: '👂 Did you hear a... squeak?' },
}
