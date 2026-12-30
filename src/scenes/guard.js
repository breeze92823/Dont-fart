// 29. The Royal Guard: stand still, look serious, do not even think about it.
import * as P from '../engine/props.js'
import { buildRoom } from '../engine/room.js'

export default {
  id: 'guard',
  amb: 'street',
  light: { sky: '#e8f4ff', ground: '#c8b898', hemi: 2.1, amb: 1.2, sun: 2.8, sunColor: '#fff2d0', sunPos: [-5, 8, 4], sunAt: [0, 0, -1.5], shadow: 8, env: 0.35, bg: '#9ad4f8', fog: '#d8eefc', fogNear: 18, fogFar: 60, exposure: 1.03 },
  seats: [
    { x: 0, z: 2.2, standing: true, eye: 1.62, reach: 0.52 },
    { x: -1.9, z: 0.8, yaw: -0.4, standing: true, eye: 1.62, reach: 0.52 },
    { x: 1.95, z: 0.1, yaw: 0.45, standing: true, eye: 1.62, reach: 0.52 },
  ],
  watch: { pose: 'hipsHands', face: 'angry' },
  idles: [{ pose: 'photo', dur: 2.4, face: 'happy' }, { pose: 'wave', motion: 'wave', dur: 2, face: 'laugh' }, { pose: 'phone', dur: 3 }, { look: 0.8, dur: 1.6 }],
  lines: { sniff: ['👃 Is it the horse?', '🤢 Royal... gas?', '😷 Must. Not. Move.', '📸 Did he just...?'], angry: ['💂 WHAT WAS THAT, SOLDIER?!', '😡 TWENTY PUSH-UPS!', '🗣️ IN THE KING\'S YARD?!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 16, d: 14, h: 6, open: ['front', 'back', 'left', 'right'], floor: { type: 'concrete', a: '#d8c8a8', b: '#c0ae8c', tile: 3, open: true, w: 34, d: 28 } })
    for (let i = 0; i < 12; i++) k.box(0.05, 0.006, 26, '#b8a684', { x: -11 + i * 2, y: 0.004, r: 0, noShadow: true })
    // The palace front.
    k.at(0, 0, -8.2, 0, () => {
      k.box(19, 5.6, 0.8, '#f4e8d0', { y: 2.8, m: 'plaster' })
      k.box(19.4, 0.36, 1.1, '#ffffff', { y: 5.7, m: 'gloss' })
      k.box(19.2, 0.22, 1, '#ffffff', { y: 2.9, m: 'gloss' })
      k.cone(3.6, 1.5, '#ffffff', { y: 6.5, z: 0.1, s: [1, 1, 0.2], seg: 4, ry: Math.PI / 4, m: 'gloss' })
      for (let i = 0; i < 9; i++) for (const y of [1.45, 4.3]) {
        if (i === 4 && y < 2) continue
        k.box(1, 1.7, 0.1, '#ffffff', { x: -8 + i * 2, y, z: 0.42, m: 'gloss' })
        k.box(0.8, 1.5, 0.12, '#6ab0d8', { x: -8 + i * 2, y, z: 0.43, m: 'gloss' })
        k.box(0.06, 1.5, 0.14, '#ffffff', { x: -8 + i * 2, y, z: 0.435 })
        k.box(0.8, 0.06, 0.14, '#ffffff', { x: -8 + i * 2, y, z: 0.435 })
      }
      k.box(1.9, 2.6, 0.16, '#ffffff', { y: 1.3, z: 0.42, m: 'gloss' })
      k.box(1.5, 2.35, 0.2, '#7a3a24', { y: 1.17, z: 0.43, m: 'wood' })
      for (const x of [-3, -1.35, 1.35, 3]) k.cyl(0.19, 0.21, 5.4, '#ffffff', { x, y: 2.7, z: 0.72, m: 'gloss', seg: 14 })
      k.cyl(0.04, 0.05, 2.4, '#ffc83a', { y: 8.2, m: 'metal', seg: 8 })
    })
    k.part('flag', 0, 9, -8.2, (p) => (p.box(1.5, 0.3, 0.04, '#2f5fd0', { x: 0.78, y: 0.3, m: 'fabric' }), p.box(1.5, 0.3, 0.04, '#ffffff', { x: 0.78, m: 'fabric' }), p.box(1.5, 0.3, 0.04, '#e0322a', { x: 0.78, y: -0.3, m: 'fabric' })))
    // Golden gates, sentry boxes, cannons, lamp posts, flower beds.
    for (const sx of [-1, 1]) {
      k.at(sx * 3.2, 0, -4.4, 0, () => {
        k.box(1.1, 2.6, 1, '#22305a', { y: 1.3, m: 'gloss' })
        k.box(0.8, 2.2, 0.2, '#0e1428', { y: 1.12, z: 0.42 })
        k.cone(0.85, 0.6, '#22305a', { y: 2.9, seg: 4, ry: Math.PI / 4, m: 'gloss' })
        k.ball(0.09, '#ffc83a', { y: 3.24, m: 'metal' })
        for (const y of [0.12, 2.5]) k.box(1.16, 0.12, 1.06, '#ffffff', { y, m: 'gloss' })
      })
      for (let i = 0; i < 9; i++) (k.cyl(0.035, 0.035, 2.3, '#22242c', { x: sx * (4.4 + i * 0.42), y: 1.15, z: -4.9, m: 'metal', seg: 7 }), k.cone(0.06, 0.2, '#ffc83a', { x: sx * (4.4 + i * 0.42), y: 2.4, z: -4.9, m: 'metal', seg: 6 }))
      k.box(3.8, 0.08, 0.08, '#ffc83a', { x: sx * 6.1, y: 1.9, z: -4.9, m: 'metal' })
      k.at(sx * 5, 0, -1.6, sx * -0.35, () => {
        k.cyl(0.13, 0.19, 1.5, '#3a3f4c', { y: 0.72, z: 0.2, rx: Math.PI / 2 - 0.2, m: 'metal' })
        for (const x of [-0.32, 0.32]) (k.cyl(0.42, 0.42, 0.08, '#8a4a26', { x, y: 0.42, z: -0.1, rz: Math.PI / 2, m: 'wood', seg: 18 }), k.cyl(0.09, 0.09, 0.12, '#ffc83a', { x, y: 0.42, z: -0.1, rz: Math.PI / 2, m: 'metal' }))
        k.box(0.3, 0.12, 1.3, '#8a4a26', { y: 0.42, z: -0.5, rx: -0.2, m: 'wood' })
      })
      for (let i = 0; i < 8; i++) (k.at(sx * (2.4 + i * 0.5), 0, -6.6, i, () => P.bush(k, { r: 0.28, color: '#4f9a48' })), P.rose(k, sx * (2.4 + i * 0.5), 0.42, -6.35, ['#ff4a5a', '#ffffff', '#ffd23c'][i % 3], 0.09))
      k.at(sx * 6.4, 0, 0.8, 0, () => (k.cyl(0.05, 0.08, 2.8, '#22242c', { y: 1.4, m: 'metal', seg: 8 }), k.box(0.32, 0.42, 0.32, '#fff2c0', { y: 3, m: 'glow', glow: 0.9 }), k.cone(0.28, 0.24, '#22242c', { y: 3.33, seg: 4, ry: Math.PI / 4 })))
    }
    k.box(1.7, 0.012, 7.4, '#c4202b', { y: 0.008, z: -3.4, m: 'fabric', noShadow: true })
    // The horse.
    k.part('horse', 3.5, 0, -1.9, (p) => {
      const c = '#8a5230'
      p.box(0.5, 0.56, 1.25, c, { y: 1.12, r: 0.12, seg: 2 })
      p.box(0.27, 0.75, 0.36, c, { y: 1.62, z: 0.62, rx: 0.5, r: 0.08 })
      p.box(0.25, 0.27, 0.55, c, { y: 2, z: 0.92, rx: 0.25, r: 0.07 })
      p.box(0.23, 0.16, 0.12, '#e8d0b0', { y: 1.92, z: 1.18, rx: 0.25, r: 0.04 })
      for (const x of [-0.09, 0.09]) (p.cone(0.05, 0.16, c, { x, y: 2.2, z: 0.76, seg: 5 }), p.ball(0.03, '#17131f', { x: x * 1.4, y: 2.06, z: 0.95, seg: 7 }))
      p.box(0.09, 0.8, 0.16, '#2a1a14', { y: 1.78, z: 0.46, rx: 0.5 })
      p.box(0.1, 0.7, 0.12, '#2a1a14', { y: 1.02, z: -0.68, rx: 0.2 })
      for (const x of [-0.17, 0.17]) for (const z of [-0.45, 0.45]) (p.box(0.14, 0.9, 0.16, c, { x, y: 0.47, z }), p.box(0.16, 0.12, 0.18, '#2a1a14', { x, y: 0.06, z }))
      p.box(0.56, 0.1, 0.6, '#c4202b', { y: 1.42, r: 0.03, m: 'fabric' })
      p.box(0.53, 0.3, 0.5, '#ffc83a', { y: 1.28, r: 0.02, m: 'fabric' })
    }, { ry: -0.75 })
    k.part('hat', 3.05, 1.8, -0.75, (p) => p.box(0.34, 0.3, 0.34, '#16161c', { r: 0.09 }))
    const G = { hat: 'bearskin', shirt: '#d42a2a', belt: '#ffffff', collar: '#22305a', pants: '#17131f', gloves: '#ffffff' }
    s.watcherIs({ ...G, skin: '#e8a884', hat: 'police', hatColor: '#22305a', moustache: '#a34a24', badge: '#ffc83a', sash: '#ffc83a', voice: 0.55, scale: 1.08 }, { x: 0.35, z: -1.6, yaw: -0.08 })
    s.npc({ ...G, skin: '#6f452b', voice: 0.7 }, { x: -3.2, z: -3.75, yaw: 0 })
    s.vars.trumpet = s.npc({ ...G, skin: '#c98f62', voice: 0.7 }, { x: -1.35, z: -4.1, yaw: 0.2 })
    s.npc({ ...G, skin: '#ffd9bb', hair: 'bun', voice: 0.9 }, { x: 1.7, z: -4.2, yaw: -0.2 })
    const T = (x, z, yaw, o) => s.npc(o, { x, z, yaw })
    T(-3.5, -0.6, 1.1, { skin: '#ffd9bb', hat: 'sun', shirt: '#ff8ab0', shorts: true, hair: 'long', hairColor: '#e6c66a', voice: 1.4 })
    T(-4.3, -1.3, 1, { skin: '#c98f62', hat: 'cap', hatColor: '#3fae5a', shirt: '#ffffff', stripe: '#3fae5a', shorts: true, pack: '#ff8a3a', voice: 0.9 })
    s.second = s.crowd[3]
    s.seatNpc(1, { ...G })
    s.seatNpc(2, { ...G })
    s.seatNpc(0, { ...G })
  },
  tick(s, dt, t) {
    s.parts.flag.rotation.y = Math.sin(t * 1.4) * 0.3
    const eat = s.live === s.def.events.horse
    s.parts.horse.rotation.x = Math.sin(t * 0.9) * 0.012 + (eat ? Math.sin(t * 7) * 0.05 : 0)
    s.parts.hat.visible = eat
    if (eat) s.parts.hat.rotation.set(Math.sin(t * 8) * 0.3, t * 2, 0.4)
    const face = s.trapOn ? 1 : 0
    s.vars.n = (s.vars.n ?? 0) + (face - (s.vars.n ?? 0)) * Math.min(1, dt * 4)
    const w = s.watcher
    w.root.position.lerpVectors(w.home, s.vars.near ?? w.home, s.vars.n)
  },
  events: {
    band: { w: { pose: 'conduct', yaw: 2.8, face: 'sing', motion: 'conduct' }, c: { motion: 'bounce', face: 'happy' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.16)), say: '🥁 LEFT! RIGHT! LEFT! OTHER LEFT!' },
    cannon: { w: { pose: 'salute', yaw: 1.6, face: 'grit' }, c: { pose: 'shocked', face: 'shock' }, on: (s) => (s.stage.fx.bump(1.2, 6), [-1, 1].forEach((x) => s.stage.fx.cloud({ x: x * 4.8, y: 1.1, z: -0.5 }, { n: 6, size: 0.7, color: '#e8e8f0', life: 2.2 }))), say: '💥 HAPPY BIRTHDAY, SIR!' },
    selfie: { w: { pose: 'point', yaw: -1.3, face: 'angry' }, c: { pose: 'photo', face: 'happy' }, say: '📵 OFF the grass, madam!' },
    horse: { w: { pose: 'shocked', yaw: 1.6, face: 'shock' }, c: { n: 3, face: 'laugh', motion: 'laugh' }, say: '🐴 HAROLD! SPIT IT OUT!' },
  },
  trap: { w: { pose: 'hipsHands', face: 'angry' }, on: (s) => ((s.vars.near = s.watcher.home.clone().set(s.eye.x - Math.sin(s.def.seats[s.mySeat].yaw ?? 0) * 0.95, 0, s.eye.z - Math.cos(s.def.seats[s.mySeat].yaw ?? 0) * 0.95))), say: '😤 IS THAT A SMILE, SOLDIER?!' },
}
