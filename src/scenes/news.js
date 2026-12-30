// 20. Live TV News: hot lights, three cameras, and a red sign.
import * as P from '../engine/props.js'
import { buildRoom, sign } from '../engine/room.js'

const world = (mode, t) => (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, '#0a2a7a')
  g.addColorStop(1, '#1a6ae0')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  if (mode === 'weather') {
    c.fillStyle = '#5ab870'
    c.beginPath()
    c.ellipse(w * 0.4, h * 0.55, w * 0.27, h * 0.32, 0.3, 0, 7)
    c.fill()
    c.font = `${h * 0.18}px sans-serif`
    ;['☀️', '🌧️', '⛅', '💨'].forEach((e, i) => c.fillText(e, w * (0.2 + (i % 2) * 0.26), h * (0.42 + Math.floor(i / 2) * 0.32)))
    c.fillStyle = '#ffffff'
    c.font = `900 ${h * 0.09}px Montserrat`
    c.fillText('STRONG WINDS', w * 0.64, h * 0.4, w * 0.33)
    c.fillText('FROM BEHIND', w * 0.64, h * 0.52, w * 0.33)
    return
  }
  if (mode === 'heli') {
    for (let i = 0; i < 12; i++) ((c.fillStyle = i % 2 ? '#4a6a9a' : '#5a7ab0'), c.fillRect((i * w) / 12, h * (0.55 + ((i * 37) % 25) / 100), w / 12 - 3, h))
    c.fillStyle = '#ffd23c'
    const x = w * (0.45 + 0.12 * Math.sin(t))
    c.fillRect(x, h * 0.28, w * 0.16, h * 0.12)
    c.fillRect(x + w * 0.15, h * 0.31, w * 0.12, h * 0.03)
    c.fillStyle = '#ffffff'
    c.fillRect(x - w * 0.06 + Math.sin(t * 40) * w * 0.05, h * 0.25, w * 0.24, 5)
  } else {
    c.strokeStyle = 'rgba(140,200,255,.5)'
    c.lineWidth = 3
    for (let i = 0; i < 5; i++) {
      c.beginPath()
      c.ellipse(w * 0.5, h * 0.42, h * 0.32 * Math.abs(Math.cos(i * 0.62 + t * 0.3)), h * 0.32, 0, 0, 7)
      c.stroke()
    }
    for (let i = -2; i <= 2; i++) (c.beginPath(), c.moveTo(w * 0.5 - h * 0.3, h * (0.42 + i * 0.11)), c.lineTo(w * 0.5 + h * 0.3, h * (0.42 + i * 0.11)), c.stroke())
  }
  c.fillStyle = '#d42a2a'
  c.fillRect(0, h * 0.78, w, h * 0.12)
  c.fillStyle = '#ffffff'
  c.font = `900 ${h * 0.08}px Montserrat`
  c.fillText('BREAKING: LOCAL PERSON HOLDS IT IN   •   EXPERTS WORRIED   •', w * 0.02 - ((t * 60) % (w * 0.5)), h * 0.87)
}
export default {
  id: 'news',
  amb: 'hum',
  light: { sky: '#dce8ff', ground: '#4a5a8a', hemi: 1.6, amb: 1.05, ambColor: '#b8ccff', sun: 2.5, sunColor: '#fff6e4', sunPos: [1.5, 6, 4], sunAt: [0, 0, -1], shadow: 6.5, env: 0.55, bg: '#101a34', points: [{ color: '#4a9aff', power: 16, dist: 8, at: [0, 2, -4] }, { color: '#ff2a3a', power: 0.01, dist: 6, at: [2.4, 2.7, -1.6] }], exposure: 1.08 },
  pools: [[0, 0, 3, 0.5]],
  seats: [
    { x: 0, z: 2.15, eye: 1.26, reach: 0.6 },
    { x: -2.75, z: 0.3, yaw: -0.85, eye: 1.26, reach: 0.6 },
    { x: 2.75, z: -0.4, yaw: 0.95, eye: 1.26, reach: 0.6 },
  ],
  watch: { pose: 'hold', face: 'smirk' },
  idles: [{ pose: 'hold', motion: 'type', dur: 3 }, { pose: 'point', dur: 1.8 }, { motion: 'nod', dur: 1.5 }, { pose: 'phone', dur: 3 }],
  lines: { sniff: ['👃 Is this going out LIVE?', '🤢 Smell-o-vision!', '😷 Cut to commercial!', '🎧 Control room, evacuate!'], angry: ['📺 We... apologise to our viewers', '😡 That was LIVE!', '🎙️ And now: a STINK alert'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 10, d: 10, h: 4.2, floor: { type: 'marble', a: '#22305a', b: '#4a6ab0', tile: 2.2 }, wall: '#1a2a5a', wallMat: 'gloss', trim: '#4a9aff', trimMat: 'glow', ceil: { type: 'plain', color: '#12182e' } })
    k.box(6.2, 0.14, 3.4, '#2a4a9a', { y: 0.07, z: -2.4, m: 'gloss' })
    k.box(6.3, 0.03, 3.5, '#6ab8ff', { y: 0.03, z: -2.4, m: 'glow', glow: 1.1 })
    k.at(0, 2.05, -4.95, 0, () => (k.box(5.8, 2.7, 0.1, '#0c1226', { z: 0.02, m: 'gloss' }), k.picture(5.6, 2.5, world('globe', 0), { z: 0.08, px: 90, name: 'wall' })))
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) k.box(0.12, 3, 0.1, ['#4a9aff', '#ff4a6a'][i % 2], { x: sx * (3.3 + i * 0.4), y: 2, z: -4.85, m: 'glow', glow: 0.95 })
    // The news desk: curved, glossy, with a glowing strip and the logo.
    k.at(0, 0.14, -2.3, 0, () => {
      for (let i = -3; i <= 3; i++) k.at(Math.sin(i * 0.2) * 1.9, 0, Math.cos(i * 0.2) * 1.9 - 1.55, i * 0.2, () => {
        k.box(0.42, 0.86, 0.12, '#f4f7ff', { y: 0.45, m: 'gloss' })
        k.box(0.42, 0.1, 0.13, '#4a9aff', { y: 0.2, m: 'glow', glow: 1.1 })
        k.box(0.44, 0.06, 0.55, '#22305a', { y: 0.91, z: -0.15, m: 'gloss' })
      })
      k.picture(1, 0.4, (c, w, h) => {
        c.clearRect(0, 0, w, h)
        c.fillStyle = '#d42a2a'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#ffffff'
        c.font = `900 ${h * 0.62}px Montserrat`
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText('GAS TV', w / 2, h * 0.54)
      }, { y: 0.52, z: 0.42, px: 160 })
      k.at(-0.42, 0.94, 0.12, 0, () => P.paper(k))
      k.at(0.72, 0.94, 0.02, -0.4, () => P.mug(k, { color: '#4a9aff' }))
    })
    // ON AIR sign, cameras, lights, cables.
    k.at(2.75, 2.95, -2.9, -0.4, () => (k.box(1.3, 0.5, 0.14, '#1a1a24', { m: 'gloss' }), k.picture(1.18, 0.38, sign(['ON AIR'], { bg: '#3a0a10', fg: '#8a3a44' }), { z: 0.08, px: 170, name: 'onair' }), k.cyl(0.02, 0.02, 1.2, '#3a4258', { y: 0.8, m: 'metal' })))
    k.at(-1.25, 0, 0.45, Math.PI - 0.35, () => P.tripodCamera(k, { big: true, h: 1.15 }))
    k.at(1.35, 0, 0.15, Math.PI + 0.45, () => P.tripodCamera(k, { big: true, h: 1.15 }))
    k.box(9, 0.1, 0.1, '#3a4258', { y: 3.85, z: 0.4, m: 'metal', noShadow: true })
    for (let i = 0; i < 5; i++) k.at(-3.2 + i * 1.6, 3.6, 0.4, 0, () => (k.box(0.4, 0.32, 0.3, '#17131f', { rx: 0.5 }), k.box(0.32, 0.24, 0.03, '#fff8e0', { y: -0.09, z: -0.15, rx: 0.5, m: 'glow', glow: 1.4 })))
    for (let i = 0; i < 9; i++) k.cyl(0.018, 0.018, 0.55, '#17131f', { x: -1.2 - Math.sin(i * 0.9) * 0.14, y: 0.02, z: 0.9 + i * 0.5, rx: Math.PI / 2, rz: Math.cos(i * 0.9) * 0.35, seg: 6 })
    k.at(0, 0, 2.2, 0, () => P.stool(k, { color: '#4a9aff', h: 0.5 }))
    k.at(-2.8, 0, 0.34, -0.85, () => P.officeChair(k, { color: '#2a4a9a' }))
    k.at(2.8, 0, -0.36, 0.95, () => P.officeChair(k, { color: '#2a4a9a' }))
    k.at(-3.9, 0, -1.6, 1.1, () => P.console_(k, { w: 1.6, color: '#3a4258' }))
    s.watcherIs({ skin: '#f3cba4', hair: 'side', hairColor: '#c9973f', shirt: '#ffffff', jacket: '#22305a', tie: '#d42a2a', badge: '#ffd23c', voice: 0.8 }, { x: -0.1, y: 0.14, z: -2.6, yaw: 0, sit: true })
    s.vars.weather = s.npc({ skin: '#6f452b', hair: 'long', hairColor: '#1c1410', shirt: '#ffd23c', dress: true, earrings: '#ffffff', voice: 1.3 }, { x: 2.0, y: 0.14, z: -3.7, yaw: -0.2 })
    s.vars.cam = s.npc({ skin: '#c98f62', hat: 'headset', hair: 'short', shirt: '#17131f', pants: '#3a4258', beard: '#1c1410', voice: 0.75 }, { x: -1.15, z: 1.12, yaw: Math.PI - 0.35, pose: 'photo' })
    s.npc({ skin: '#ffd9bb', hat: 'headset', hair: 'tails', hairColor: '#ff5a9a', shirt: '#17131f', pants: '#3a4258', voice: 1.3 }, { x: 1.62, z: 0.8, yaw: Math.PI + 0.45, pose: 'photo' })
    s.second = s.vars.cam
    s.seatNpc(1, { hair: 'balding', shirt: '#8ab4e0', tie: '#22305a' }, { pose: 'lap' })
    s.seatNpc(2, { hair: 'bun', shirt: '#ffffff', jacket: '#7a2f5a' }, { pose: 'lap' })
    s.vars.mode = 'globe'
  },
  tick(s, dt, t) {
    if ((s.vars.d = (s.vars.d ?? 0) - dt) < 0) (s.vars.d = s.vars.mode === 'heli' ? 0.08 : 0.16, s.parts.wall.userData.redraw(world(s.vars.mode, t)))
    const p = s.stage.points[1]
    p.intensity = s.trapOn ? 20 + Math.sin(t * 8) * 6 : 0.01
  },
  events: {
    jingle: { w: { pose: 'conduct', yaw: 0.8, face: 'laugh', motion: 'conduct' }, c: { motion: 'bounce', face: 'happy' }, say: '🎵 Da da DAAA dum!' },
    helicopter: { w: { pose: 'hipsHands', yaw: 2.8, face: 'shock' }, c: { face: 'focus' }, on: (s) => (s.vars.mode = 'heli'), off: (s) => (s.vars.mode = 'globe'), tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.18)), say: '🚁 Bob, WHERE ARE YOU?!' },
    weather: { w: { pose: 'relax', yaw: 1.5, face: 'happy' }, on: (s) => ((s.vars.mode = 'weather'), s.vars.weather.act('point', 9, { face: 'talk' }), s.say(s.vars.weather, '🌬️ Expect GUSTS!', 2)), off: (s) => (s.vars.mode = 'globe') },
    makeup: { w: { pose: 'relax', face: 'kiss', look: [0, -0.35] }, on: (s) => s.stage.fx.cloud({ x: 0, y: 1.5, z: -2.2 }, { n: 4, size: 0.3, color: '#ffe0d0', alpha: 0.6 }), say: '💄 More powder! MORE!' },
  },
  trap: { w: { pose: 'hold', face: 'focus' }, on: (s) => s.parts.onair.userData.redraw(sign(['ON AIR'], { bg: '#ff1a2a', fg: '#ffffff' })), off: (s) => s.parts.onair.userData.redraw(sign(['ON AIR'], { bg: '#3a0a10', fg: '#8a3a44' })), say: '📺 Good evening. I am LIVE.' },
}
