// 2. Fancy Dinner: red velvet, candle light, and a date who notices everything.
import * as P from '../engine/props.js'
import { buildRoom, wallWindow } from '../engine/room.js'

function setTable(k, forTwo = true) {
  P.roundTable(k, { r: 0.78, cloth: '#ffe9c4' })
  for (const z of forTwo ? [0.46, -0.46] : [0.46]) k.at(0, 0.742, z, z > 0 ? 0 : Math.PI, () => {
    P.plate(k, { r: 0.16 })
    k.ball(0.055, '#ffcf6a', { y: 0.03, s: [1, 0.55, 1], seg: 8 }) // spaghetti
    k.ball(0.028, '#d8302a', { y: 0.062, seg: 8 })
    k.box(0.012, 0.006, 0.17, '#dfe4ec', { x: 0.21, y: 0.004, m: 'metal', r: 0 })
    k.box(0.012, 0.006, 0.17, '#dfe4ec', { x: -0.21, y: 0.004, m: 'metal', r: 0 })
    k.at(0.27, 0, -0.16, 0, () => P.wineGlass(k))
  })
}

export default {
  id: 'dinner',
  amb: 'dinner',
  light: { sky: '#ffb27a', ground: '#8a3a2a', hemi: 1.25, amb: 0.95, ambColor: '#ff9a6a', sun: 1.3, sunColor: '#ffc27a', sunPos: [2, 5, 3], sunAt: [0, 0, -1], env: 0.35, bg: '#1a0508', fog: '#1a0508', points: [{ color: '#ffab4a', power: 9, dist: 6, at: [0, 1.35, 0.4] }, { color: '#ff7a3a', power: 10, dist: 8, at: [0, 2.6, -3.4] }], exposure: 1.12 },
  pools: [[0, 0.6, 2.6, 0.5], [-2.6, -0.7, 1.8, 0.35], [2.6, -0.7, 1.8, 0.35], [0, -3.8, 2.2, 0.4]],
  seats: [
    { x: 0, z: 1.62, eye: 1.22, table: 0.74, reach: 0.6 },
    { x: -3.55, z: -0.75, yaw: -1.42, eye: 1.22, table: 0.74, reach: 0.6 },
    { x: 3.55, z: -0.75, yaw: 1.42, eye: 1.22, table: 0.74, reach: 0.6 },
  ],
  watch: { pose: 'lean', face: 'smirk' },
  idles: [{ pose: 'tea', dur: 2.5 }, { motion: 'nod', dur: 1.6, face: 'happy' }, { face: 'laugh', motion: 'laugh', dur: 1.8 }, { look: 0.7, dur: 2 }],
  lines: { sniff: ['👃 Is that the cheese?', '🤢 Waiter!', '😷 *cough*', '🤨 The fish...?'], angry: ['😳 Was that... YOU?', '😠 Excuse ME?!', '🙄 Charming.'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 9.6, d: 9.4, h: 3.3, floor: { type: 'planks', a: '#a8451f', b: '#7d2f14', tile: 2.2 }, wall: '#c4141c', wallMat: 'fabric', low: '#5a1f12', lowH: 1.02, trim: '#e39a1c', trimMat: 'metal', ceil: { type: 'beams', color: '#3a120c', beam: '#2a0f0a', n: 5 } })
    k.box(2, 0.012, 7, '#8a0f18', { y: 0.008, z: 0.4, m: 'fabric', noShadow: true })
    // The bar.
    k.at(0, 0, -3.55, 0, () => P.counter(k, { w: 4.4, body: '#5a2114', top: '#25130e' }))
    for (const x of [-1.5, 1.5]) k.at(x, 0, -2.8, 0, () => P.stool(k))
    k.at(0, 1.25, -4.62, 0, () => {
      k.box(4.6, 1.75, 0.08, '#2c100b', { y: 0.7, m: 'wood', noShadow: true })
      const cols = ['#1f5f36', '#7a1a22', '#e8c9a0', '#1f5f36', '#d9a441', '#3a2a5a', '#e8b0b8']
      for (let r = 0; r < 3; r++) {
        k.box(4.5, 0.05, 0.26, '#e39a1c', { y: r * 0.56, z: 0.13, m: 'metal', noShadow: true })
        for (let i = 0; i < 15; i++) if ((i * 7 + r * 5) % 9) k.at(-2.08 + i * 0.297, r * 0.56 + 0.025, 0.14, 0, () => P.bottle(k, { color: cols[(i * 3 + r) % cols.length], h: 0.3 + ((i * 5 + r) % 4) * 0.035, label: i % 2 ? '#f4ead0' : null }))
      }
    })
    k.picture(2.3, 0.46, (c, w, h) => {
      c.fillStyle = '#1c0608'
      c.fillRect(0, 0, w, h)
      c.shadowColor = '#ff4aa0'
      c.shadowBlur = 18
      c.fillStyle = '#ff9ac8'
      c.font = `600 ${h * 0.68}px Fredoka, cursive`
      c.textBaseline = 'middle'
      c.fillText('Bella Notte', w * 0.05, h * 0.55)
      c.shadowColor = '#ff2030'
      c.fillStyle = '#ff3a4a'
      const x = w * 0.88
      const y = h * 0.36
      const r = h * 0.17
      c.beginPath()
      c.arc(x - r * 0.9, y, r, 0, 7)
      c.arc(x + r * 0.9, y, r, 0, 7)
      c.moveTo(x - r * 1.85, y + r * 0.3)
      c.lineTo(x, y + r * 2.7)
      c.lineTo(x + r * 1.85, y + r * 0.3)
      c.fill()
    }, { y: 2.9, z: -4.5, px: 170 })
    // Windows, paintings, plants.
    for (const z of [-2.2, 1]) k.at(4.8, 1.75, z, -Math.PI / 2, () => wallWindow(k, 1.1, 1.7, { frame: '#e39a1c', sky: { top: '#0c1440', bottom: '#2a2a78', land: '#10142a', night: true }, curtain: '#a80f1a', cross: true }))
    k.at(-4.8, 1.95, -2.2, Math.PI / 2, () => P.frame(k, 1.5, 1, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#f0b45a')
      g.addColorStop(1, '#5a7a3a')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#fff2c0'
      c.beginPath()
      c.arc(w * 0.7, h * 0.35, h * 0.12, 0, 7)
      c.fill()
      c.fillStyle = '#3d5a2a'
      for (let i = 0; i < 5; i++) {
        c.beginPath()
        c.ellipse(w * (0.12 + i * 0.2), h * 0.8, w * 0.17, h * (0.2 + (i % 2) * 0.12), 0, 0, 7)
        c.fill()
      }
    }))
    for (const [x, z, r] of [[-4.75, 0.6, Math.PI / 2], [4.75, -0.6, -Math.PI / 2], [-3.4, -4.6, 0], [3.4, -4.6, 0]]) k.at(x, 1.85, z, r, () => P.wallLamp(k))
    k.at(-4.2, 0, -4.1, 0, () => P.plant(k, { h: 1.3, pot: '#7a2418' }))
    k.at(4.2, 0, -4.1, 0, () => P.plant(k, { h: 1.3, pot: '#7a2418' }))
    k.at(0, 2.42, -0.4, 0, () => P.chandelier(k, { arms: 8, r: 0.6, drop: 0.6, color: '#f0a020' }))
    // My table. The candle that flares is a part.
    k.at(0, 0, 0.62, 0, () => setTable(k))
    k.at(0.42, 0.742, 0.62, 0, () => P.candle(k, { h: 0.2 }))
    k.at(-0.44, 0.742, 0.56, 0, () => P.flowers(k, { colors: ['#e0243a', '#ff5a6a'], n: 4, h: 0.3, vase: '#ffe0e0' }))
    k.part('flame', 0.42, 1.01, 0.62, (p) => (p.ball(0.05, '#ff9a2a', { y: 0.04, s: [1, 2, 1], m: 'glow', glow: 1.4, seg: 8 }), p.ball(0.028, '#ffe98a', { y: 0.03, s: [1, 2, 1], m: 'glow', glow: 1.6, seg: 8 })), { shadow: false }).scale.setScalar(0.4)
    k.part('menu', 0, 1.15, -0.04, (p) => (p.box(0.46, 0.42, 0.02, '#5a0f16', { r: 0.01 }), p.box(0.36, 0.05, 0.004, '#ffd66a', { y: 0.08, z: 0.012, m: 'metal' }), p.box(0.24, 0.02, 0.004, '#ffd66a', { z: 0.012, m: 'metal' })))
    k.at(0, 0, 1.68, 0, () => P.fancyChair(k))
    k.at(0, 0, -0.42, Math.PI, () => P.fancyChair(k))
    // Side tables, with the other two player seats.
    for (const sx of [-1, 1]) {
      k.at(sx * 2.55, 0, -0.62, 0, () => (setTable(k, false), k.at(0, 0.742, 0, 0, () => P.candle(k))))
      k.at(sx * 3.6, 0, -0.75, sx < 0 ? -1.42 : 1.42, () => P.fancyChair(k))
      k.at(sx * 2.5, 0, -1.75, Math.PI, () => P.fancyChair(k))
    }
    s.watcherIs({ skin: '#f0c49a', hair: 'side', hairColor: '#6b2a16', shirt: '#7a5236', jacket: '#7a5236', lapel: '#5a3a24', vest: '#c4202b', bowtie: '#20140e', voice: 0.95 }, { x: 0, z: -0.46, yaw: 0, sit: true, pose: 'lean' })
    s.vars.waiter = s.npc({ skin: '#c98f62', hair: 'short', hairColor: '#1c1410', shirt: '#ffffff', vest: '#1c1c26', bowtie: '#1c1c26', pants: '#1c1c26', moustache: '#1c1410', apron: '#f4f1e8', voice: 0.75 }, { x: -1.45, z: -2.6, yaw: 0.4, pose: 'hold' })
    s.second = s.vars.waiter
    s.vars.fiddler = s.npc({ skin: '#ffd9bb', hair: 'long', hairColor: '#e6c66a', shirt: '#3a1a5a', dress: true, gown: true, voice: 1.2 }, { x: 1.75, z: -2.35, yaw: -0.5 })
    k.part('violin', 1.55, 1.36, -2.0, (p) => (p.box(0.1, 0.05, 0.26, '#a8501c', { m: 'gloss', r: 0.022 }), p.box(0.026, 0.024, 0.2, '#2a1410', { z: 0.22 }), p.box(0.008, 0.008, 0.5, '#f4ead0', { y: 0.05, x: 0.02, ry: 1.2 })), { ry: -0.9 })
    s.npc({ skin: '#6f452b', hair: 'bun', hairColor: '#1c1410', shirt: '#c43a6a', dress: true, pearls: true, voice: 1.3 }, { x: -2.5, z: -1.8, yaw: 0, sit: true })
    s.npc({ skin: '#f3cba4', hair: 'short', hairColor: '#c9973f', shirt: '#ffffff', jacket: '#20263a', tie: '#c4202b', voice: 0.85 }, { x: 2.5, z: -1.8, yaw: 0, sit: true })
    s.seatNpc(1, { hair: 'side', shirt: '#ffffff', jacket: '#1c1c26', bowtie: '#1c1c26' })
    s.seatNpc(2, { hair: 'long', shirt: '#1f6f5a', dress: true })
  },
  tick(s, dt, t) {
    if (s.live !== s.def.events.menu) s.parts.menu.visible = false
    else s.parts.menu.visible = true
    const f = s.parts.flame
    s.vars.flare = Math.max(0, (s.vars.flare ?? 0) - dt * 0.9)
    const k = 0.4 + s.vars.flare * 3 + Math.sin(t * 17) * 0.04 + Math.sin(t * 29) * 0.03
    f.scale.set(k * 0.9, k * 1.15, k * 0.9)
    s.stage.points[0].intensity = 9 + Math.sin(t * 13) * 0.7 + Math.sin(t * 7.3) * 0.6 + s.vars.flare * 26
  },
  events: {
    phone: { w: { pose: 'phone', face: 'focus', look: [0, 0.5] }, say: '📱 Sorry, one second...' },
    menu: { w: { pose: 'read', face: 'focus', look: [0, 0.35] }, tick: (s, dt) => s.move('menu', { y: 0 }, 9, dt), off: (s) => (s.parts.menu.position.y = -3), say: '📖 What even is a truffle?' },
    violin: { w: { pose: 'clap', yaw: -0.9, face: 'happy', look: [-0.4, 0] }, c: { n: 4, face: 'happy', motion: 'nod' }, tick: (s, dt, t) => (s.vars.fiddler.act('violin', 0.2, { motion: 'bow', face: 'sing' }), (s.parts.violin.rotation.z = Math.sin(t * 6) * 0.12)), say: '🎻 How romantic!' },
    cork: { w: { pose: 'cheer', yaw: 0.8, face: 'laugh', motion: 'bounce' }, c: { pose: 'cheer', face: 'laugh', motion: 'bounce' }, on: (s) => s.stage.fx.confetti({ x: -1.4, y: 1.6, z: -2.2 }, 20), say: '🥂 CHEERS!' },
    mirror: { w: { pose: 'peek', yaw: 1.3, face: 'kiss', look: [0.5, 0] }, say: '💅 Do I look okay?' },
  },
  trap: { w: { pose: 'shocked', face: 'shock' }, on: (s) => (s.vars.flare = 1), say: '🔥 The CANDLE?!' },
}
