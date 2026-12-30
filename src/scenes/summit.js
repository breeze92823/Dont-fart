// 30. The World Peace Summit: every leader, every camera, one chance not to start a war.
import * as P from '../engine/props.js'
import { buildRoom } from '../engine/room.js'

const FLAGS = [['#d42a2a', '#ffffff', '#2f5fd0'], ['#2f9a4a', '#ffd23c', '#d42a2a'], ['#ffffff', '#4ab0f0', '#ffffff'], ['#ff8a2a', '#ffffff', '#2f9a4a'], ['#17131f', '#d42a2a', '#ffd23c'], ['#8a4ad8', '#ffffff', '#ff8ab8'], ['#2f5fd0', '#ffd23c', '#2f5fd0'], ['#4ac8b0', '#ffffff', '#ff6a5a']]
const screen = (mode, t) => (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#0c2a6a')
  g.addColorStop(1, '#2f7ad8')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  c.textAlign = 'center'
  if (mode === 'listen') {
    c.fillStyle = '#d42a2a'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#ffffff'
    c.font = `900 ${h * 0.2}px Montserrat`
    c.fillText('LIVE', w / 2, h * 0.38)
    c.font = `600 ${h * 0.13}px Fredoka`
    c.fillText('8,000,000,000 watching', w / 2, h * 0.66, w * 0.9)
    return
  }
  c.strokeStyle = '#ffffff'
  c.lineWidth = h * 0.016
  c.beginPath()
  c.arc(w * 0.5, h * 0.4, h * 0.27, 0, 7)
  c.stroke()
  for (let i = 1; i < 4; i++) (c.beginPath(), c.ellipse(w * 0.5, h * 0.4, h * 0.27 * Math.abs(Math.sin(i * 0.8 + t * 0.2)), h * 0.27, 0, 0, 7), c.stroke())
  c.fillStyle = '#ffffff'
  c.font = `900 ${h * 0.13}px Montserrat`
  c.fillText('WORLD PEACE SUMMIT', w / 2, h * 0.88, w * 0.94)
}
export default {
  id: 'summit',
  amb: 'crowd',
  light: { sky: '#fff0d8', ground: '#a07a5a', hemi: 1.8, amb: 1.15, ambColor: '#ffe4bc', sun: 2.4, sunColor: '#ffe8b8', sunPos: [2, 8, 3], sunAt: [0, 0, -1], shadow: 8, env: 0.5, bg: '#3a2a24', fog: '#6a5040', fogNear: 14, fogFar: 40, points: [{ color: '#ffd88a', power: 26, dist: 10, at: [0, 3.6, -1.5] }, { color: '#ffffff', power: 0.01, dist: 9, at: [0, 2.6, 0.5] }], exposure: 1.05 },
  pools: [[0, -0.8, 3.6, 0.5]],
  seats: [
    { x: 0, z: 2.75, eye: 1.26, table: 0.76, reach: 0.62 },
    { x: -2.95, z: 0.75, yaw: -1, eye: 1.26, table: 0.76, reach: 0.62 },
    { x: 2.95, z: -0.2, yaw: 1.1, eye: 1.26, table: 0.76, reach: 0.62 },
  ],
  watch: { pose: 'hold', face: 'sus' },
  idles: [{ pose: 'write', motion: 'write', dur: 3 }, { pose: 'phone', dur: 2.5 }, { face: 'sleep', dur: 3 }, { motion: 'nod', dur: 1.6 }, { look: 0.8, dur: 1.3, face: 'sus' }, { look: -0.8, dur: 1.3, face: 'sus' }, { pose: 'tea', motion: 'sip', dur: 2.4 }],
  lines: { sniff: ['👃 A chemical weapon?!', '🤢 We demand sanctions!', '😷 I call for a resolution', '🌍 Climate change is REAL'], angry: ['🌐 THIS MEANS WAR!', '😡 On LIVE television?!', '🕊️ The DOVE fainted!'], blame: ['👉 It came from YOUR country!', '👉 We have satellites!', '🙅 We deny everything!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 13, d: 13, h: 5.6, floor: { type: 'carpet', a: '#2a4a8a', b: '#1f3a70', tile: 2.6 }, wall: '#e8d0a8', low: '#6b3d20', lowH: 1.5, trim: '#ffc83a', trimMat: 'metal', ceil: { type: 'plain', color: '#f4e4c4' } })
    k.cyl(4.2, 4.2, 0.012, '#ffc83a', { y: 0.007, z: -0.7, m: 'fabric', seg: 56, noShadow: true })
    k.cyl(4.05, 4.05, 0.014, '#22408a', { y: 0.008, z: -0.7, m: 'fabric', seg: 56, noShadow: true })
    // Stage, screen, lectern, flags of every nation.
    k.box(9, 0.36, 2.2, '#6b3d20', { y: 0.18, z: -5.4, m: 'wood' })
    k.box(9.1, 0.05, 2.3, '#ffc83a', { y: 0.37, z: -5.4, m: 'metal' })
    k.at(0, 3.15, -6.45, 0, () => (k.box(4.9, 2.4, 0.12, '#17131f', { z: 0.02, m: 'gloss' }), k.picture(4.7, 2.2, screen('peace', 0), { z: 0.09, px: 90, name: 'screen' })))
    FLAGS.forEach((f, i) => k.at((i < 4 ? -4.3 : 2.75) + (i % 4) * 0.52, 0.38, -6, 0, () => P.flagStand(k, f, { h: 2.3 })))
    k.at(0, 0.38, -4.85, 0, () => (P.lectern(k, { wood: '#6b3d20', front: '#ffc83a' }), k.at(-0.15, 1.16, 0, 0, () => P.deskMic(k)), k.at(0.15, 1.16, 0, 0, () => P.deskMic(k))))
    // The ring table: segments around an open middle with the dove.
    const N = 11
    for (let i = 0; i < N; i++) {
      const a = -2.42 + (i / (N - 1)) * 4.84
      k.at(Math.sin(a) * 2.5, 0, -0.7 + Math.cos(a) * 2.75, a, () => {
        k.box(1.5, 0.07, 0.72, '#8a5230', { y: 0.725, m: 'wood', r: 0.02 })
        k.box(1.42, 0.62, 0.06, '#6b3d20', { y: 0.38, z: -0.26, m: 'wood' })
        k.box(1.44, 0.06, 0.07, '#ffc83a', { y: 0.6, z: -0.265, m: 'metal' })
        k.at(0.3, 0.76, -0.06, Math.PI, () => P.deskMic(k))
        k.at(-0.3, 0.76, 0.02, 0, () => P.paper(k))
        FLAGS[i % 8].forEach((c, j) => k.box(0.12, 0.028, 0.008, c, { x: 0.05, y: 0.98 - j * 0.028, z: -0.12, r: 0, noShadow: true }))
        k.cyl(0.004, 0.004, 0.26, '#ffc83a', { x: -0.01, y: 0.88, z: -0.12, seg: 5, noShadow: true })
        if (i % 2) k.at(0.5, 0.76, 0.1, 0, () => P.waterBottle(k), 0.8)
      })
    }
    k.cyl(0.42, 0.5, 0.8, '#ffffff', { y: 0.4, z: -1, m: 'gloss', seg: 20 })
    k.part('dove', 0, 0.98, -1, (p) => {
      p.ball(0.15, '#ffffff', { s: [0.8, 0.8, 1.3], m: 'gloss', seg: 12 })
      p.ball(0.085, '#ffffff', { y: 0.15, z: 0.14, m: 'gloss' })
      p.cone(0.022, 0.07, '#ff9a3a', { y: 0.15, z: 0.25, rx: Math.PI / 2, seg: 6 })
      for (const x of [-0.045, 0.045]) p.ball(0.013, '#17131f', { x, y: 0.18, z: 0.2, seg: 6 })
      p.box(0.16, 0.02, 0.2, '#ffffff', { y: 0.02, z: -0.24, rx: 0.2 })
      for (const x of [-1, 1]) p.box(0.2, 0.02, 0.2, '#f0f4fa', { x: x * 0.17, y: 0.05, rz: x * 0.5 })
      p.box(0.1, 0.012, 0.03, '#4aa84a', { y: 0.13, z: 0.27 })
    })
    for (const sx of [-1, 1]) {
      k.at(sx * 5.6, 0, -3.6, 0, () => P.column(k, { h: 5.5, r: 0.28, color: '#fff4e0', cap: '#ffc83a' }))
      k.at(sx * 5.6, 0, 0.6, 0, () => P.column(k, { h: 5.5, r: 0.28, color: '#fff4e0', cap: '#ffc83a' }))
      k.at(sx * 4.9, 0, -2.2, sx * -1.9, () => P.tripodCamera(k, { big: true }))
      // Translators' booths.
      k.at(sx * 6.1, 2.9, -1.5, (-sx * Math.PI) / 2, () => (k.box(3, 1.3, 0.3, '#6b3d20', { m: 'wood' }), k.box(2.7, 0.85, 0.04, '#a8dcf0', { y: 0.08, z: 0.16, m: 'gloss' }), [-0.85, 0, 0.85].forEach((x, i) => (k.box(0.28, 0.28, 0.1, ['#f3cba4', '#6f452b', '#c98f62'][i], { x, y: 0.02, z: 0.19 }), k.box(0.34, 0.06, 0.1, '#17131f', { x, y: 0.19, z: 0.19 })))))
    }
    k.at(0, 4.3, -0.8, 0, () => P.chandelier(k, { arms: 12, r: 1.2, drop: 0.9, color: '#ffc83a' }))
    k.at(0, 0, 2.85, 0, () => P.officeChair(k, { color: '#6a1a2a', back: 0.75 }))
    const ring = (a, r = 3.15) => ({ x: Math.sin(a) * r * 0.93, z: -0.7 + Math.cos(a) * r * 1.02, yaw: a + Math.PI })
    s.watcherIs({ skin: '#6f452b', hair: 'side', hairColor: '#8a8a96', shirt: '#ffffff', jacket: '#22305a', tie: '#ffc83a', sash: '#4ab0f0', glasses: '#22242c', voice: 0.65, scale: 1.06 }, { x: 0, y: 0.72, z: -5.3, yaw: 0 })
    const leaders = [
      [-2.42, { skin: '#f3cba4', hat: 'top', hatColor: '#17131f', hair: 'short', shirt: '#ffffff', jacket: '#17131f', bowtie: '#17131f', moustache: '#4a2f1c', voice: 0.7 }],
      [-1.94, { skin: '#c98f62', hat: 'hood', hatColor: '#ffffff', shirt: '#ffffff', robe: true, beard: '#1c1410', voice: 0.6 }],
      [1.94, { skin: '#ffd9bb', hair: 'bun', hairColor: '#e6c66a', shirt: '#d42a5a', jacket: '#d42a5a', pearls: true, voice: 1.2 }],
      [2.42, { skin: '#e8b88a', hat: 'captain', hair: 'short', shirt: '#4a6a3a', jacket: '#4a6a3a', badge: '#ffc83a', shades: true, voice: 0.55 }],
      [0.62, { skin: '#6f452b', hair: 'afro', hairColor: '#1c1410', shirt: '#ff8a2a', dress: true, earrings: '#ffc83a', voice: 1.1 }],
    ]
    for (const [a, o] of leaders) s.npc(o, { ...ring(a), sit: true, pose: 'write' })
    s.vars.cam = s.npc({ skin: '#f0c49a', hat: 'headset', hair: 'short', shirt: '#22242c', pants: '#3a4258', voice: 0.9 }, { x: 4.6, z: -2.75, yaw: -1.9, pose: 'photo' })
    s.second = s.crowd[2]
    for (const i of [1, 2]) k.at(s.def.seats[i].x * 1.03, 0, s.def.seats[i].z, s.def.seats[i].yaw, () => P.officeChair(k, { color: '#6a1a2a', back: 0.75 }))
    s.seatNpc(1, { hair: 'long', shirt: '#2f8f5a', jacket: '#2f8f5a', sash: '#ffd23c' }, { pose: 'write' })
    s.seatNpc(2, { hair: 'balding', shirt: '#ffffff', jacket: '#4a4a5a', tie: '#2f86ff' }, { pose: 'write' })
    s.vars.mode = 'peace'
  },
  tick(s, dt, t) {
    if ((s.vars.d = (s.vars.d ?? 0) - dt) < 0) (s.vars.d = 0.25, s.parts.screen.userData.redraw(screen(s.vars.mode, t)))
    const d = s.parts.dove
    d.rotation.y = Math.sin(t * 0.7) * 0.7
    d.position.y = 0.98 + Math.abs(Math.sin(t * 2.1)) * 0.03
    const p = s.stage.points[1]
    p.intensity = Math.max(0.01, p.intensity - dt * 160)
    if (s.live === s.def.events.photo && Math.random() < dt * 6) p.intensity = 60
  },
  events: {
    anthem: { w: { pose: 'salute', yaw: 0.7, face: 'sing', motion: 'sing' }, c: { pose: 'salute', face: 'sing', motion: 'sing' }, say: '🎺 Please rise! ...or do not!' },
    jets: { w: { pose: 'shocked', yaw: 1.3, look: [0, -0.5], face: 'shock' }, c: { look: [0, -0.5], face: 'shock' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.42)), say: '✈️ PEACEFUL jets! PEACEFUL!' },
    translators: { w: { pose: 'shrug', yaw: -0.9, face: 'angry' }, c: { pose: 'point', face: 'angry', motion: 'shake' }, say: '🗯️ Qué? Nani? WAS?!' },
    signing: { w: { pose: 'write', look: [0, 0.45], motion: 'write', face: 'focus' }, c: { n: 3, face: 'focus' }, say: '✍️ Does anyone have a pen?' },
    photo: { w: { pose: 'wave', yaw: -1.3, face: 'happy', motion: 'wave' }, c: { face: 'happy' }, say: '📸 My good side, please!' },
  },
  trap: { w: { pose: 'point', face: 'sus' }, c: { face: 'sus' }, on: (s) => (s.vars.mode = 'listen'), off: (s) => (s.vars.mode = 'peace'), say: '🌍 And now... a minute of SILENCE.' },
}
