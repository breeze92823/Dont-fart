// 5. The Wedding: a long aisle, golden light, stained glass, and one very quiet priest.
import * as P from '../engine/props.js'
import { buildRoom } from '../engine/room.js'

const GLASS = ['#ff4a5a', '#ffd23c', '#4a9aff', '#5ae08a', '#e07aff', '#8af0ff']
function stained(c, w, h) {
  c.fillStyle = '#1a1420'
  c.fillRect(0, 0, w, h)
  const rows = 6
  for (let r = 0; r < rows; r++) for (let i = 0; i < 2; i++) {
    c.fillStyle = GLASS[(r * 5 + i * 3) % 6]
    c.fillRect(i * (w / 2) + 5, r * (h / rows) + 5, w / 2 - 8, h / rows - 8)
    c.fillStyle = 'rgba(255,255,255,.35)'
    c.fillRect(i * (w / 2) + 9, r * (h / rows) + 9, w / 2 - 30, 7)
  }
}
function rose(c, w, h) {
  c.clearRect(0, 0, w, h)
  c.translate(w / 2, h / 2)
  c.fillStyle = '#1a1420'
  c.beginPath()
  c.arc(0, 0, w * 0.49, 0, 7)
  c.fill()
  for (let i = 0; i < 12; i++) {
    c.fillStyle = GLASS[i % 6]
    c.beginPath()
    c.moveTo(0, 0)
    c.arc(0, 0, w * 0.45, (i / 12) * 6.283 + 0.05, ((i + 1) / 12) * 6.283 - 0.05)
    c.fill()
  }
  c.fillStyle = '#fff2b0'
  c.beginPath()
  c.arc(0, 0, w * 0.12, 0, 7)
  c.fill()
  c.setTransform(1, 0, 0, 1, 0, 0)
}

export default {
  id: 'wedding',
  amb: 'church',
  light: { sky: '#fff0cf', ground: '#c98a5a', hemi: 1.9, amb: 1.15, ambColor: '#ffdca0', sun: 2.6, sunColor: '#ffdf9a', sunPos: [5, 7, 3], sunAt: [-0.5, 0, -2.5], shadow: 8, env: 0.4, bg: '#f7deb0', fog: '#ffe6b0', fogNear: 11, fogFar: 44, points: [{ color: '#ffd27a', power: 26, dist: 9, at: [0, 2.6, -6.2] }], exposure: 1.06 },
  pools: [[0, -5.6, 3.4, 0.6], [-2.2, 0, 2, 0.4], [2.2, -2.6, 2, 0.4]],
  seats: [
    { x: 0, z: 1.75, eye: 1.3, reach: 0.6 },
    { x: 1.35, z: -0.7, yaw: 0.16, eye: 1.26, reach: 0.6 },
    { x: -1.35, z: -2.35, yaw: -0.3, eye: 1.26, reach: 0.6 },
  ],
  watch: { pose: 'read', face: 'focus' },
  idles: [{ face: 'cry', motion: 'sob', pose: 'sob', dur: 2.5 }, { face: 'happy', motion: 'nod', dur: 2 }, { look: 0.5, dur: 1.5, face: 'smirk' }, { face: 'sleep', dur: 3 }],
  lines: { sniff: ['👃 Is it the flowers?', '🤢 In a CHURCH?!', '😷 *cough*', '👰 Not on my day!'], angry: ['⛪ WHO dares?!', '😡 In THIS holy place?!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 9.4, d: 15, h: 5.6, floor: { type: 'marble', a: '#e2cba6', b: '#b89468', tile: 2 }, wall: '#f4dfb8', low: '#5b2d1a', lowH: 0.95, trim: '#8a4a26', trimMat: 'wood', ceil: { type: 'beams', color: '#8a4a26', beam: '#4a2414', n: 8 } })
    k.box(1.35, 0.016, 12.4, '#d4141c', { y: 0.01, z: 0.4, m: 'fabric', noShadow: true })
    for (const x of [-0.7, 0.7]) k.box(0.06, 0.02, 12.4, '#f0b83a', { x, y: 0.012, z: 0.4, m: 'metal', noShadow: true })
    for (let i = 0; i < 34; i++) k.box(0.07, 0.006, 0.05, i % 3 ? '#ffffff' : '#ffc0d0', { x: Math.sin(i * 7.7) * 0.55, y: 0.024, z: -4 + ((i * 1.37) % 9.5), ry: i, r: 0, noShadow: true })
    // Columns, windows, organ pipes, rose window.
    for (const sx of [-1, 1]) {
      for (const z of [-4.4, -1.2, 2, 5.2]) k.at(sx * 3.25, 0, z, 0, () => P.column(k, { h: 5.4, r: 0.26, color: '#e8dccb', cap: '#f0b83a' }))
      for (const z of [-2.8, 0.4, 3.6]) k.at(sx * 4.66, 2.7, z, (-sx * Math.PI) / 2, () => {
        k.box(1.4, 2.9, 0.08, '#c9a978', { z: 0.02, m: 'gloss', noShadow: true })
        k.picture(1.14, 2.5, stained, { y: -0.08, z: 0.07, px: 80 })
        k.cone(0.64, 0.5, '#c9a978', { y: 1.66, z: 0.03, s: [1, 1, 0.1], seg: 4, noShadow: true })
      })
    }
    k.picture(1.9, 1.9, rose, { y: 4.25, z: -7.42, px: 130, transparent: true })
    k.at(3.2, 0, -6.5, -0.5, () => {
      P.counter(k, { w: 1.7, d: 0.7, h: 1.15, body: '#4a2414', top: '#2b140c' })
      k.box(1.4, 0.05, 0.3, '#ffffff', { y: 1.02, z: 0.42, m: 'gloss' })
      for (let i = 0; i < 9; i++) k.cyl(0.07, 0.07, 1.7 + Math.abs(4 - i) * 0.26, i % 2 ? '#f0b83a' : '#d8cfc0', { x: -0.72 + i * 0.18, y: 2 + Math.abs(4 - i) * 0.13, z: -0.2, m: 'metal', seg: 10 })
    })
    // Altar steps, altar, candle stands and the flower arch.
    k.box(4.6, 0.16, 2.6, '#e8d6b8', { y: 0.08, z: -6.1, m: 'gloss' })
    k.box(3.9, 0.16, 1.9, '#f2e4c8', { y: 0.24, z: -6.4, m: 'gloss' })
    k.box(1.9, 0.85, 0.6, '#efe2cc', { y: 0.74, z: -6.95, m: 'gloss' })
    for (const x of [-0.7, -0.45, 0.45, 0.7]) k.at(x, 1.17, -6.95, 0, () => P.candle(k, { h: 0.26 }))
    for (const sx of [-1, 1]) {
      k.at(sx * 1.75, 0.16, -5.4, 0, () => {
        k.cyl(0.05, 0.05, 1.3, '#f0b83a', { y: 0.65, m: 'metal', seg: 10 })
        k.box(0.4, 0.05, 0.4, '#f0b83a', { y: 0.03, m: 'metal' })
        k.cyl(0.14, 0.08, 0.06, '#f0b83a', { y: 1.32, m: 'metal' })
        k.at(0, 1.34, 0, 0, () => P.candle(k, { h: 0.34 }))
      })
      k.box(0.12, 2.5, 0.12, '#ffffff', { x: sx * 1.05, y: 1.4, z: -5.25 })
      for (let i = 0; i < 8; i++) P.rose(k, sx * (1.05 + ((i * 3) % 4) * 0.03 - 0.05), 0.35 + i * 0.32, -5.18, ['#ffffff', '#ffb8c8', '#ffd8e0'][i % 3], 0.1)
      for (let i = 0; i < 4; i++) k.box(0.2, 0.05, 0.1, '#4f9a4a', { x: sx * 1.05, y: 0.6 + i * 0.6, z: -5.12, rz: i * 0.8, noShadow: true })
    }
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI
      P.rose(k, Math.cos(a) * 1.05, 2.62 + Math.sin(a) * 0.55, -5.2, ['#ffffff', '#ffb8c8', '#ffd8e0'][i % 3], 0.13)
    }
    k.at(0, 4.3, 0.2, 0, () => P.chandelier(k, { arms: 8, r: 0.75, drop: 0.8, color: '#f0b83a' }))
    // Pews with bows.
    for (let r = 0; r < 6; r++) for (const sx of [-1, 1]) k.at(sx * 2, 0, -3.95 + r * 1.65, 0, () => {
      P.pew(k, { w: 2.3 })
      const c = r % 2 ? '#ffb8c8' : '#ffffff'
      P.rose(k, -sx * 1.2, 1.12, -0.22, c, 0.07)
      k.box(0.06, 0.34, 0.02, '#ffe4d0', { x: -sx * 1.2, y: 0.88, z: -0.28, rz: 0.1 })
    })
    k.at(0, 0, 1.8, 0, () => P.chair(k, { color: '#ffffff', leg: '#f0b83a', cushion: '#ffb8c8' }))
    k.at(-0.02, 0.32, -5.0, 0, () => P.lectern(k, { wood: '#4a2414', h: 0.98 }))
    k.box(0.42, 0.05, 0.3, '#ffffff', { x: -0.02, y: 1.4, z: -5.0, rx: 0.18 })
    // The priest, the couple, the guests.
    s.watcherIs({ skin: '#e8a86a', hair: 'side', hairColor: '#f0b83a', shirt: '#1c1a22', robe: true, collar: '#ffffff', sash: '#f0b83a', voice: 0.7 }, { x: -0.02, y: 0.32, z: -5.5, yaw: 0 })
    s.vars.groom = s.npc({ skin: '#f3cba4', hair: 'side', hairColor: '#2b1b12', shirt: '#ffffff', jacket: '#1c1c2a', bowtie: '#1c1c2a', pants: '#1c1c2a', voice: 0.9 }, { x: -0.62, y: 0.16, z: -4.5, yaw: 1.9 })
    s.vars.bride = s.npc({ skin: '#c98f62', hair: 'bun', hairColor: '#3b2618', hat: 'veil', shirt: '#ffffff', dress: true, gown: true, voice: 1.3 }, { x: 0.62, y: 0.16, z: -4.5, yaw: -1.9 })
    const guest = (x, r, o) => s.npc({ ...o }, { x, z: -3.98 + r * 1.65, yaw: Math.PI, sit: true, pose: 'lap' })
    s.vars.aunt = guest(1.45, 0, { skin: '#f3cba4', hat: 'sun', hatColor: '#e07ab0', hair: 'bob', hairColor: '#8f8f98', shirt: '#c84a8a', pearls: true, voice: 1.35 })
    guest(-1.4, 0, { skin: '#6f452b', hair: 'short', hairColor: '#1c1410', shirt: '#ffffff', jacket: '#3a5a8a', voice: 0.8 })
    guest(-2.6, 2, { skin: '#ffd9bb', hair: 'long', hairColor: '#c9973f', shirt: '#2fae8a', voice: 1.2 })
    guest(2.4, 1, { skin: '#e8b88a', hair: 'balding', hairColor: '#8f8f98', shirt: '#d9d3c8', jacket: '#6a5a4a', voice: 0.75 })
    guest(2.6, 3, { skin: '#9a6540', hair: 'tails', hairColor: '#1c1410', shirt: '#ffd23c', voice: 1.5 })
    guest(-2.6, 3, { skin: '#f0c49a', hat: 'top', hatColor: '#22242c', hair: 'short', shirt: '#ffffff', jacket: '#22242c', moustache: '#4a2f1c', voice: 0.7 })
    s.seatNpc(1, { hair: 'bun', hairColor: '#7a4a24', shirt: '#8a54c8', dress: true }, { pose: 'lap' })
    s.seatNpc(2, { hair: 'spiky', hairColor: '#4a2f1c', shirt: '#ffffff', jacket: '#7a3040' }, { pose: 'lap' })
    s.second = s.vars.aunt
  },
  tick(s, dt, t) {
    if (s.state === 'danger' && Math.floor(t / 6) !== s.vars.vow) {
      s.vars.vow = Math.floor(t / 6)
      s.say(s.watcher, ['📖 In sickness and in health...', '📖 Love is patient...', '📖 Two hearts, one nose...', '📖 For better or for worse...'], 2.2)
    }
  },
  events: {
    organ: { w: { pose: 'conduct', yaw: -0.8, face: 'sing', motion: 'sing' }, c: { face: 'sing', motion: 'sing' }, say: '🎶 Please stand... actually, sit!' },
    applause: { w: { pose: 'clap', yaw: 0.9, face: 'happy', motion: 'clap' }, c: { pose: 'clap', face: 'laugh', motion: 'clap' }, on: (s) => s.stage.fx.confetti({ x: 0, y: 3, z: -4.2 }, 30) },
    aunt: { w: { pose: 'shrug', yaw: -0.7, look: [-0.4, 0], face: 'sad' }, on: (s) => (s.vars.aunt.act('sob', 9, { face: 'cry', motion: 'sob' }), s.say(s.vars.aunt, '😭 They are SO BEAUTIFUUUL!', 3)) },
    rings: { w: { pose: 'bow', yaw: 0.5, face: 'focus', look: [0, 0.6] }, on: (s) => (s.vars.groom.act('bow', 9, { face: 'shock' }), s.vars.bride.act('shocked', 9, { face: 'angry' }), s.say(s.vars.bride, '💍 You had ONE job!', 2.2)) },
    kiss: { w: { pose: 'peek', face: 'happy' }, c: { face: 'happy', toWatcher: true }, on: (s) => (s.vars.groom.act('hold', 9, { face: 'kiss' }), s.vars.bride.act('hold', 9, { face: 'kiss' })), say: '🙈 Oh my!' },
  },
  trap: { w: { pose: 'hipsHands', face: 'sus' }, c: { face: 'sus', n: 5 }, say: '🤫 ...or forever hold your PEACE.' },
}
