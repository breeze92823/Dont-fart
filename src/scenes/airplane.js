// 10. The Airplane: 10,000 metres up, sealed windows, recycled air.
import * as P from '../engine/props.js'
import { buildRoom } from '../engine/room.js'

const seat = (k, c = '#2f5fa8') => {
  k.box(0.54, 0.16, 0.52, c, { y: 0.42, r: 0.05, m: 'fabric' })
  k.box(0.52, 0.78, 0.14, c, { y: 0.82, z: 0.27, rx: 0.08, r: 0.05, m: 'fabric' })
  k.box(0.4, 0.22, 0.12, '#f4f1e8', { y: 1.2, z: 0.28, r: 0.045, m: 'fabric' })
  k.box(0.5, 0.3, 0.4, '#8a94a8', { y: 0.18 })
  for (const x of [-0.29, 0.29]) k.box(0.07, 0.05, 0.46, '#c8ced8', { x, y: 0.62, r: 0.02, m: 'gloss' })
  // Back side: pocket, folded tray, little screen.
  k.box(0.42, 0.26, 0.02, '#e8ecf2', { y: 0.72, z: 0.36, rx: 0.08, m: 'gloss' })
  k.box(0.34, 0.2, 0.02, '#17202c', { y: 1.0, z: 0.375, rx: 0.08, m: 'gloss' })
  k.box(0.3, 0.16, 0.006, ['#4ab0ff', '#ffb04a', '#5ae08a'][Math.floor(Math.random() * 3)], { y: 1.0, z: 0.388, rx: 0.08, m: 'glow', glow: 0.75, r: 0 })
  k.box(0.4, 0.16, 0.03, '#24508a', { y: 0.45, z: 0.36, m: 'fabric' })
}
export default {
  id: 'airplane',
  amb: 'cabin',
  light: { sky: '#f4f8ff', ground: '#9aa4b8', hemi: 2, amb: 1.25, sun: 2.4, sunColor: '#fff0c8', sunPos: [-5, 3.6, 0.5], sunAt: [0, 0.4, -0.6], shadow: 5, env: 0.4, bg: '#bcd8f0', exposure: 1.05 },
  pools: [[0, -1, 1.4, 0.5], [0, 2, 1.4, 0.5]],
  seats: [
    { x: -0.62, z: 1.7, yaw: -0.08, eye: 1.2, reach: 0.58 },
    { x: 0.98, z: 0.55, yaw: 0.2, eye: 1.2, reach: 0.58 },
    { x: -0.98, z: -0.6, yaw: -0.24, eye: 1.2, reach: 0.58 },
  ],
  watch: { pose: 'sit', face: 'sus' },
  idles: [{ face: 'sleep', dur: 4 }, { pose: 'read', dur: 4 }, { pose: 'phone', dur: 3 }, { look: 0.7, dur: 1.6 }, { motion: 'nod', dur: 1.5 }],
  lines: { sniff: ['👃 Cabin pressure...?', '🤢 Can we open a window?', '😷 *presses call button*', '✈️ Crop dusting!'], angry: ['😠 We have NINE hours left!', '😡 I PAID for this seat!', '🤬 FLIGHT ATTENDANT!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 4.2, d: 12, h: 2.5, floor: { type: 'carpet', a: '#5a6a8a', b: '#48587a', tile: 1.6 }, wall: '#f1f3f7', wallMat: 'gloss', trim: '#c8ced8', crown: false, ceil: { type: 'plain', color: '#ffffff' } })
    k.box(0.9, 0.05, 11.8, '#fffbe8', { y: 2.44, m: 'glow', glow: 0.92, noShadow: true, r: 0 })
    for (const sx of [-1, 1]) {
      // Overhead bins and window rows.
      k.box(0.95, 0.44, 11.6, '#f7f9fc', { x: sx * 1.62, y: 2.12, z: 0, r: 0.1, seg: 2, m: 'gloss', noShadow: true })
      for (let i = 0; i < 7; i++) {
        k.box(0.012, 0.3, 0.02, '#c0c8d4', { x: sx * 1.144, y: 2.12, z: -5 + i * 1.65, r: 0, noShadow: true })
        k.box(0.02, 0.05, 0.22, '#c0c8d4', { x: sx * 1.14, y: 1.98, z: -4.2 + i * 1.65, noShadow: true })
      }
      for (let i = 0; i < 9; i++) k.at(sx * 2.08, 1.24, -4.8 + i * 1.15, (-sx * Math.PI) / 2, () => {
        k.box(0.42, 0.56, 0.05, '#dfe5ee', { r: 0.02, m: 'gloss', noShadow: true })
        k.picture(0.3, 0.42, (c, w, h) => {
          const g = c.createLinearGradient(0, 0, 0, h)
          g.addColorStop(0, '#2f86e0')
          g.addColorStop(0.7, '#bfe6ff')
          g.addColorStop(1, '#ffffff')
          c.fillStyle = g
          c.fillRect(0, 0, w, h)
        }, { z: 0.03, px: 60 })
      })
    }
    // Clouds drifting outside are inside the pictures' colour; the bulkhead with the signs:
    k.at(0, 0, -5.98, 0, () => {
      k.box(1.1, 2.1, 0.06, '#4a6aa0', { y: 1.05, z: 0.03, m: 'fabric' })
      for (let i = 0; i < 6; i++) k.cyl(0.09, 0.09, 2.05, i % 2 ? '#4a6aa0' : '#5a7ab0', { x: -0.45 + i * 0.18, y: 1.05, z: 0.1, m: 'fabric', seg: 8 })
      k.picture(1, 0.26, (c, w, h) => {
        c.fillStyle = '#1a2230'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#ffb04a'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.font = `900 ${h * 0.44}px Montserrat`
        c.fillText('NO SMOKING · NO GAS', w / 2, h * 0.54, w * 0.92)
      }, { y: 2.3, z: 0.05, px: 200 })
    })
    for (let r = 0; r < 6; r++) for (const sx of [-1, 1]) for (const i of [0, 1]) {
      const x = sx * (0.8 + i * 0.6)
      const z = -4.05 + r * 1.15 + 0.05
      if (r === 5 && sx < 0) continue
      k.at(x, 0, z, 0, () => seat(k, (r + i) % 3 ? '#2f5fa8' : '#3a6ab8'))
    }
    k.at(-0.62, 0, 1.75, 0, () => seat(k))
    k.at(-1.3, 0, 1.75, 0, () => seat(k))
    k.at(-0.62, 0.7, 1.02, 0, () => (k.box(0.46, 0.02, 0.3, '#e8ecf2', { m: 'gloss' }), k.at(-0.1, 0.01, 0, 0, () => P.mug(k, { color: '#ffffff', drink: '#e06a2a' })), k.box(0.12, 0.05, 0.08, '#ffd23c', { x: 0.12, y: 0.035, rz: 0.05 })))
    k.part('cart', 0, 0, -3.6, (p) => {
      p.box(0.4, 0.95, 0.66, '#c8ced8', { y: 0.52, m: 'metal' })
      for (let i = 0; i < 4; i++) p.box(0.34, 0.18, 0.01, '#aab4c4', { y: 0.2 + i * 0.21, z: 0.335, m: 'metal' })
      for (let i = 0; i < 6; i++) p.cyl(0.035, 0.035, 0.12, ['#d42a2a', '#2f9a4a', '#ffb04a'][i % 3], { x: -0.1 + (i % 3) * 0.1, y: 1.05, z: -0.15 + Math.floor(i / 3) * 0.16, m: 'gloss' })
    })
    // Seatmate = the watcher, on my left. Crew in the aisle, passengers ahead.
    s.watcherIs({ skin: '#f3cba4', hair: 'balding', hairColor: '#5a4a3a', shirt: '#e8dcc0', vest: '#8a6a4a', glasses: '#22242c', moustache: '#5a4a3a', voice: 0.75 }, { x: -1.02, z: 0.52, yaw: 0.28, sit: false, y: 0 })
    s.vars.crew = s.npc({ skin: '#6f452b', hair: 'bun', hairColor: '#1c1410', shirt: '#1f3f7a', collar: '#ffffff', dress: true, badge: '#ffd23c', voice: 1.2 }, { x: 0, z: -4.2, yaw: 0, pose: 'hold' })
    s.second = s.vars.crew
    const g = (x, r, o) => s.npc(o, { x, z: -4.05 + r * 1.15, yaw: Math.PI, sit: true, pose: 'lap' })
    g(-0.8, 1, { skin: '#ffd9bb', hair: 'long', hairColor: '#c9973f', shirt: '#e86a9e', voice: 1.3 })
    s.vars.baby = g(0.8, 2, { skin: '#f0c49a', hair: 'short', hairColor: '#7a4a24', shirt: '#4ac8a8', scale: 0.98, voice: 1.6 })
    g(1.4, 2, { skin: '#c98f62', hat: 'cap', hatColor: '#2f9a4a', shirt: '#f0a92c', voice: 0.9 })
    g(0.8, 0, { skin: '#e8b88a', hair: 'spiky', hairColor: '#1c1410', shirt: '#d42a2a', voice: 1 })
    s.seatNpc(1, { hair: 'bob', shirt: '#8a54c8' }, { pose: 'read' })
    s.seatNpc(2, { hair: 'side', shirt: '#dfe8f4' }, { pose: 'lap' })
    s.vars.cart = -3.6
  },
  tick(s, dt, t) {
    s.root.rotation.z = Math.sin(t * 0.6) * 0.006
    s.parts.cart.position.z += (s.vars.cart - s.parts.cart.position.z) * Math.min(1, dt * 2.5)
    s.vars.crew.root.position.z = s.parts.cart.position.z - 0.62
  },
  events: {
    turbulence: { w: { pose: 'shocked', yaw: 1.4, face: 'shock' }, c: { pose: 'shocked', face: 'shock', motion: 'bounce' }, tick: (s, dt, t) => ((s.stage.fx.shake = 0.62), (s.root.rotation.z = Math.sin(t * 9) * 0.025)), say: '🙏 Oh no oh no oh no' },
    baby: { w: { pose: 'shocked', yaw: 2.2, face: 'angry' }, c: { pose: 'shocked', face: 'sad' }, on: (s) => (s.vars.baby.act('sob', 9, { face: 'cry', motion: 'sob' }), s.say(s.vars.baby, '😭 WAAAAAAAAH!', 3)) },
    window: { w: { pose: 'lean', yaw: -1.7, face: 'happy' }, c: { n: 3, face: 'happy' }, say: '☁️ That one looks like a duck.' },
    trolley: { w: { pose: 'point', yaw: 2.6, face: 'happy' }, on: (s) => (s.vars.cart = -2.1), off: (s) => (s.vars.cart = -3.6), say: '🥨 Pretzels! Two! No, SIX!' },
    nap: { w: { pose: 'relax', yaw: -0.8, face: 'sleep', look: [0.3, 0.4] }, say: '😴 Zzzzz...' },
  },
  trap: { w: { pose: 'sit', face: 'sus' }, c: { face: 'sus' }, say: '🤨 ...did the engines stop?' },
}
