// 25. The Haunted House: candle light, cobwebs, and a ghost with a very good nose.
import * as P from '../engine/props.js'
import { buildRoom, wallWindow, windowSky } from '../engine/room.js'

const stormy = (flash) => (c, w, h) => {
  windowSky(c, w, h, flash ? { top: '#c8d0ff', bottom: '#ffffff', land: '#4a4a6a' } : { top: '#141034', bottom: '#3a2a6a', land: '#0c0a1c', night: true })
  c.strokeStyle = flash ? '#17131f' : '#0a0818'
  c.lineWidth = 7
  c.beginPath()
  c.moveTo(w * 0.8, h)
  c.lineTo(w * 0.74, h * 0.5)
  c.lineTo(w * 0.52, h * 0.3)
  c.moveTo(w * 0.75, h * 0.55)
  c.lineTo(w * 0.95, h * 0.25)
  c.stroke()
}
export default {
  id: 'haunted',
  amb: 'spooky',
  light: { sky: '#8a80e0', ground: '#4a3040', hemi: 1.35, amb: 0.95, ambColor: '#8a78c8', sun: 1.3, sunColor: '#a8b4ff', sunPos: [-5, 6, -1], sunAt: [0, 0, 0], shadow: 6.5, env: 0.25, bg: '#120c24', fog: '#1c1436', fogNear: 8, fogFar: 24, points: [{ color: '#ff9a4a', power: 15, dist: 6.5, at: [0, 1.5, 0.7] }, { color: '#7affc8', power: 9, dist: 5, at: [0.8, 1.8, -2.2] }], exposure: 1.16 },
  pools: [[0, 0.8, 2.6, 0.5]],
  seats: [
    { x: 0, z: 2.35, eye: 1.24, table: 0.76, reach: 0.62 },
    { x: -1.65, z: 0.85, yaw: -1, eye: 1.24, table: 0.76, reach: 0.62 },
    { x: 1.65, z: 0.35, yaw: 0.95, eye: 1.24, table: 0.76, reach: 0.62 },
  ],
  watch: { pose: { armL: [-1.35, 0, 0.1], armR: [-1.35, 0, -0.1], foreL: [0.35, 0, 0], foreR: [0.35, 0, 0] }, face: 'sus' },
  idles: [{ face: 'shock', motion: 'tremble', dur: 2.5 }, { pose: 'shocked', face: 'shock', dur: 1.5, motion: 'tremble' }, { look: 0.8, dur: 1.2, face: 'shock' }, { look: -0.8, dur: 1.2, face: 'shock' }],
  lines: { sniff: ['👃 Something DIED in here', '🤢 It is the curse!', '😷 Even the bats left', '🎃 Boo-gas!'], angry: ['👻 WHOOOO DID THAAAAT?!', '💀 I am DEAD and I smelled it!', '👻 GET OOOOUT!'], laugh: ['😨 heh... heh...', '😅 Just the wind!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 8.8, d: 9.2, h: 4, floor: { type: 'planks', a: '#6a4a4a', b: '#4a3238', tile: 2.2 }, wall: '#5a3f7a', wallMat: 'fabric', low: '#3a2430', lowH: 1.1, trim: '#6a4a3a', trimMat: 'wood', ceil: { type: 'beams', color: '#3a2a4a', beam: '#2a1a22', n: 4 } })
    k.box(3.4, 0.012, 4.4, '#7a1a3a', { y: 0.008, z: 0.8, m: 'fabric', noShadow: true })
    // Fireplace with green embers, portrait whose eyes follow you, tall clock, coffin shelf.
    k.at(-1.5, 0, -4.5, 0, () => {
      k.box(2.3, 1.45, 0.5, '#4a4458', { y: 0.72 })
      k.box(1.25, 0.95, 0.3, '#0c0814', { y: 0.5, z: 0.14 })
      k.box(2.6, 0.14, 0.7, '#5a3a2a', { y: 1.5, z: 0.05, m: 'wood' })
      for (let i = 0; i < 5; i++) k.cone(0.1 + (i % 2) * 0.05, 0.42 + (i % 3) * 0.12, i % 2 ? '#7affb0' : '#3ad88a', { x: -0.4 + i * 0.2, y: 0.3, z: 0.24, m: 'glow', glow: 1.2, seg: 6 })
      for (const x of [-0.95, 0.95]) k.at(x, 1.57, 0.1, 0, () => P.candle(k, { h: 0.24, holder: '#8a7a5a' }))
      k.at(0, 1.57, 0.1, 0, () => (k.box(0.2, 0.19, 0.2, '#f0ead8', { y: 0.12, r: 0.04 }), k.box(0.13, 0.07, 0.15, '#f0ead8', { y: 0.03, z: 0.015 }), [-0.045, 0.045].forEach((x) => k.ball(0.03, '#17131f', { x, y: 0.13, z: 0.092, seg: 7 }))))
    })
    k.at(-1.5, 2.75, -4.55, 0, () => P.frame(k, 1.15, 1.45, (c, w, h) => {
      c.fillStyle = '#241a30'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#5a1a2a'
      c.fillRect(w * 0.16, h * 0.62, w * 0.68, h * 0.4)
      c.fillStyle = '#b8c8a8'
      c.fillRect(w * 0.29, h * 0.24, w * 0.42, h * 0.4)
      c.fillStyle = '#17131f'
      c.fillRect(w * 0.26, h * 0.16, w * 0.48, h * 0.12)
      c.fillRect(w * 0.44, h * 0.26, w * 0.12, h * 0.05)
      c.fillStyle = '#ffd84a'
      for (const x of [0.4, 0.6]) (c.beginPath(), c.arc(w * x, h * 0.41, w * 0.06, 0, 7), c.fill())
      c.fillStyle = '#17131f'
      for (const x of [0.4, 0.6]) (c.beginPath(), c.arc(w * x, h * 0.42, w * 0.025, 0, 7), c.fill())
      c.fillRect(w * 0.4, h * 0.54, w * 0.2, h * 0.014)
    }, { color: '#8a6a3a' }))
    k.at(1.35, 0, -4.35, 0, () => {
      k.box(0.7, 2.6, 0.42, '#3a2018', { y: 1.3, m: 'wood' })
      k.cone(0.5, 0.35, '#3a2018', { y: 2.75, m: 'wood', seg: 4, ry: Math.PI / 4 })
      k.cyl(0.24, 0.24, 0.03, '#f0e4c0', { y: 2.12, z: 0.22, rx: Math.PI / 2, seg: 22 })
      k.box(0.02, 0.17, 0.01, '#17131f', { y: 2.18, z: 0.24, r: 0 })
      k.box(0.13, 0.02, 0.01, '#17131f', { x: 0.05, y: 2.12, z: 0.24, r: 0 })
      k.box(0.34, 1.1, 0.02, '#1c1018', { y: 1.15, z: 0.215 })
      k.cyl(0.09, 0.09, 0.02, '#d8a83a', { y: 0.8, z: 0.23, rx: Math.PI / 2, m: 'metal' })
    })
    for (const z of [-2.2, 1.4]) k.at(-4.4, 2.1, z, Math.PI / 2, () => wallWindow(k, 1.3, 2.1, { frame: '#3a2430', cross: true, paint: stormy(false), curtain: '#4a1a3a', rod: '#5a4a3a', name: z < 0 ? 'win' : undefined }))
    k.part('door', 4.36, 0, -1.65, (p) => (p.box(0.09, 2.3, 1.1, '#4a2a22', { y: 1.15, z: 0.55, m: 'wood' }), p.box(0.03, 0.8, 0.7, '#5a342a', { x: -0.05, y: 0.62, z: 0.55, m: 'wood' }), p.box(0.03, 0.8, 0.7, '#5a342a', { x: -0.05, y: 1.65, z: 0.55, m: 'wood' }), p.ball(0.05, '#d8a83a', { x: -0.09, y: 1.12, z: 0.95, m: 'metal' })))
    k.box(0.05, 2.35, 1.14, '#07050c', { x: 4.38, y: 1.17, z: -1.1 })
    // Cobwebs, pumpkins, chairs, a round séance table.
    for (const [x, y, z, r] of [[-4.2, 3.7, -4.4, 0.8], [4.2, 3.7, -4.4, -0.8]]) k.at(x, y, z, r, () => {
      for (let i = 0; i < 5; i++) k.box(1.5, 0.008, 0.008, '#c8c0e0', { x: 0.55 * Math.cos(i * 0.36), y: -0.55 * Math.sin(i * 0.36), rz: -i * 0.36, r: 0, noShadow: true })
      for (let j = 1; j < 4; j++) k.ring(0.35 * j, 0.005, '#c8c0e0', { arc: Math.PI / 2, rz: -Math.PI / 2, seg: 8, noShadow: true })
    })
    const pumpkin = (x, z, r, a) => k.at(x, 0, z, a, () => {
      for (let i = 0; i < 6; i++) k.ball(r * 0.62, i % 2 ? '#ff8a1f' : '#f07a14', { x: Math.cos(i * 1.047) * r * 0.45, y: r * 0.72, z: Math.sin(i * 1.047) * r * 0.45, s: [1, 1.18, 1], seg: 9 })
      k.cyl(0.03, 0.05, 0.13, '#4a7a3a', { y: r * 1.5, seg: 6 })
      for (const sx of [-0.35, 0.35]) k.box(r * 0.3, r * 0.26, 0.04, '#ffe45a', { x: sx * r, y: r * 0.95, z: r * 0.98, m: 'glow', glow: 1.3, r: 0 })
      k.box(r * 0.9, r * 0.2, 0.04, '#ffe45a', { y: r * 0.5, z: r * 1.0, m: 'glow', glow: 1.3, r: 0 })
    })
    pumpkin(-3.3, -3.2, 0.34, 0.5)
    pumpkin(2.6, -3.6, 0.42, -0.3)
    pumpkin(3.6, 1.9, 0.3, -1.2)
    k.at(0, 0, 0.75, 0, () => {
      P.roundTable(k, { r: 1.05, cloth: '#4a2a6a', skirt: 0.55 })
      k.cyl(1.07, 1.07, 0.02, '#d8a83a', { y: 0.735, m: 'metal', seg: 36, open: true, noShadow: true })
      k.at(0, 0.745, -0.1, 0, () => (k.cyl(0.1, 0.13, 0.07, '#d8a83a', { y: 0.035, m: 'metal' }), k.ball(0.17, '#a8f0ff', { y: 0.22, m: 'gloss', seg: 20 }), k.ball(0.1, '#e8ffff', { y: 0.22, m: 'glow', glow: 0.9 })))
      for (const [x, z] of [[-0.55, 0.3], [0.55, 0.35], [0.5, -0.5], [-0.55, -0.45]]) k.at(x, 0.745, z, 0, () => P.candle(k, { h: 0.12 + Math.abs(x + z) * 0.1 }))
    })
    for (const [x, z, r] of [[0, 2.45, 0], [-1.72, 0.88, -1.1], [1.72, 0.38, 1.1], [-0.9, -0.95, 2.6]]) k.at(x, 0, z, r, () => P.fancyChair(k, { wood: '#3a2018', cushion: '#5a2a6a' }))
    k.at(0, 3, -0.4, 0, () => P.chandelier(k, { arms: 6, r: 0.7, drop: 0.6, color: '#6a5a4a' }))
    // The ghost: pale, legless, floating.
    s.watcherIs({ skin: '#e8fff8', shirt: '#d8fff0', dress: true, gown: true, pants: '#d8fff0', shoes: '#d8fff0', hair: 'long', hairColor: '#b8f0e0', voice: 0.6, scale: 1.1 }, { x: 0.95, y: 0.35, z: -2.1, yaw: -0.2 })
    s.npc({ skin: '#f3cba4', hat: 'cap', hatColor: '#3f9a4a', hair: 'short', shirt: '#3f9a4a', voice: 1.1, face: 'shock' }, { x: -0.88, z: -0.9, yaw: 0.45, sit: true })
    s.vars.medium = s.npc({ skin: '#c98f62', hair: 'afro', hairColor: '#4a1a5a', shirt: '#7a2a9a', dress: true, earrings: '#ffd23c', pearls: true, voice: 1.25 }, { x: -2.6, z: -2.3, yaw: 0.6, pose: 'conduct' })
    s.second = s.vars.medium
    s.seatNpc(1, { hair: 'tails', shirt: '#ffb45a' }, { pose: 'lap', face: 'shock' })
    s.seatNpc(2, { hair: 'spiky', shirt: '#4a9ad8' }, { pose: 'lap', face: 'shock' })
    // Bats.
    for (let i = 0; i < 4; i++) k.part(`bat${i}`, 0, 3, -2, (p) => (p.ball(0.06, '#1c1428', { seg: 7 }), [-1, 1].forEach((x) => p.box(0.22, 0.012, 0.13, '#2a1c3c', { x: x * 0.14, rz: x * 0.35, r: 0 })), [-0.025, 0.025].forEach((x) => p.ball(0.012, '#ff5a5a', { x, y: 0.02, z: 0.05, m: 'glow', seg: 5 }))))
  },
  tick(s, dt, t) {
    const g = s.watcher
    const inWall = s.live === s.def.events.wall
    s.vars.w = (s.vars.w ?? 0) + ((inWall ? 1 : 0) - (s.vars.w ?? 0)) * Math.min(1, dt * 3)
    const near = s.trapOn ? 1 : 0
    s.vars.nr = (s.vars.nr ?? 0) + (near - (s.vars.nr ?? 0)) * Math.min(1, dt * 2.4)
    const n = s.vars.nr
    g.root.position.set(g.home.x + (s.eye.x * 0.6 + 0.5 - g.home.x) * n, 0.35 + Math.sin(t * 1.7) * 0.09, g.home.z - s.vars.w * 2.2 + (s.eye.z - 1.7 - g.home.z) * n)
    g.root.rotation.z = Math.sin(t * 1.1) * 0.06
    s.stage.points[1].position.copy(g.root.position).setY(1.8)
    s.stage.points[0].intensity = 15 + Math.sin(t * 11) * 1.6 + Math.sin(t * 6.1) * 1.4
    const wild = s.live === s.def.events.bats
    for (let i = 0; i < 4; i++) {
      const b = s.parts[`bat${i}`]
      const a = t * (wild ? 3.4 : 0.9) + i * 1.57
      b.position.set(Math.cos(a) * (1.6 + i * 0.35), (wild ? 2.1 : 3.1) + Math.sin(t * 2 + i) * 0.25, -1.4 + Math.sin(a) * (1.3 + i * 0.2))
      b.rotation.set(0, -a, Math.sin(t * (wild ? 26 : 13) + i) * 0.5)
    }
    s.move('door', { ry: s.live === s.def.events.door ? -Math.abs(Math.sin(t * 2.6)) * 1.3 : -0.12 }, 9, dt)
  },
  events: {
    thunder: { w: { pose: 'shocked', face: 'shock' }, c: { pose: 'shocked', face: 'shock', motion: 'tremble' }, tick: (s, dt, t) => (s.stage.hemi.intensity = 1.35 + (Math.sin(t * 31) > 0.7 ? 5 : 0)), on: (s) => s.parts.win.userData.redraw(stormy(true)), off: (s) => ((s.stage.hemi.intensity = 1.35), s.parts.win.userData.redraw(stormy(false))), say: '👻 EEK! Thunder!' },
    door: { w: { pose: 'point', yaw: 1.4, face: 'shock' }, c: { pose: 'shocked', face: 'shock' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.26)), say: '🚪 WHO left that open?!' },
    wall: { w: { pose: 'hold', yaw: Math.PI, face: 'happy' }, c: { face: 'shock' }, say: '🧱 One moooment... I am stuck.' },
    bats: { w: { pose: 'cheer', yaw: -1.2, face: 'laugh', motion: 'bounce' }, c: { n: 2, pose: 'peek', face: 'shock' }, say: '🦇 Bruce! Get back here!' },
  },
  trap: { w: { pose: 'nose', face: 'sniff', motion: 'sniff' }, c: { face: 'shock', motion: 'tremble' }, say: '👃 I smeeeell... FEAR. And beans.' },
}
