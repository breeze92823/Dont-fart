// 17. The Opera: a private box, a famous critic, and music that stops without warning.
import * as P from '../engine/props.js'
import { buildRoom } from '../engine/room.js'

export default {
  id: 'opera',
  amb: 'dinner',
  light: { sky: '#ffce9a', ground: '#6a2028', hemi: 1.5, amb: 1.05, ambColor: '#ffb88a', sun: 1.6, sunColor: '#ffdca0', sunPos: [2, 7, 3], sunAt: [0, 0, -3], shadow: 8, env: 0.45, bg: '#3a0c14', fog: '#4a1218', fogNear: 13, fogFar: 34, points: [{ color: '#ffe0a0', power: 46, dist: 13, at: [0, 3.6, -7] }, { color: '#ffae5a', power: 6, dist: 6, at: [0, 2.6, 1.2] }], exposure: 1.1 },
  seats: [
    { x: 0, z: 1.9, eye: 1.3, reach: 0.55 },
    { x: -1.3, z: 0.75, yaw: -0.2, eye: 1.3, reach: 0.55 },
    { x: 1.55, z: 0.1, yaw: 0.24, eye: 1.3, reach: 0.55 },
  ],
  watch: { pose: 'crossed', face: 'sus' },
  idles: [{ pose: 'binoculars', dur: 3 }, { face: 'cry', motion: 'sob', dur: 2.4 }, { face: 'sleep', dur: 3.5 }, { motion: 'nod', dur: 2, face: 'happy' }],
  lines: { sniff: ['👃 Such... texture', '🤢 The tenor is ripe', '😷 *faints elegantly*', '🎭 A tragedy!'], angry: ['🎭 ZERO STARS!', '😠 The AUDACITY!', '✍️ "Foul. Simply foul."'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 14, d: 15, h: 7, open: ['front', 'back'], floor: { type: 'carpet', a: '#7a1420', b: '#5a0c16', tile: 2.4 }, wall: '#7a1420', wallMat: 'fabric', trim: '#e0a83a', trimMat: 'metal', ceil: { type: 'plain', color: '#8a2a2a' } })
    // Stage with proscenium, curtains and a painted castle.
    k.at(0, 0, -6.6, 0, () => {
      k.box(11, 0.9, 3.6, '#6b351a', { y: -0.1, z: -0.4, m: 'wood' })
      k.picture(9.4, 4.6, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, '#22206a')
        g.addColorStop(1, '#f08a5a')
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#ffeebb'
        c.beginPath()
        c.arc(w * 0.72, h * 0.32, h * 0.12, 0, 7)
        c.fill()
        c.fillStyle = '#3a2050'
        for (const [x, bw, bh] of [[0.22, 0.09, 0.5], [0.3, 0.16, 0.34], [0.45, 0.08, 0.6]]) (c.fillRect(w * x, h * (0.86 - bh), w * bw, h * bh), c.beginPath(), c.moveTo(w * (x - 0.01), h * (0.86 - bh)), c.lineTo(w * (x + bw / 2), h * (0.74 - bh)), c.lineTo(w * (x + bw + 0.01), h * (0.86 - bh)), c.fill())
        c.fillStyle = '#2a4a3a'
        c.beginPath()
        c.ellipse(w * 0.4, h * 1.05, w * 0.7, h * 0.26, 0, 0, 7)
        c.fill()
      }, { y: 2.65, z: -2, px: 70 })
      for (const sx of [-1, 1]) {
        k.box(0.7, 6, 0.6, '#e0a83a', { x: sx * 5.1, y: 3, z: 1.2, m: 'metal' })
        for (let i = 0; i < 8; i++) k.cyl(0.2, 0.24, 5.4, i % 2 ? '#c4162e' : '#a01026', { x: sx * (3.35 + i * 0.22), y: 3, z: 0.9 + (i % 2) * 0.14, m: 'fabric', seg: 8 })
        for (let i = 0; i < 4; i++) k.at(sx * 5.1, 1.2 + i * 1.3, 1.55, 0, () => P.rose(k, 0, 0, 0, '#ffd66a', 0.14))
      }
      k.box(10.9, 0.8, 0.7, '#e0a83a', { y: 5.9, z: 1.2, m: 'metal' })
      for (let i = 0; i < 9; i++) k.ball(0.62, i % 2 ? '#c4162e' : '#a01026', { x: -4 + i, y: 5.45, z: 1.25, cut: 0.5, rx: Math.PI, m: 'fabric', seg: 12 })
      for (let i = 0; i < 16; i++) k.ball(0.06, '#ffeeb0', { x: -4.4 + i * 0.587, y: 0.42, z: 1.35, m: 'glow', glow: 1.4, seg: 6 })
    })
    // Orchestra pit rail and golden balconies on both sides.
    k.box(9.6, 0.5, 0.14, '#6b351a', { y: 0.05, z: -4.2, m: 'wood' })
    for (const sx of [-1, 1]) for (let f = 0; f < 2; f++) for (let i = 0; i < 3; i++) k.at(sx * 6.1, 1.2 + f * 2.3, -4.6 + i * 2.6, 0, () => {
      k.cyl(1.1, 0.8, 0.85, '#f0dcb0', { m: 'gloss', seg: 18 })
      k.cyl(1.16, 1.16, 0.1, '#e0a83a', { y: 0.45, m: 'metal', seg: 18 })
      k.cyl(1.13, 1.0, 0.1, '#e0a83a', { y: 0.05, m: 'metal', seg: 18 })
      for (const z of [-0.4, 0.3]) (k.box(0.26, 0.26, 0.26, ['#f3cba4', '#6f452b', '#c98f62'][(i + f) % 3], { x: -sx * 0.3, y: 0.95, z }), k.box(0.32, 0.4, 0.3, ['#22305a', '#8a54c8', '#2f8f5a'][(i + f + (z > 0 ? 1 : 0)) % 3], { x: -sx * 0.3, y: 0.62, z }), k.box(0.3, 0.1, 0.3, ['#2b1b12', '#c9973f'][(i + f) % 2], { x: -sx * 0.3, y: 1.09, z }))
    })
    k.at(0, 5.6, -1.6, 0, () => P.chandelier(k, { arms: 10, r: 1.15, drop: 1.2, color: '#ffc85a' }))
    // Our box: velvet rail, chairs, programme.
    k.box(4.9, 0.72, 0.3, '#a01026', { y: 0.36, z: -1.25, m: 'fabric', r: 0.05 })
    k.box(5.1, 0.12, 0.44, '#e0a83a', { y: 0.76, z: -1.25, m: 'metal', r: 0.04 })
    for (const [x, z] of [[0, 1.9], [-1.3, 0.75], [1.55, 0.1], [-1.05, -0.35], [0.95, -0.35]]) k.at(x, 0, z + 0.06, 0, () => P.fancyChair(k, { wood: '#e0a83a', cushion: '#c4162e' }))
    // The singer, the conductor, the critic beside me, turned my way.
    s.vars.diva = s.npc({ skin: '#ffd9bb', hat: 'helmet', hatColor: '#ffc83a', hair: 'long', hairColor: '#f0c84a', shirt: '#8ab8f0', dress: true, gown: true, sash: '#ffc83a', voice: 1.4, scale: 1.25 }, { x: 0.35, y: 0.35, z: -6.4, yaw: 0, pose: 'conduct' })
    s.vars.tenor = s.npc({ skin: '#c98f62', hair: 'side', hairColor: '#1c1410', shirt: '#2f6a4a', sash: '#c4202b', beard: '#1c1410', voice: 0.6, scale: 1.15 }, { x: -1.6, y: 0.35, z: -6.6, yaw: 0.6, pose: 'shrug' })
    s.vars.maestro = s.npc({ skin: '#f3cba4', hair: 'afro', hairColor: '#e8e8f0', shirt: '#17131f', voice: 0.8 }, { x: -1, y: -0.3, z: -4.7, yaw: Math.PI, pose: 'conduct' })
    s.watcherIs({ skin: '#f0c49a', hair: 'side', hairColor: '#3a3a46', shirt: '#ffffff', jacket: '#17131f', bowtie: '#17131f', shades: false, glasses: '#e0a83a', moustache: '#3a3a46', voice: 0.75 }, { x: 0.95, z: -0.35, yaw: -0.35, sit: true })
    s.npc({ skin: '#6f452b', hair: 'bun', hairColor: '#1c1410', shirt: '#e0463c', dress: true, pearls: true, earrings: '#ffd23c', voice: 1.3 }, { x: -1.05, z: -0.4, yaw: Math.PI, sit: true, pose: 'lap' })
    s.second = s.crowd[3]
    s.seatNpc(1, { hat: 'top', hatColor: '#17131f', shirt: '#ffffff', jacket: '#22305a' }, { pose: 'lap' })
    s.seatNpc(2, { hair: 'long', shirt: '#8a54c8', dress: true, pearls: true }, { pose: 'binoculars' })
    s.seatNpc(0)
  },
  tick(s, dt, t) {
    const quiet = s.trapOn
    for (const p of [s.vars.diva, s.vars.tenor, s.vars.maestro]) {
      if (p.actT > 0) continue
      p.motion = quiet ? '' : p === s.vars.diva ? 'sing' : 'conduct'
      p.setFace(quiet ? 'blank' : p === s.vars.maestro ? 'focus' : Math.sin(t * 2.2) > -0.4 ? 'sing' : 'happy')
    }
  },
  events: {
    crescendo: { w: { pose: 'conduct', yaw: 2.6, face: 'sing', motion: 'conduct' }, c: { n: 3, face: 'sing' }, on: (s) => s.vars.diva.act('cheer', 9, { face: 'sing', motion: 'sing' }), tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.2)), say: '🎶 YES! YES! BRAVO!' },
    highnote: { w: { pose: 'shocked', yaw: 2.7, face: 'cry' }, c: { pose: 'shocked', face: 'shock' }, on: (s) => s.vars.diva.act('cheer', 9, { face: 'sing', motion: 'tremble' }), say: '😭 My monocle CRACKED!' },
    notes: { w: { pose: 'write', yaw: 0.8, look: [0, 0.5], motion: 'write', face: 'focus' }, say: '✍️ "Adequate... almost."' },
    binoculars: { w: { pose: 'binoculars', yaw: 2.6, face: 'blank' }, say: '🔭 Is that a WIG?' },
  },
  trap: { w: { pose: 'crossed', face: 'sus' }, c: { face: 'blank' }, say: '🤫 *dramatic pause*' },
}
