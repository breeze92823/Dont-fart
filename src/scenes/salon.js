// 14. The Hair Salon: neon, foam, and a mirror that shows the whole room.
import * as P from '../engine/props.js'
import { buildRoom } from '../engine/room.js'

const chair = (k, c = '#22242c') => {
  k.cyl(0.32, 0.36, 0.06, '#d8dee6', { y: 0.03, m: 'metal', seg: 22 })
  k.cyl(0.06, 0.06, 0.36, '#d8dee6', { y: 0.22, m: 'metal' })
  k.box(0.6, 0.14, 0.56, c, { y: 0.45, r: 0.05, m: 'gloss' })
  k.box(0.58, 0.62, 0.12, c, { y: 0.82, z: 0.27, r: 0.05, m: 'gloss' })
  for (const x of [-0.33, 0.33]) k.box(0.07, 0.05, 0.44, '#d8dee6', { x, y: 0.68, r: 0.02, m: 'metal' })
  k.box(0.4, 0.04, 0.22, '#d8dee6', { y: 0.2, z: -0.4, m: 'metal' })
}
const mirrorArt = (c, w, h) => {
  // The room behind you, as the mirror sees it: checker floor, pink wall, and you, looking guilty.
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#ffe0ec')
  g.addColorStop(1, '#f4a8c4')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#5ac8c0'
  c.fillRect(w * 0.12, h * 0.2, w * 0.2, h * 0.34)
  c.fillStyle = '#ffffff'
  c.fillRect(w * 0.7, h * 0.16, w * 0.18, h * 0.4)
  for (let i = 0; i < 8; i++) (c.fillStyle = i % 2 ? '#2a2438' : '#f4f1f8'), c.fillRect((i * w) / 8, h * 0.8, w / 8, h * 0.2)
  c.fillStyle = '#ffffff'
  c.fillRect(w * 0.26, h * 0.66, w * 0.48, h * 0.34)
  c.fillStyle = '#f0c49a'
  c.fillRect(w * 0.35, h * 0.3, w * 0.3, h * 0.36)
  c.fillStyle = '#ffffff'
  for (const [x, y, r] of [[0.36, 0.3, 0.07], [0.45, 0.24, 0.09], [0.56, 0.24, 0.09], [0.64, 0.3, 0.07], [0.5, 0.19, 0.08]]) (c.beginPath(), c.arc(w * x, h * y, w * r, 0, 7), c.fill())
  c.fillStyle = '#17131f'
  c.fillRect(w * 0.41, h * 0.43, w * 0.035, h * 0.05)
  c.fillRect(w * 0.555, h * 0.43, w * 0.035, h * 0.05)
  c.fillRect(w * 0.45, h * 0.57, w * 0.1, h * 0.014)
  c.fillStyle = 'rgba(255,255,255,.35)'
  c.beginPath()
  c.moveTo(w * 0.05, h)
  c.lineTo(w * 0.35, 0)
  c.lineTo(w * 0.5, 0)
  c.lineTo(w * 0.2, h)
  c.fill()
}
export default {
  id: 'salon',
  amb: 'crowd',
  light: { sky: '#ffeaf4', ground: '#d8a0b8', hemi: 2, amb: 1.25, ambColor: '#ffe4f0', sun: 2, sunColor: '#fff4e4', sunPos: [4, 6, 3], shadow: 5.5, env: 0.55, bg: '#ffc8dc', points: [{ color: '#ff5ab0', power: 8, dist: 6, at: [-2.6, 2.3, -2.6] }], exposure: 1.02 },
  pools: [[0, 0.5, 2.4, 0.4], [2.6, -1.5, 2, 0.35]],
  seats: [
    { x: 0, z: 1.3, eye: 1.26, reach: 0.56 },
    { x: -2.3, z: 0.1, yaw: -0.65, eye: 1.26, reach: 0.56 },
    { x: 2.75, z: -1.2, yaw: 0.95, eye: 1.26, reach: 0.56 },
  ],
  watch: { pose: 'hipsHands', face: 'smirk' },
  idles: [{ pose: 'read', dur: 4 }, { pose: 'phone', dur: 3 }, { face: 'laugh', motion: 'laugh', dur: 1.6 }, { look: 0.7, dur: 1.4 }],
  lines: { sniff: ['👃 New shampoo?', '🤢 That is NOT lavender', '😷 *sprays hairspray*', '💨 Leave-in treatment?!'], angry: ['✂️ Hold STILL... HEY!', '😠 In MY chair?!', '💇 I felt that in my SCISSORS!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 8, d: 8.2, h: 3, floor: { type: 'checker', a: '#ffffff', b: '#3a3048', tile: 1.5 }, wall: '#ffc4da', low: '#5ac8c0', lowH: 0.9, lowMat: 'gloss', trim: '#ffffff', ceil: { type: 'plain', color: '#fff4f8', lamps: [[-1.8, -0.8, 1.2, 0.3], [1.8, -0.8, 1.2, 0.3], [0, 1.6, 1.2, 0.3]] } })
    // My station: a huge mirror with bulbs, the counter with bottles.
    const station = (big) => {
      const w = big ? 1.9 : 1.2
      k.box(w + 0.16, 1.55, 0.06, '#ffd23c', { y: 1.75, z: 0.03, m: 'gloss', r: 0.03 })
      k.picture(w, 1.38, mirrorArt, { y: 1.75, z: 0.065, px: 150 })
      for (let i = 0; i < 6; i++) for (const x of [-1, 1]) k.ball(0.045, '#fff6d0', { x: x * (w / 2 + 0.04), y: 1.15 + i * 0.24, z: 0.08, m: 'glow', glow: 1.4, seg: 8 })
      k.box(w + 0.5, 0.08, 0.5, '#ffffff', { y: 0.86, z: 0.25, m: 'gloss', r: 0.025 })
      k.box(w + 0.3, 0.7, 0.4, '#ff8ab8', { y: 0.46, z: 0.2, m: 'gloss' })
      for (let i = 0; i < (big ? 7 : 4); i++) k.at(-w / 2 + 0.1 + i * 0.17, 0.9, 0.18 + (i % 2) * 0.08, 0, () => k.cyl(0.035, 0.04, 0.16 + (i % 3) * 0.05, ['#5ac8c0', '#ff5a9a', '#ffd23c', '#8a54c8', '#ffffff'][i % 5], { up: true, m: 'gloss' }))
      k.at(w / 2 - 0.05, 0.9, 0.3, 0, () => (k.cyl(0.05, 0.045, 0.14, '#bfe8ff', { up: true, m: 'glass' }), [0, 1, 2].forEach((i) => k.box(0.018, 0.2, 0.006, ['#22242c', '#ff5a9a', '#5ac8c0'][i], { x: -0.02 + i * 0.02, y: 0.14, rz: 0.15 - i * 0.15 }))))
    }
    k.at(0, 0, -1.55, 0, () => (station(true), k.box(2.6, 2.75, 0.14, '#ffffff', { y: 1.37, z: -0.08, m: 'gloss' })))
    k.at(-4, 0, -0.9, Math.PI / 2, () => station(false))
    k.at(4, 0, -2.1, -Math.PI / 2, () => station(false))
    k.at(0, 0, 1.3, 0, () => chair(k))
    k.at(-2.3, 0, 0.1, -0.65, () => chair(k, '#d42a6a'))
    k.at(2.75, 0, -1.2, 0.95, () => chair(k, '#d42a6a'))
    // Hood dryers, barber pole, neon sign, magazines.
    for (const x of [2.35, 3.25]) k.at(x, 0, 1.9, -0.6, () => {
      k.at(0, 0, 0, Math.PI, () => P.chair(k, { color: '#ffffff', cushion: '#ff8ab8' }))
      k.cyl(0.02, 0.02, 1.7, '#d8dee6', { z: -0.38, y: 0.85, m: 'metal' })
      k.ball(0.32, '#ff8ab8', { y: 1.72, cut: 0.62, m: 'gloss', seg: 16 })
    })
    k.at(-3.7, 0, -3.7, 0, () => {
      k.cyl(0.14, 0.14, 0.9, '#ffffff', { y: 1.5, m: 'gloss' })
      for (let i = 0; i < 6; i++) k.cyl(0.143, 0.143, 0.07, i % 2 ? '#2f5fd0' : '#e0242e', { y: 1.12 + i * 0.15, m: 'gloss' })
      for (const y of [1, 2]) k.cyl(0.18, 0.18, 0.1, '#d8dee6', { y, m: 'metal' })
      k.cyl(0.05, 0.05, 1, '#d8dee6', { y: 0.5, m: 'metal' })
    })
    k.picture(2, 0.62, (c, w, h) => {
      c.clearRect(0, 0, w, h)
      c.font = `600 ${h * 0.72}px Fredoka`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.shadowColor = '#ff2a90'
      c.shadowBlur = 20
      c.fillStyle = '#ff9ad0'
      for (let i = 0; i < 2; i++) c.fillText('Curl & Dye', w / 2, h * 0.55, w * 0.92)
    }, { x: -2.6, y: 2.35, z: -4.05, transparent: true, px: 170 })
    k.at(-3.2, 0, 2.4, Math.PI / 2, () => (k.box(1, 0.08, 0.5, '#ffffff', { y: 0.42, m: 'gloss' }), k.box(0.8, 0.4, 0.3, '#5ac8c0', { y: 0.2, m: 'gloss' }), [0, 1, 2].forEach((i) => k.box(0.22, 0.012, 0.3, ['#ffd23c', '#ff5a9a', '#4a9ad8'][i], { x: -0.28 + i * 0.26, y: 0.47, ry: i * 0.3 }))))
    k.at(2.4, 0, -3.6, 0, () => P.plant(k, { h: 1.2, pot: '#ffd23c' }))
    s.watcherIs({ skin: '#c98f62', hair: 'mohawk', hairColor: '#ff5a9a', shirt: '#22242c', apron: '#ff8ab8', earrings: '#ffd23c', beard: '#1c1410', pants: '#22242c', voice: 0.95 }, { x: 1.05, z: -0.35, yaw: -0.35 })
    s.vars.friend = s.npc({ skin: '#ffd9bb', hair: 'afro', hairColor: '#e6c66a', shirt: '#8a54c8', apron: '#5ac8c0', voice: 1.35 }, { x: -1.35, z: -0.9, yaw: 0.9, pose: 'board' })
    s.second = s.vars.friend
    s.npc({ skin: '#f3cba4', hair: 'none', hat: 'beanie', hatColor: '#ffffff', shirt: '#ffffff', voice: 1.2 }, { x: 2.35, z: 1.9, yaw: Math.PI - 0.6 + Math.PI, sit: true, pose: 'read' })
    s.npc({ skin: '#6f452b', hair: 'bun', hairColor: '#8f8f98', shirt: '#ffffff', pearls: true, voice: 1.3 }, { x: -3.2, z: 1.2, yaw: 1.9 })
    s.seatNpc(1, { hair: 'long', hairColor: '#ff8a5a', shirt: '#ffffff' }, { pose: 'lap' })
    s.seatNpc(2, { hair: 'spiky', hairColor: '#5ac8c0', shirt: '#ffffff' }, { pose: 'lap' })
    k.part('dryer', 0.72, 1.45, -0.02, (p) => (p.cyl(0.055, 0.045, 0.2, '#ff5a9a', { rx: Math.PI / 2, m: 'gloss' }), p.box(0.05, 0.16, 0.06, '#ff5a9a', { y: -0.1, z: -0.04, m: 'gloss' })))
  },
  tick(s, dt, t) {
    const d = s.parts.dryer
    const on = s.live === s.def.events.dryer || s.live === s.def.events.clippers
    d.visible = on
    if (on) d.rotation.set(0.1 + Math.sin(t * 5) * 0.2, 0.5 + Math.sin(t * 3.1) * 0.3, 0)
  },
  events: {
    dryer: { w: { pose: 'hold', face: 'sing', motion: 'sing' }, c: { n: 2, face: 'happy', motion: 'nod' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.13)), say: '💨 So HOT right now!' },
    clippers: { w: { pose: 'hold', face: 'focus', look: [0, 0.2], motion: 'tremble' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.2)), say: '😬 Oops. I mean... stylish!' },
    gossip: { w: { pose: 'shrug', yaw: -1.3, face: 'talk' }, on: (s) => (s.vars.friend.act('shocked', 9, { face: 'laugh' }), s.say(s.vars.friend, '😲 She did NOT!', 2)), say: '🗣️ And THEN she said...' },
    sweep: { w: { pose: 'bow', yaw: 2.4, look: [0, 0.5], motion: 'conduct', face: 'focus' }, say: '🧹 So. Much. Hair.' },
  },
  trap: { w: { pose: 'crossed', face: 'sus' }, c: { n: 2, face: 'smirk' }, say: '🪞 I can SEE you, honey.' },
}
