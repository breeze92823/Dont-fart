// 16. The Board Meeting: glass, graphs, and a boss who loves questions.
import * as P from '../engine/props.js'
import { buildRoom, wallWindow, windowSky } from '../engine/room.js'

const skyline = (c, w, h) => {
  windowSky(c, w, h, { top: '#3a8ae8', bottom: '#d0ecff', land: null })
  for (let i = 0; i < 18; i++) {
    const bh = h * (0.2 + ((i * 47) % 55) / 100)
    c.fillStyle = ['#6a90c0', '#88a8d0', '#5a7eb0'][i % 3]
    c.fillRect((i * w) / 18, h - bh, w / 18 + 1, bh)
  }
}
const slide = (n, lag) => (c, w, h) => {
  c.fillStyle = '#f8fbff'
  c.fillRect(0, 0, w, h)
  if (lag) {
    const col = ['#ffb04a', '#5ac8c0', '#ff7a9a', '#8a9ae8']
    for (let i = 0; i < 4; i++) {
      const x = (i % 2) * (w / 2)
      const y = Math.floor(i / 2) * (h / 2)
      c.fillStyle = col[i]
      c.fillRect(x + 4, y + 4, w / 2 - 8, h / 2 - 8)
      c.fillStyle = '#f0c49a'
      c.fillRect(x + w * 0.17, y + h * 0.1, w * 0.16, h * 0.22)
      c.fillStyle = '#17131f'
      c.fillRect(x + w * 0.2, y + h * 0.18, w * 0.02, h * 0.04)
      c.fillRect(x + w * 0.27, y + h * 0.18, w * 0.02, h * 0.04)
      c.fillRect(x + w * 0.21, y + h * 0.26, w * 0.08, h * 0.03)
    }
    for (let i = 0; i < 12; i++) {
      c.fillStyle = `hsl(${(i * 67 + n * 40) % 360} 90% 60%)`
      c.fillRect(((i * 83 + n * 31) % 100) * w * 0.01, ((i * 41 + n * 17) % 100) * h * 0.01, w * 0.14, h * 0.05)
    }
    return
  }
  c.fillStyle = '#22305a'
  c.font = `900 ${h * 0.12}px Montserrat`
  c.fillText('GAS SALES ARE UP', w * 0.05, h * 0.17)
  if (n % 2) {
    let a = -1.57
    for (const [p, col] of [[0.55, '#5ae08a'], [0.25, '#ffb04a'], [0.2, '#ff5a7a']]) {
      c.fillStyle = col
      c.beginPath()
      c.moveTo(w * 0.34, h * 0.6)
      c.arc(w * 0.34, h * 0.6, h * 0.31, a, (a += p * 6.283))
      c.fill()
    }
    c.font = `600 ${h * 0.085}px Fredoka`
    ;[['Beans', '#5ae08a'], ['Cabbage', '#ffb04a'], ['Unknown', '#ff5a7a']].forEach(([t, col], i) => ((c.fillStyle = col), c.fillRect(w * 0.62, h * (0.4 + i * 0.15), h * 0.08, h * 0.08), (c.fillStyle = '#22305a'), c.fillText(t, w * 0.69, h * (0.47 + i * 0.15))))
  } else {
    for (let i = 0; i < 6; i++) ((c.fillStyle = i === 5 ? '#ff5a7a' : '#4a9ae8'), c.fillRect(w * (0.1 + i * 0.14), h * (0.86 - i * i * 0.022 - 0.08), w * 0.09, h * (0.08 + i * i * 0.022)))
    c.strokeStyle = '#22305a'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(w * 0.07, h * 0.28)
    c.lineTo(w * 0.07, h * 0.87)
    c.lineTo(w * 0.95, h * 0.87)
    c.stroke()
  }
}
export default {
  id: 'board',
  amb: 'hum',
  light: { sky: '#eef6ff', ground: '#a8a8b8', hemi: 1.95, amb: 1.2, sun: 2.4, sunColor: '#fff6e0', sunPos: [-6, 5, 0], sunAt: [0.4, 0, -0.5], shadow: 6.5, env: 0.55, bg: '#a8ccec', points: [{ color: '#d8ecff', power: 9, dist: 6, at: [0, 1.9, -3.4] }], exposure: 1.03 },
  pools: [[0, 0, 3, 0.35]],
  seats: [
    { x: 0, z: 2.75, eye: 1.26, table: 0.76, reach: 0.62 },
    { x: -1.62, z: 0.9, yaw: -0.95, eye: 1.26, table: 0.76, reach: 0.62 },
    { x: 1.62, z: -0.35, yaw: 0.8, eye: 1.26, table: 0.76, reach: 0.62 },
  ],
  watch: { pose: 'hipsHands', face: 'sus' },
  idles: [{ pose: 'write', motion: 'write', dur: 3 }, { pose: 'phone', dur: 3 }, { face: 'sleep', dur: 3, pose: 'lean' }, { motion: 'nod', dur: 2, face: 'happy' }, { pose: 'write', motion: 'type', dur: 3 }],
  lines: { sniff: ['👃 Quarterly results?', '🤢 I need a break-out room', '😷 Let us take this OFFLINE', '📉 That stinks. The numbers, I mean.'], angry: ['😡 Is this a JOKE to you?', '📊 Who increased EMISSIONS?!', '😠 MY OFFICE. NOW.'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 8.6, d: 9.2, h: 3.1, floor: { type: 'carpet', a: '#4a5a7a', b: '#3c4b68', tile: 2 }, wall: '#eef1f6', trim: '#c4cad6', ceil: { type: 'tiles', color: '#fafbfd', step: 1.2, lamps: [[-1.8, -1.6, 0.4, 1.8], [1.8, -1.6, 0.4, 1.8], [-1.8, 1.8, 0.4, 1.8], [1.8, 1.8, 0.4, 1.8]] } })
    k.at(-4.3, 1.6, 0, Math.PI / 2, () => wallWindow(k, 7.6, 2.3, { paint: skyline, bars: 5, frame: '#3a3f4a' }))
    k.at(0, 1.72, -4.6, 0, () => (k.box(3.5, 1.95, 0.08, '#22242c', { z: 0.02, m: 'gloss' }), k.picture(3.34, 1.8, slide(1), { z: 0.07, px: 110, name: 'slide' })))
    // The table: long, dark, reflecting, full of meeting clutter.
    k.box(2.1, 0.08, 5, '#5a3a2a', { y: 0.72, z: -0.1, m: 'gloss', r: 0.035 })
    k.box(1.9, 0.02, 4.8, '#6b4632', { y: 0.765, z: -0.1, m: 'wood', r: 0.006 })
    for (const z of [-1.7, 1.5]) k.box(0.9, 0.7, 0.5, '#3a2a22', { y: 0.35, z, m: 'wood' })
    const place = (x, z, r, i) => k.at(x, 0.776, z, r, () => {
      if (i % 2) k.at(0, 0, 0, Math.PI, () => P.laptop(k))
      else k.at(0, 0, 0, 0, () => P.paper(k))
      k.at(0.34, 0, 0.05, 0, () => (i % 3 ? P.mug(k, { color: ['#ffffff', '#2f86ff', '#ff7a3a'][i % 3] }) : k.cyl(0.03, 0.026, 0.12, '#d8f0ff', { up: true, m: 'glass' })))
    })
    place(0, 2.0, 0, 2)
    ;[[-0.72, 0.9], [-0.72, -0.4], [-0.72, -1.6]].forEach(([x, z], i) => place(x, z, -Math.PI / 2, i))
    ;[[0.72, 0.9], [0.72, -0.35], [0.72, -1.6]].forEach(([x, z], i) => place(x, z, Math.PI / 2, i + 1))
    k.at(0, 0.776, 0.3, 0, () => (k.cyl(0.16, 0.18, 0.05, '#2a2d38', { y: 0.025, m: 'gloss' }), k.cyl(0.05, 0.05, 0.01, '#5aff9a', { y: 0.054, m: 'glow' })))
    k.at(0.15, 0.776, 0.95, 0, () => (k.lathe([[0, 0], [0.16, 0], [0.19, 0.03], [0, 0.03]], '#ffffff', { m: 'gloss' }), [0, 1, 2, 3].forEach((i) => k.ring(0.04, 0.02, ['#ff8ab8', '#8a5a2a', '#ffe0a0', '#ff8ab8'][i], { x: Math.cos(i * 1.57) * 0.08, y: 0.045, z: Math.sin(i * 1.57) * 0.08, rx: Math.PI / 2, seg: 10 }))))
    k.at(0, 0, 2.8, 0, () => P.officeChair(k, { color: '#2a2d38', back: 0.7 }))
    for (const z of [0.9, -0.4, -1.6]) (k.at(-1.55, 0, z, -Math.PI / 2, () => P.officeChair(k, { color: '#4a5a8a' })), k.at(1.55, 0, z, Math.PI / 2, () => P.officeChair(k, { color: '#4a5a8a' })))
    k.at(0, 2.85, -0.4, 0, () => (k.box(0.4, 0.14, 0.4, '#ffffff', { y: 0.02, m: 'gloss', noShadow: true }), k.cyl(0.05, 0.05, 0.04, '#8ac8ff', { z: -0.21, rx: Math.PI / 2, m: 'glow' })))
    k.at(3.4, 0, -3.9, 0, () => (P.counter(k, { w: 1.4, d: 0.5, h: 0.95, body: '#ffffff', top: '#3a3f4a' }), k.box(0.36, 0.42, 0.36, '#2a2d38', { x: -0.3, y: 1.16, m: 'gloss' }), k.cyl(0.07, 0.06, 0.12, '#4a2a1a', { x: -0.3, y: 1.02, z: 0.12, m: 'gloss' }), [0, 1, 2].forEach((i) => k.at(0.12 + i * 0.13, 0.95, 0, 0, () => P.mug(k)))))
    k.at(3.7, 0, 3.4, 0, () => P.plant(k, { h: 1.5, pot: '#ffffff' }))
    s.watcherIs({ skin: '#e8a884', hair: 'balding', hairColor: '#5a5a66', shirt: '#ffffff', jacket: '#22283c', tie: '#c4202b', moustache: '#5a5a66', pants: '#22283c', voice: 0.6, scale: 1.06 }, { x: 1.15, z: -3.35, yaw: -0.2 })
    const L = Math.PI / 2
    s.npc({ skin: '#6f452b', hair: 'bun', hairColor: '#1c1410', shirt: '#ffffff', jacket: '#7a2f5a', glasses: '#ffd23c', voice: 1.2 }, { x: -1.5, z: -0.4, yaw: L, sit: true, pose: 'write' })
    s.npc({ skin: '#f3cba4', hair: 'side', hairColor: '#8a5a2a', shirt: '#bcd8f4', tie: '#22305a', voice: 0.9 }, { x: -1.5, z: -1.6, yaw: L, sit: true, pose: 'lean' })
    s.npc({ skin: '#ffd9bb', hair: 'short', hairColor: '#c9973f', shirt: '#ffffff', jacket: '#3a6a5a', voice: 0.8 }, { x: 1.5, z: 0.9, yaw: -L, sit: true, pose: 'write' })
    s.npc({ skin: '#c98f62', hair: 'long', hairColor: '#1c1410', shirt: '#ffcf5a', voice: 1.3 }, { x: 1.5, z: -1.6, yaw: -L, sit: true, pose: 'write' })
    s.second = s.crowd[0]
    s.seatNpc(1, { hair: 'spiky', shirt: '#8ae0b8' }, { yaw: L, pose: 'write' })
    s.seatNpc(2, { hair: 'bob', shirt: '#ffffff', jacket: '#4a4a8a' }, { yaw: -L, pose: 'write' })
    s.vars.n = 1
  },
  events: {
    laggy: { w: { pose: 'shrug', yaw: 2.6, face: 'angry' }, c: { face: 'shock' }, tick(s, dt) {
      if ((s.vars.d = (s.vars.d ?? 0) - dt) < 0) (s.vars.d = 0.18, s.parts.slide.userData.redraw(slide(s.vars.n++, true)))
    }, off: (s) => s.parts.slide.userData.redraw(slide(1)), say: '🖥️ Can you h-h-hear me?!' },
    fan: { w: { pose: 'point', yaw: 0.7, look: [0, -0.5], face: 'angry' }, c: { look: [0, -0.4], face: 'shock' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.14)), say: '🌀 WHO BOUGHT THIS THING?!' },
    chart: { w: { pose: 'point', yaw: 2.9, face: 'happy' }, on: (s) => s.parts.slide.userData.redraw(slide((s.vars.n = s.vars.n + 1))), c: { n: 3, face: 'happy', motion: 'nod' }, say: '📈 Look at that BEAUTY.' },
    coffee: { w: { pose: 'tea', yaw: 1.7, face: 'happy', motion: 'sip' }, say: '☕ Mmm. Number nine today.' },
  },
  trap: { w: { pose: 'point', face: 'smirk' }, c: { face: 'sus' }, say: '☝️ Any questions? YOU there?' },
}
