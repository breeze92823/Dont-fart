// 6. The Job Interview: one desk, one chair, one pair of eyes.
import * as P from '../engine/props.js'
import { buildRoom, wallClock, wallWindow, windowSky } from '../engine/room.js'

const city = (c, w, h) => {
  windowSky(c, w, h, { top: '#4aa0f0', bottom: '#d8f0ff', land: null })
  for (let i = 0; i < 14; i++) {
    const bh = h * (0.25 + ((i * 41) % 45) / 100)
    c.fillStyle = ['#8fb4d8', '#7aa0c8', '#a8c8e4'][i % 3]
    c.fillRect((i * w) / 14, h - bh, w / 14 + 1, bh)
    c.fillStyle = 'rgba(255,255,255,.6)'
    for (let j = 0; j < 7; j++) c.fillRect((i * w) / 14 + 4, h - bh + 8 + j * 14, w / 14 - 9, 5)
  }
}

export default {
  id: 'interview',
  amb: 'hum',
  light: { sky: '#eaf4ff', ground: '#b8a898', hemi: 2, amb: 1.25, sun: 2.4, sunColor: '#fff2d8', sunPos: [-4, 6, -1], sunAt: [0.5, 0, 0], shadow: 5.5, env: 0.45, bg: '#bfe0f5', exposure: 1.04 },
  pools: [[0, 0, 2.6, 0.4], [-2.6, -1.4, 2, 0.5]],
  seats: [
    { x: 0, z: 1.75, eye: 1.24, table: null, reach: 0.6 },
    { x: -2.45, z: -0.75, yaw: -1.2, eye: 1.24, reach: 0.6 },
    { x: 2.2, z: -0.55, yaw: 1.2, eye: 1.24, reach: 0.6 },
  ],
  watch: { pose: 'hold', face: 'sus' },
  idles: [{ pose: 'phone', dur: 3 }, { face: 'grit', motion: 'tremble', dur: 2 }, { motion: 'nod', dur: 1.6 }, { look: 0.7, dur: 1.6, face: 'sus' }],
  lines: { sniff: ['👃 Stress sweat?', '😷 *cough* Excuse me', '🤢 The coffee is off', '😬 I hope that is not me'], angry: ['😠 Is THAT your biggest weakness?', '📝 *writes something down*', '😡 EXCUSE me?!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 7.4, d: 7.6, h: 3, floor: { type: 'carpet', a: '#4a7a9a', b: '#3a6484', tile: 2 }, wall: '#f2efe8', trim: '#d8d2c6', ceil: { type: 'tiles', color: '#fbfaf6', step: 0.95, lamps: [[-1.3, -0.6, 1, 0.5], [1.3, -0.6, 1, 0.5], [0, 1.6, 1, 0.5]] } })
    k.box(3.8, 0.012, 3, '#e8b84a', { y: 0.008, z: -0.6, m: 'fabric', noShadow: true })
    k.box(3.5, 0.014, 2.7, '#f6e6c0', { y: 0.009, z: -0.6, m: 'fabric', noShadow: true })
    // Glass front with the city.
    k.at(-1.55, 1.62, -3.8, 0, () => wallWindow(k, 3.4, 1.9, { paint: city, bars: 3, frame: '#3a3f4a' }))
    k.at(2.35, 0, -3.62, 0, () => P.bookshelf(k, { w: 1.7, h: 2.3, d: 0.32, wood: '#8a5a34', rows: 5, seed: 4 }))
    k.at(-3.7, 1.75, 1.2, Math.PI / 2, () => P.frame(k, 0.9, 0.7, (c, w, h) => {
      c.fillStyle = '#1d4a8a'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ffffff'
      c.textAlign = 'center'
      c.font = `900 ${h * 0.2}px Montserrat`
      c.fillText('HANG', w / 2, h * 0.38)
      c.fillText('IN THERE', w / 2, h * 0.62)
      c.font = `600 ${h * 0.09}px Fredoka`
      c.fillText('(seriously, hold it)', w / 2, h * 0.82)
    }, { color: '#2a2d38' }))
    k.at(3.7, 1.95, -0.5, -Math.PI / 2, () => wallClock(k, 0.2))
    k.at(-3.2, 0, -3.2, 0, () => P.plant(k, { h: 1.4, pot: '#ffffff' }))
    // The desk.
    k.at(0, 0, -0.75, 0, () => {
      k.box(2.3, 0.06, 0.95, '#b87a44', { y: 0.74, m: 'wood', r: 0.02 })
      k.box(2.1, 0.62, 0.04, '#8a5630', { y: 0.4, z: 0.36, m: 'wood' })
      for (const x of [-0.95, 0.95]) k.box(0.36, 0.7, 0.8, '#9a6236', { x, y: 0.36, m: 'wood' })
      k.at(-0.72, 0.77, 0.05, 0.5 + Math.PI, () => P.laptop(k))
      k.at(0.75, 0.77, 0.18, 0, () => P.mug(k, { color: '#d42a2a' }))
      k.at(0.72, 0.77, -0.2, -0.3, () => P.plant(k, { h: 0.22, pot: '#f0a92c' }), 0.8)
      k.at(0.05, 0.772, 0.12, 0, () => P.paper(k))
      k.box(0.42, 0.09, 0.05, '#2a2d38', { y: 0.815, z: 0.38, rx: -0.25, m: 'gloss' })
      k.picture(0.38, 0.065, (c, w, h) => {
        c.fillStyle = '#2a2d38'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#ffd66a'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.font = `900 ${h * 0.62}px Montserrat`
        c.fillText('MS. STERN, HR', w / 2, h * 0.55)
      }, { y: 0.822, z: 0.408, rx: -0.25, px: 420 })
    })
    k.at(0, 0, -1.5, Math.PI, () => P.officeChair(k, { color: '#2a2d38', back: 0.8 }))
    k.at(0, 0, 1.8, 0, () => P.chair(k, { color: '#2f6fb0', cushion: '#4a8ad0' }))
    for (const sx of [-1, 1]) k.at(sx * (sx < 0 ? 2.5 : 2.25), 0, sx < 0 ? -0.75 : -0.55, sx * 1.2, () => P.chair(k, { color: '#e8e4da', cushion: '#f0a92c' }))
    k.at(2.9, 0, 2.2, 0, () => P.floorLamp(k))
    // Printer on its cabinet.
    k.at(3.05, 0, -1.7, -0.7, () => {
      k.box(0.75, 0.7, 0.6, '#c9ced8', { y: 0.35, m: 'gloss' })
      k.box(0.7, 0.3, 0.52, '#f4f5f8', { y: 0.86, m: 'gloss', r: 0.04 })
      k.box(0.44, 0.02, 0.2, '#2a2d38', { y: 0.86, z: 0.3 })
      k.box(0.16, 0.05, 0.02, '#5cff9a', { x: 0.2, y: 0.94, z: 0.265, m: 'glow', glow: 0.8 })
    })
    k.part('sheet', 2.88, 0.92, -1.42, (p) => p.box(0.3, 0.004, 0.28, '#ffffff', { r: 0, flat: true }), { ry: -0.7 })
    s.watcherIs({ skin: '#f3cba4', hair: 'bun', hairColor: '#2b1b12', shirt: '#ffffff', jacket: '#39425c', lapel: '#2a3148', glasses: '#22242c', earrings: '#ffd23c', pants: '#39425c', voice: 1.05 }, { x: 0, z: -1.42, yaw: 0, sit: true })
    s.npc({ skin: '#6f452b', hair: 'short', hairColor: '#1c1410', shirt: '#ffffff', tie: '#d42a2a', voice: 0.85 }, { x: 1.35, z: -2.6, yaw: 0.1, pose: 'read' })
    s.second = s.crowd[0]
    s.seatNpc(1, { hair: 'side', shirt: '#dfe8f4', tie: '#2f7fd6' }, { pose: 'lap', face: 'grit' })
    s.seatNpc(2, { hair: 'long', shirt: '#7a3b6a', jacket: '#4a2a44' }, { pose: 'lap' })
    s.seatNpc(0)
  },
  events: {
    printer: { w: { pose: 'point', yaw: 0.95, face: 'angry' }, c: { n: 2, face: 'shock' }, tick: (s, dt, t) => ((s.parts.sheet.rotation.x = Math.sin(t * 40) * 0.2), (s.parts.sheet.position.y = 0.92 + Math.abs(Math.sin(t * 9)) * 0.12)), say: '🖨️ Not AGAIN!' },
    drill: { w: { pose: 'shocked', yaw: -2.4, face: 'angry' }, c: { pose: 'shocked', face: 'shock' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.25)), say: '🙉 WHAT? I CANNOT HEAR YOU!' },
    call: { w: { pose: 'call', yaw: 2.2, face: 'talk' }, say: '📞 One moment, please.' },
    cv: { w: { pose: 'read', face: 'focus', look: [0, 0.35] }, say: '📄 "Good under pressure"...' },
  },
  trap: { w: { pose: 'hold', face: 'sus' }, on: (s) => (s.vars.home = s.watcher.root.position.z), tick: (s, dt) => (s.watcher.root.position.z += (-1.02 - s.watcher.root.position.z) * dt * 3), off: (s) => s.watcher.root.position.copy(s.watcher.home), say: '👁️ Tell me about yourself.' },
}
