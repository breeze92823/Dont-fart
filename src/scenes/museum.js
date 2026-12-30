// 12. The Museum Tour: marble, dinosaurs, and an echo that repeats everything.
import * as P from '../engine/props.js'
import { buildRoom } from '../engine/room.js'

const art = (i) => (c, w, h) => {
  const pal = [['#f0c84a', '#2a4a8a', '#ffffff'], ['#d84a3a', '#f4e8d0', '#1c1c2a'], ['#3a8a7a', '#f0a050', '#fff0d0']][i % 3]
  c.fillStyle = pal[1]
  c.fillRect(0, 0, w, h)
  for (let j = 0; j < 9; j++) {
    c.fillStyle = pal[j % 3]
    c.beginPath()
    if ((i + j) % 2) c.arc(w * (((j * 37 + i * 11) % 90) / 90), h * (((j * 53) % 90) / 90), w * 0.13, 0, 7)
    else c.rect(w * (((j * 29) % 80) / 100), h * (((j * 41 + i * 7) % 80) / 100), w * 0.26, h * 0.2)
    c.fill()
  }
  if (i === 1) {
    // A portrait that is clearly holding it in.
    c.fillStyle = '#e8c49a'
    c.fillRect(w * 0.3, h * 0.2, w * 0.4, h * 0.42)
    c.fillStyle = '#4a2f1c'
    c.fillRect(w * 0.27, h * 0.12, w * 0.46, h * 0.13)
    c.fillStyle = '#17131f'
    c.fillRect(w * 0.38, h * 0.36, w * 0.05, h * 0.06)
    c.fillRect(w * 0.57, h * 0.36, w * 0.05, h * 0.06)
    c.fillRect(w * 0.42, h * 0.52, w * 0.16, h * 0.02)
    c.fillStyle = '#6a2a3a'
    c.fillRect(w * 0.2, h * 0.62, w * 0.6, h * 0.38)
  }
}
export default {
  id: 'museum',
  amb: 'church',
  light: { sky: '#ffffff', ground: '#b0a490', hemi: 2, amb: 1.15, sun: 2.4, sunColor: '#fff4d8', sunPos: [3, 8, 2], sunAt: [0, 0, -2], shadow: 8, env: 0.5, bg: '#e4e0d6', fog: '#e8e4da', fogNear: 16, fogFar: 46, exposure: 1.03 },
  pools: [[0, -3, 3, 0.55], [-3, 1, 2, 0.4], [3, 1, 2, 0.4]],
  seats: [
    { x: 0, z: 2.8, standing: true, eye: 1.62, reach: 0.52 },
    { x: -1.8, z: 0.9, yaw: -0.35, standing: true, eye: 1.62, reach: 0.52 },
    { x: 1.6, z: -0.5, yaw: 0.42, standing: true, eye: 1.62, reach: 0.52 },
  ],
  watch: { pose: 'hipsHands', face: 'sus' },
  idles: [{ pose: 'photo', dur: 2.5 }, { pose: 'crossed', dur: 3 }, { look: 0.8, dur: 2, face: 'happy' }, { look: -0.8, dur: 2 }, { pose: 'phone', dur: 3 }],
  lines: { sniff: ['👃 Smells... ancient', '🤢 Is the mummy leaking?', '😷 *cough* *cough* (echo)', '🦴 The dinosaur did it'], angry: ['😡 WHO WHO who who...', '🏛️ In front of the VASE?!', '😠 Do NOT touch. Do NOT fart.'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 12, d: 13, h: 5.2, floor: { type: 'marble', a: '#f0ebe0', b: '#a89c88', tile: 2.4 }, wall: '#f3eee2', trim: '#c9b48a', trimMat: 'gloss', ceil: { type: 'plain', color: '#fbf8f0', lamps: [[0, -3, 3.2, 2], [0, 1.6, 3.2, 2]] } })
    for (const sx of [-1, 1]) for (const z of [-5.4, -1.8, 1.8]) k.at(sx * 4.7, 0, z, 0, () => P.column(k, { h: 5.1, r: 0.3, color: '#f4efe4', cap: '#d8c49a' }))
    // Dinosaur skeleton on a plinth.
    k.at(0.2, 0, -4.6, 0, () => {
      k.box(5.2, 0.32, 1.8, '#6a4a34', { y: 0.16, m: 'wood' })
      k.box(5.3, 0.06, 1.9, '#8a6444', { y: 0.33, m: 'wood' })
      const B = '#f2ead4'
      const bone = (x1, y1, x2, y2, r = 0.05, z = 0) => {
        const len = Math.hypot(x2 - x1, y2 - y1)
        k.cyl(r, r, len, B, { x: (x1 + x2) / 2, y: (y1 + y2) / 2, z, rz: Math.atan2(-(x2 - x1), y2 - y1), seg: 7 })
        k.ball(r * 1.5, B, { x: x2, y: y2, z, seg: 6 })
      }
      const spine = [[-2.4, 1.25], [-1.9, 1.5], [-1.35, 1.72], [-0.75, 1.9], [-0.1, 1.98], [0.5, 2.1], [0.95, 2.45], [1.25, 2.9]]
      for (let i = 1; i < spine.length; i++) bone(...spine[i - 1], ...spine[i], 0.065)
      for (let i = 0; i < 6; i++) for (const z of [-1, 1]) k.ring(0.36 - Math.abs(i - 2.5) * 0.03, 0.026, B, { x: -0.85 + i * 0.24, y: 1.62 + i * 0.03, z: z * 0.02, ry: Math.PI / 2, arc: Math.PI * 1.9, seg: 12 })
      for (const z of [-0.24, 0.24]) (bone(-0.75, 1.8, -0.55, 1.1, 0.07, z), bone(-0.55, 1.1, -0.9, 0.62, 0.055, z), bone(-0.9, 0.62, -0.62, 0.42, 0.045, z), bone(0.62, 1.95, 0.85, 1.6, 0.035, z), bone(0.85, 1.6, 1.05, 1.68, 0.026, z))
      k.box(0.72, 0.3, 0.34, B, { x: 1.55, y: 3.0, r: 0.06 })
      k.box(0.6, 0.09, 0.28, B, { x: 1.6, y: 2.72, rz: -0.22, r: 0.03 })
      for (let i = 0; i < 6; i++) for (const z of [-0.14, 0.14]) k.cone(0.025, 0.09, '#ffffff', { x: 1.34 + i * 0.1, y: 2.82, z, rx: Math.PI, seg: 5 })
      for (const z of [-0.176, 0.176]) k.ball(0.06, '#2a2018', { x: 1.42, y: 3.06, z, s: [1, 1, 0.3], seg: 8 })
      k.picture(0.9, 0.24, (c, w, h) => {
        c.fillStyle = '#c9a24a'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#2a2018'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.font = `900 ${h * 0.4}px Montserrat`
        c.fillText('GASSOSAURUS REX', w / 2, h / 2, w * 0.92)
      }, { y: 0.18, z: 0.92, px: 260 })
    })
    // Vases, glass cases, rope barrier, paintings, bench.
    const vase = (x, z, c1, c2) => k.at(x, 0, z, 0, () => {
      k.box(0.55, 1, 0.55, '#ffffff', { y: 0.5, m: 'gloss' })
      k.lathe([[0, 1], [0.1, 1], [0.21, 1.2], [0.19, 1.38], [0.08, 1.5], [0.12, 1.6], [0, 1.6]], c1, { m: 'gloss' })
      k.cyl(0.212, 0.212, 0.06, c2, { y: 1.22, m: 'gloss' })
    })
    vase(-3.3, -2.6, '#2f6fb0', '#ffffff')
    vase(3.6, -2.4, '#c4562a', '#22182e')
    k.at(-3.5, 0, 0.4, 0, () => {
      k.box(1, 0.9, 0.7, '#4a3a5a', { y: 0.45, m: 'gloss' })
      k.box(1, 0.75, 0.7, '#e8f8ff', { y: 1.28, m: 'glass' })
      k.box(0.32, 0.2, 0.32, '#ffd23c', { y: 1.04, m: 'metal' })
      for (let i = 0; i < 5; i++) k.cone(0.045, 0.14, '#ffd23c', { x: Math.cos(i * 1.256) * 0.13, y: 1.2, z: Math.sin(i * 1.256) * 0.13, m: 'metal', seg: 6 })
    })
    const posts = [[-2.8, -3.2], [-1.4, -3.1], [0, -3.1], [1.4, -3.1], [2.9, -3.2]]
    posts.forEach(([x, z], i) => {
      k.at(x, 0, z, 0, () => (k.cyl(0.16, 0.18, 0.03, '#e0b03a', { y: 0.015, m: 'metal' }), k.cyl(0.025, 0.025, 0.92, '#e0b03a', { y: 0.46, m: 'metal', seg: 8 }), k.ball(0.05, '#e0b03a', { y: 0.95, m: 'metal' })))
      if (i) for (let j = 0; j < 6; j++) k.cyl(0.024, 0.024, 0.26, '#a8122a', { x: posts[i - 1][0] + (x - posts[i - 1][0]) * ((j + 0.5) / 6), y: 0.86 - Math.sin(((j + 0.5) / 6) * Math.PI) * 0.17, z, rz: Math.PI / 2 + Math.cos(((j + 0.5) / 6) * Math.PI) * 0.36, m: 'fabric', seg: 6 })
    })
    for (const [x, z, r, i] of [[-6, -3.6, Math.PI / 2, 0], [-6, 0, Math.PI / 2, 1], [6, -3.6, -Math.PI / 2, 2], [6, 0, -Math.PI / 2, 4]]) k.at(x, 2.2, z, r, () => P.frame(k, 1.5, 1.8, art(i)))
    s.watcherIs({ skin: '#f3cba4', hair: 'bob', hairColor: '#a34a24', shirt: '#2f6a5a', jacket: '#2f6a5a', lapel: '#ffd23c', badge: '#ffffff', glasses: '#22242c', pants: '#22403a', voice: 1.15 }, { x: 0.55, z: -2.1, yaw: -0.1 })
    s.vars.guard = s.npc({ skin: '#6f452b', hat: 'police', hatColor: '#22305a', hair: 'short', shirt: '#22305a', belt: '#17131f', badge: '#ffd23c', pants: '#1a2240', voice: 0.65 }, { x: 3.4, z: -0.9, yaw: -0.7, pose: 'crossed' })
    s.second = s.vars.guard
    const g = (x, z, yaw, o) => s.npc(o, { x, z, yaw })
    g(-0.95, -0.7, 2.9, { skin: '#ffd9bb', hat: 'sun', hair: 'long', hairColor: '#e6c66a', shirt: '#ff8a5a', shorts: true, voice: 1.3 })
    g(-2.5, -1.2, 2.6, { skin: '#c98f62', hat: 'cap', hatColor: '#2f9ad8', shirt: '#ffffff', stripe: '#2f9ad8', pack: '#e0a030', shorts: true, voice: 0.9 })
    g(0.55, 0.9, 3.3, { skin: '#f0c49a', hair: 'tails', hairColor: '#4a2f1c', shirt: '#8a54c8', scale: 0.72, voice: 1.7 })
    s.seatNpc(1, { hair: 'side', shirt: '#3fae5a', shades: true })
    s.seatNpc(2, { hair: 'bun', shirt: '#e0463c' })
    s.seatNpc(0)
  },
  events: {
    school: { w: { pose: 'shocked', yaw: 1.7, face: 'shock' }, c: { face: 'laugh', motion: 'bounce' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.14)), say: '🧒 NO RUNNING! NO RUNNING!' },
    alarm: { w: { pose: 'point', yaw: -1.2, face: 'angry' }, c: { pose: 'shocked', face: 'shock' }, tick: (s, dt, t) => s.stage.amb.color.set(Math.sin(t * 10) > 0 ? '#ff6a6a' : '#ffffff'), off: (s) => s.stage.amb.color.set('#ffffff'), say: '🚨 STEP AWAY FROM THE VASE!' },
    flash: { w: { pose: 'peek', yaw: 0.6, face: 'dizzy' }, c: { pose: 'photo', face: 'happy' }, tick: (s, dt, t) => (s.stage.hemi.intensity = 2 + (Math.sin(t * 23) > 0.86 ? 3 : 0)), off: (s) => (s.stage.hemi.intensity = 2), say: '📸 No flash! NO FLA... ugh.' },
    statue: { w: { pose: 'point', yaw: Math.PI, face: 'happy', motion: 'nod' }, c: { face: 'happy' }, say: '🦖 It had a VERY big tummy.' },
  },
  trap: { w: { pose: 'crossed', face: 'sus' }, c: { n: 2, face: 'sus' }, say: '🏛️ Hello? Hello? hello...' },
}
