// 3. The Elevator: five strangers, two square metres, no way out. Everybody stands.
import * as P from '../engine/props.js'
import { buildRoom, sign } from '../engine/room.js'

const floorSign = (n, up = true) => (c, w, h) => {
  c.fillStyle = '#0b0705'
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#ff8a1a'
  c.shadowColor = '#ff6a00'
  c.shadowBlur = h * 0.12
  c.font = `900 ${h * 0.74}px "Courier New", monospace`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(String(n).padStart(2, '0'), w * 0.66, h * 0.54)
  c.beginPath()
  const y = up ? 1 : -1
  c.moveTo(w * 0.14, h * (0.5 + 0.22 * y))
  c.lineTo(w * 0.24, h * (0.5 - 0.22 * y))
  c.lineTo(w * 0.34, h * (0.5 + 0.22 * y))
  c.fill()
}

export default {
  id: 'elevator',
  amb: 'hum',
  light: { sky: '#ffffff', ground: '#c9c2b8', hemi: 2.2, amb: 1.2, sun: 1.5, sunColor: '#fff6e0', sunPos: [0.8, 5, 1.6], sunAt: [0, 0, -0.6], shadow: 3, env: 0.55, bg: '#d9dce2', exposure: 1.04 },
  pools: [[0, 0, 1.6, 0.5]],
  seats: [
    { x: 0, z: 1.18, standing: true, eye: 1.62, reach: 0.52 },
    { x: -1.12, z: 0.05, yaw: -0.5, standing: true, eye: 1.62, reach: 0.52 },
    { x: 0.62, z: -0.62, yaw: 0.45, standing: true, eye: 1.62, reach: 0.52 },
  ],
  watch: { pose: 'crossed', face: 'sus' },
  idles: [{ pose: 'phone', dur: 4 }, { look: 0.8, dur: 1.4, face: 'sus' }, { look: -0.8, dur: 1.4, face: 'sus' }, { motion: 'nod', dur: 1.6 }, { pose: 'crossed', dur: 3 }],
  lines: { sniff: ['👃 In HERE?!', '🤢 Open the doors!', '😷 *holds breath*', '😖 14 more floors...'], angry: ['😠 REALLY?! In an elevator?', '😡 WHO?!', '🤬 Unbelievable!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 3.3, d: 3.3, h: 2.75, floor: { type: 'marble', a: '#cfc9bd', b: '#a79c8b', tile: 1.1 }, wall: '#dfe3ea', wallMat: 'gloss', low: '#7a3f1f', lowH: 0.98, trim: '#e0b23a', trimMat: 'metal', ceil: { type: 'plain', color: '#f4f5f8', lamps: [[-0.7, -0.5, 0.5, 0.5], [0.7, -0.5, 0.5, 0.5], [-0.7, 0.8, 0.5, 0.5], [0.7, 0.8, 0.5, 0.5]] } })
    // Doors in a brass frame, floor display above, button panel.
    k.at(0, 0, -1.65, 0, () => {
      for (const x of [-0.92, 0.92]) k.box(0.16, 2.3, 0.14, '#f0c23a', { x, y: 1.15, z: 0.05, m: 'metal' })
      k.box(2, 0.17, 0.14, '#f0c23a', { y: 2.33, z: 0.05, m: 'metal' })
      for (const x of [-0.43, 0.43]) {
        k.box(0.84, 2.24, 0.05, '#e9edf3', { x, y: 1.13, z: 0.05, m: 'gloss' })
        k.box(0.62, 1.9, 0.012, '#d3d9e2', { x, y: 1.13, z: 0.08, m: 'gloss' })
      }
      k.box(0.016, 2.24, 0.012, '#5b6270', { y: 1.13, z: 0.085 })
      k.box(0.86, 0.3, 0.09, '#15120f', { y: 2.57, z: 0.06, m: 'gloss' })
      k.picture(0.76, 0.23, floorSign(12), { y: 2.57, z: 0.108, px: 260, name: 'floor' })
      k.box(0.36, 0.98, 0.05, '#3c414c', { x: 1.24, y: 1.42, z: 0.05, m: 'metal' })
      for (let i = 0; i < 12; i++) k.cyl(0.05, 0.05, 0.02, i === 4 ? '#ffd23c' : '#f2f3f6', { x: 1.17 + (i % 2) * 0.14, y: 1.82 - Math.floor(i / 2) * 0.13, z: 0.085, rx: Math.PI / 2, m: i === 4 ? 'glow' : 'gloss', seg: 14 })
      k.box(0.07, 0.07, 0.02, '#e0242e', { x: 1.24, y: 1.02, z: 0.085, m: 'gloss' })
    })
    // Handrail and notices.
    for (const sx of [-1, 1]) {
      k.cyl(0.025, 0.025, 2.9, '#f0c23a', { x: sx * 1.55, y: 1.02, z: 0.1, rx: Math.PI / 2, m: 'metal', seg: 10 })
      for (const z of [-1.1, 0.1, 1.3]) k.box(0.09, 0.03, 0.03, '#f0c23a', { x: sx * 1.6, y: 1.02, z, m: 'metal' })
    }
    k.at(-1.65, 1.75, -0.55, Math.PI / 2, () => P.frame(k, 0.7, 0.62, sign(['MAX 6 PEOPLE', '0 SMELLS', 'ALLOWED'], { fg: ['#22242c', '#d42a2a', '#d42a2a'] }), { color: '#f0c23a' }))
    k.at(1.65, 1.75, 0.1, -Math.PI / 2, () => P.frame(k, 0.62, 0.72, sign(['IN CASE', 'OF FIRE', 'HOLD IT'], { fg: '#d42a2a' }), { color: '#f0c23a' }))
    // Kevin in the middle, his phone, a delivery robot of a man with boxes, the lady who notices.
    s.vars.kevin = s.npc({ skin: '#ffd9a0', hat: 'cap', hatColor: '#d8262f', shirt: '#ffd21f', pants: '#2f6fd6', short: true, voice: 1.4 }, { x: -0.12, z: -0.62, yaw: Math.PI })
    k.part('phone', 0.12, 1.36, -0.78, (p) => (p.box(0.085, 0.17, 0.014, '#17181f', { m: 'gloss' }), p.box(0.074, 0.15, 0.004, '#8affa0', { z: 0.009, m: 'glow', glow: 0.8 })), { ry: 0.3 })
    s.watcherIs({ skin: '#f3cba4', hair: 'bob', hairColor: '#8f8f98', shirt: '#7a2f5a', dress: true, pearls: true, glasses: '#e0b23a', shoes: '#4a1f3a', voice: 1.05 }, { x: 0.95, z: -0.1, yaw: -0.65 })
    s.npc({ skin: '#6f452b', hair: 'none', hat: 'headset', shirt: '#e8702a', stripe: '#ffffff', pack: '#3a3a46', voice: 0.8 }, { x: -0.92, z: -0.95, yaw: 2.6 })
    s.seatNpc(1, { hair: 'spiky', hairColor: '#2b1b12', shirt: '#2fae8a' }, { yaw: 2.4 })
    s.seatNpc(2, { hair: 'side', hairColor: '#1c1410', shirt: '#ffffff', jacket: '#2a3350', tie: '#2f7fd6' }, { yaw: 2.8 })
    s.seatNpc(0)
    s.vars.floor = 12
    s.vars.next = 3
  },
  tick(s, dt, t) {
    if ((s.vars.next -= dt) < 0) {
      s.vars.next = 3.2
      s.vars.floor = s.vars.floor > 28 ? 2 : s.vars.floor + 1
      s.parts.floor.userData.redraw(floorSign(s.vars.floor))
    }
    s.root.position.y = Math.sin(t * 21) * 0.0012 + (s.vars.jolt ?? 0) * Math.sin(t * 60) * 0.02
    s.vars.jolt = Math.max(0, (s.vars.jolt ?? 0) - dt * 0.7)
  },
  events: {
    mom: { w: { pose: 'shocked', yaw: -0.5, face: 'laugh', look: [-0.5, 0] }, c: { face: 'laugh', motion: 'laugh' }, on: (s) => (s.vars.kevin.act('shocked', 9, { face: 'shock', motion: 'tremble' }), s.say(s.vars.kevin, ['📢 MOM: KEVIN! CLEAN UNDERWEAR TODAY?', '📢 MOM: DID YOU EAT YOUR BEANS?', '📢 MOM: WHO IS THE LITTLE SPOON?'], 3)), tick: (s, dt, t) => (s.parts.phone.rotation.z = Math.sin(t * 38) * 0.12) },
    rattle: { w: { pose: 'shocked', face: 'shock', look: [0, -0.5] }, c: { pose: 'shocked', face: 'shock', motion: 'tremble' }, tick: (s) => (s.vars.jolt = 0.8), say: '😱 The cable!!' },
    floor: { w: { pose: 'hipsHands', yaw: 3.4, face: 'focus', look: [0, -0.35] }, c: { face: 'focus' } },
    screens: { w: { pose: 'phone', yaw: 0.9, face: 'focus' }, c: { pose: 'phone', face: 'focus' } },
  },
  trap: { w: { pose: 'nose', face: 'sniff', motion: 'sniff' }, c: { n: 2, pose: 'nose', face: 'sniff' }, say: '👃 It is STILL in here!' },
}
