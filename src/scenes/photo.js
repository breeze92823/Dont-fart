// 28. School Photo Day: a painted backdrop, thirty smiles, and a countdown.
import * as P from '../engine/props.js'
import { buildRoom, sign, wallClock } from '../engine/room.js'

export default {
  id: 'photo',
  amb: 'class',
  light: { sky: '#fff6ea', ground: '#d8b088', hemi: 2, amb: 1.25, sun: 2.4, sunColor: '#fff2d4', sunPos: [2.5, 7, -3], sunAt: [0, 0, 1], shadow: 6.5, env: 0.35, bg: '#ffe4c0', points: [{ color: '#ffffff', power: 0.01, dist: 14, at: [0, 2, -3.2] }], exposure: 1.03 },
  pools: [[0, 0, 3, 0.45]],
  seats: [
    { x: 0, z: 2.5, y: 0.35, eye: 1.55, standing: true, reach: 0.5 },
    { x: -1.75, z: 1.35, yaw: -0.3, eye: 1.55, standing: true, reach: 0.5 },
    { x: 1.75, z: 0.9, yaw: 0.35, eye: 1.55, standing: true, reach: 0.5 },
  ],
  watch: { pose: 'photo', face: 'focus' },
  idles: [{ face: 'laugh', motion: 'laugh', dur: 1.6 }, { pose: 'wave', motion: 'wave', dur: 1.8, face: 'happy' }, { face: 'grit', dur: 2 }, { look: 0.8, dur: 1.4, face: 'smirk' }, { pose: 'hipsHands', dur: 3 }],
  lines: { sniff: ['👃 Say... PEW!', '🤢 It was Kevin again!', '😷 My mum BUYS these!', '😝 Class of STINK'], angry: ['📸 That is your FACE FOREVER!', '😡 RETAKE!', '😠 I have 14 more classes!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 11, d: 10.5, h: 4.4, floor: { type: 'planks', a: '#e8b478', b: '#d09a5a', tile: 2.6 }, wall: '#ffe8c4', low: '#4a9ad8', lowH: 1.3, lowMat: 'gloss', trim: '#ffffff', ceil: { type: 'plain', color: '#fffaf0', lamps: [[-2.5, -1, 2, 0.5], [2.5, -1, 2, 0.5], [0, 2, 2, 0.5]] } })
    // School gym: court lines, wall bars, basket, banner, trophies.
    k.ring(1.7, 0.03, '#ffffff', { y: 0.012, z: -1.6, rx: Math.PI / 2, s: [1, 1, 0.1], seg: 44, noShadow: true })
    k.box(0.06, 0.006, 10, '#d84a3a', { x: -3.9, y: 0.006, r: 0, noShadow: true })
    k.box(0.06, 0.006, 10, '#d84a3a', { x: 3.9, y: 0.006, r: 0, noShadow: true })
    for (const sx of [-1, 1]) k.at(sx * 5.4, 0, -1.2, (-sx * Math.PI) / 2, () => {
      for (const x of [-1, 0, 1]) k.box(0.08, 2.9, 0.12, '#c98a4a', { x, y: 1.5, z: 0.08, m: 'wood' })
      for (let i = 0; i < 11; i++) k.cyl(0.025, 0.025, 2.1, '#e8b478', { y: 0.3 + i * 0.25, z: 0.14, rz: Math.PI / 2, m: 'wood', seg: 8 })
    })
    k.at(0, 3.35, -5.2, 0, () => (k.box(1.7, 1.05, 0.06, '#ffffff', { z: 0.05, m: 'gloss' }), k.box(0.6, 0.42, 0.07, '#e0463c', { y: -0.15, z: 0.052 }), k.box(0.52, 0.34, 0.075, '#ffffff', { y: -0.15, z: 0.053 }), k.ring(0.23, 0.02, '#ff6a2a', { y: -0.42, z: 0.32, rx: Math.PI / 2, m: 'gloss' }), [0, 1, 2, 3, 4, 5].forEach((i) => k.cyl(0.006, 0.006, 0.4, '#ffffff', { x: Math.cos(i * 1.047) * 0.17, y: -0.62, z: 0.32 + Math.sin(i * 1.047) * 0.17, seg: 4, noShadow: true }))))
    k.picture(3.2, 0.7, sign(['SCHOOL PHOTO DAY'], { bg: '#8a4ad8', fg: '#ffe45a', border: '#ffe45a' }), { x: -3.2, y: 3.2, z: -5.2, px: 130 })
    k.at(3.4, 3.2, -5.22, 0, () => wallClock(k, 0.32))
    // Studio: softboxes, reflector, camera on tripod, cables, prop box.
    k.at(0.05, 0, -2.4, 0, () => P.tripodCamera(k, { big: true, h: 1.2 }))
    for (const sx of [-1, 1]) k.at(sx * 2.5, 0, -2.6, sx * -0.5, () => {
      k.cyl(0.02, 0.02, 2.1, '#22242c', { y: 1.05, m: 'metal', seg: 8 })
      for (let i = 0; i < 3; i++) k.at(0, 0, 0, i * 2.09, () => k.cyl(0.014, 0.014, 0.7, '#22242c', { y: 0.22, z: 0.24, rx: 0.95, m: 'metal', seg: 6 }))
      k.box(1.05, 1.05, 0.26, '#22242c', { y: 2.2, rx: 0.2, r: 0.03 })
      k.box(0.95, 0.95, 0.02, '#fffdf0', { y: 2.175, z: 0.135, rx: 0.2, m: 'glow', glow: 1.15, r: 0 })
      k.cyl(0.3, 0.05, 0.4, '#ffffff', { x: sx * 0.75, y: 1.2, z: -0.6, rx: 0.8, m: 'fabric', open: true })
    })
    k.at(-1.75, 0, -3.5, 0.3, () => (k.box(0.9, 0.5, 0.6, '#e0463c', { y: 0.25, m: 'gloss' }), k.ball(0.16, '#ff8a2a', { x: -0.2, y: 0.58 }), k.cone(0.13, 0.4, '#8a4ad8', { x: 0.15, y: 0.66, rz: 0.3 }), k.box(0.36, 0.14, 0.03, '#17131f', { x: 0.1, y: 0.53, z: 0.2, rz: 0.4 })))
    k.part('bird', 0.42, 1.72, -1.9, (p) => (p.cyl(0.008, 0.008, 0.5, '#c98a4a', { y: -0.25, seg: 6 }), p.ball(0.08, '#ffe03a', { m: 'gloss' }), p.ball(0.05, '#ffe03a', { y: 0.085, z: 0.03 }), p.cone(0.02, 0.05, '#ff8a1f', { y: 0.085, z: 0.09, rx: Math.PI / 2, seg: 6 })))
    // Benches for three rows of classmates.
    k.box(6.2, 0.35, 0.8, '#c98a4a', { y: 0.17, z: 2.5, m: 'wood' })
    k.box(5.4, 0.3, 0.42, '#c98a4a', { y: 0.27, z: 0.32, m: 'wood' })
    s.watcherIs({ skin: '#e8b88a', hair: 'afro', hairColor: '#e0702a', hat: undefined, shirt: '#ff5a9a', vest: '#8a4ad8', bowtie: '#ffe45a', glasses: '#4ac8f0', pants: '#22305a', voice: 1.2 }, { x: -0.45, z: -2.65, yaw: 0.1 })
    s.vars.teacher = s.npc({ skin: '#f3cba4', hair: 'bun', hairColor: '#7a2f1c', shirt: '#ffffff', vest: '#c8545e', bowtie: '#c4202b', pants: '#6b2f3a', glasses: '#22242c', voice: 1.1 }, { x: 2.5, z: -1.2, yaw: -0.6, pose: 'hold' })
    s.second = s.vars.teacher
    const kid = (x, y, z, sit, o) => s.npc({ scale: 0.92, ...o }, { x, y, z, yaw: Math.PI, sit, pose: sit ? 'lap' : 'stand', face: 'happy' })
    kid(-1.35, -0.06, 0.4, true, { skin: '#ffd9a0', hat: 'cap', hatColor: '#d8262f', shirt: '#ffd21f', pants: '#2f6fd6', voice: 1.4 })
    kid(-0.45, -0.06, 0.4, true, { skin: '#6f452b', hair: 'tails', hairColor: '#1c1410', shirt: '#ffffff', voice: 1.6 })
    kid(0.5, -0.06, 0.4, true, { skin: '#c98f62', hair: 'spiky', hairColor: '#1c1410', shirt: '#3fae5a', voice: 1.3 })
    kid(-0.95, 0.35, 2.45, false, { skin: '#ffd9bb', hair: 'long', hairColor: '#e6c66a', shirt: '#24c0a8', voice: 1.5 })
    kid(0.95, 0.35, 2.45, false, { skin: '#f3cba4', hair: 'side', hairColor: '#7a4a24', shirt: '#2f6f9f', voice: 1.2 })
    s.seatNpc(1, { hair: 'bob', shirt: '#ff8a3a' }, { face: 'happy' })
    s.seatNpc(2, { hair: 'mohawk', hairColor: '#4ac86a', shirt: '#8a54c8' }, { face: 'happy' })
    for (const p of s.crowd) p.root.position.x += 0
  },
  tick(s, dt, t) {
    s.parts.bird.position.y = 1.72 + Math.abs(Math.sin(t * 2.2)) * 0.07
    s.parts.bird.rotation.z = Math.sin(t * 3) * 0.15
    const p = s.stage.points[0]
    p.intensity = Math.max(0.01, p.intensity - dt * 420)
  },
  events: {
    cheese: { w: { pose: 'cheer', face: 'laugh', motion: 'bounce', yaw: 0.9 }, c: { pose: 'cheer', face: 'laugh', motion: 'bounce' }, on: (s) => s.stage.fx.confetti({ x: 0, y: 2.4, z: -0.6 }, 24), say: '🧀 LOUDER! CHEEEESE!' },
    flash: { w: { pose: 'shocked', yaw: -1.3, face: 'dizzy' }, c: { pose: 'peek', face: 'dizzy' }, on: (s) => ((s.stage.points[0].intensity = 160), s.stage.fx.bump(0.7, 3), s.stage.fx.cloud({ x: 0.1, y: 1.6, z: -2.3 }, { n: 4, size: 0.5, color: '#d8d8e0' })), say: '💥 That was... a bit much.' },
    lens: { w: { pose: 'bow', yaw: -1.5, look: [0, 0.5], face: 'focus' }, say: '🔧 The BIG lens. Hold on...' },
    tie: { w: { pose: 'hold', yaw: 1.7, face: 'happy' }, on: (s) => s.vars.teacher.act('point', 9, { face: 'angry' }), say: '👔 There! Handsome!' },
  },
  trap: { w: { pose: 'photo', face: 'focus' }, c: { face: 'grit', pose: 'stand' }, tick: (s, dt) => (s.watcher.root.position.z += (-1.6 - s.watcher.root.position.z) * Math.min(1, dt * 2)), off: (s) => s.watcher.root.position.copy(s.watcher.home), say: '📸 NOBODY MOVE! 3... 2...' },
}
