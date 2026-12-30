// 9. The Dentist: lying back, mouth open, nowhere to hide.
import * as P from '../engine/props.js'
import { buildRoom, wallWindow } from '../engine/room.js'

const xray = (on) => (c, w, h) => {
  c.fillStyle = on ? '#dff4ff' : '#1a2a3a'
  c.fillRect(0, 0, w, h)
  c.fillStyle = on ? '#1a3a5a' : '#2a4a6a'
  c.beginPath()
  c.ellipse(w / 2, h / 2, w * 0.44, h * 0.42, 0, 0, 7)
  c.fill()
  c.fillStyle = on ? '#c8ecff' : '#5a7a9a'
  for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) {
    const x = w * (0.17 + i * 0.083)
    const y = h * (r ? 0.55 : 0.33)
    c.fillRect(x, y, w * 0.062, h * 0.14)
    c.fillRect(x + 4, r ? y + h * 0.12 : y - h * 0.08, w * 0.016, h * 0.09)
  }
}
export default {
  id: 'dentist',
  amb: 'hum',
  light: { sky: '#f0ffff', ground: '#a8c8c8', hemi: 2.1, amb: 1.3, sun: 1.8, sunColor: '#ffffff', sunPos: [-3, 6, 2], shadow: 5, env: 0.5, bg: '#cfeef0', points: [{ color: '#fff6d8', power: 7, dist: 4, at: [0.2, 2.1, 0.2] }], exposure: 1.02 },
  pools: [[0, 0.4, 2, 0.5]],
  seats: [
    { x: 0, z: 1.5, eye: 1.16, reach: 0.5 },
    { x: -3, z: -0.9, yaw: -1.25, eye: 1.22, reach: 0.6 },
    { x: 2.95, z: -1.9, yaw: 1.05, eye: 1.22, reach: 0.6 },
  ],
  watch: { pose: 'hold', face: 'focus' },
  idles: [{ pose: 'phone', dur: 3 }, { face: 'grit', motion: 'tremble', dur: 2.5 }, { pose: 'read', dur: 4 }, { motion: 'nod', dur: 1.5 }],
  lines: { sniff: ['👃 Is that your breath?', '😷 Good thing I wear a mask', '🤢 More mint, please!', '😵 I need air'], angry: ['🦷 That was NOT a tooth!', '😠 Did you just...?!', '😡 RINSE. NOW.'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 7.4, d: 7.6, h: 3, floor: { type: 'checker', a: '#f4fbfb', b: '#9adad8', tile: 2 }, wall: '#dff6f4', low: '#5ac8c0', lowH: 1, lowMat: 'gloss', trim: '#ffffff', ceil: { type: 'tiles', color: '#ffffff', line: '#d8e8e8', step: 1.2, lamps: [[-1.5, -1.6, 1.2, 0.6], [1.5, -1.6, 1.2, 0.6]] } })
    // My chair: foot end in front of me.
    k.at(0, 0, 0.9, 0, () => {
      k.box(0.72, 0.16, 1.5, '#ff8a7a', { y: 0.52, z: -0.35, r: 0.07, m: 'gloss' })
      k.box(0.62, 0.14, 0.6, '#ff8a7a', { y: 0.42, z: -1.25, rx: 0.3, r: 0.06, m: 'gloss' })
      k.cyl(0.13, 0.2, 0.45, '#e8eef0', { y: 0.22, m: 'metal' })
      k.box(0.8, 0.06, 1.1, '#e8eef0', { y: 0.03, r: 0.03, m: 'gloss' })
      for (const x of [-0.45, 0.45]) k.box(0.1, 0.08, 0.6, '#e8eef0', { x, y: 0.72, z: 0.05, r: 0.035, m: 'gloss' })
    })
    // Instrument arm with the tray, and the lamp overhead.
    k.at(1.05, 0, -0.2, 0, () => {
      k.cyl(0.05, 0.05, 1.05, '#e8eef0', { y: 0.52, m: 'metal' })
      k.cyl(0.25, 0.28, 0.05, '#e8eef0', { y: 0.025, m: 'gloss' })
      k.box(0.7, 0.04, 0.42, '#d6e2e6', { x: -0.18, y: 1.05, m: 'metal' })
      for (let i = 0; i < 6; i++) k.cyl(0.007, 0.012, 0.26, i % 2 ? '#aab4bc' : '#5ac8c0', { x: -0.45 + i * 0.09, y: 1.085, z: 0.02, rx: Math.PI / 2, m: 'metal', seg: 6 })
      k.cyl(0.035, 0.03, 0.08, '#9ae0ff', { x: 0.1, y: 1.11, m: 'gloss' })
    })
    k.at(0.3, 2.42, 0.1, 0, () => {
      k.cyl(0.025, 0.025, 0.7, '#e8eef0', { y: 0.32, m: 'metal' })
      k.box(0.62, 0.12, 0.3, '#f4f8fa', { r: 0.05, m: 'gloss' })
      for (const x of [-0.18, 0, 0.18]) k.cyl(0.07, 0.07, 0.02, '#fffbe0', { x, y: -0.065, m: 'glow', glow: 1.5 })
    })
    k.at(-1.05, 0, 0.1, 0, () => (k.cyl(0.14, 0.2, 0.85, '#ffffff', { y: 0.42, m: 'gloss' }), k.lathe([[0, 0.86], [0.14, 0.86], [0.22, 0.95], [0.2, 0.96], [0.12, 0.89]], '#ffffff', { m: 'gloss' }), k.cyl(0.015, 0.015, 0.3, '#c8d4d8', { x: -0.16, y: 1.05, m: 'metal' })))
    // Cabinets, giant tooth, X-ray screen, posters.
    k.at(-1.6, 0, -3.4, 0, () => {
      P.counter(k, { w: 3, d: 0.6, h: 0.95, body: '#ffffff', top: '#5ac8c0' })
      k.at(1, 0.95, 0, -0.2, () => {
        k.box(0.42, 0.34, 0.24, '#ffffff', { y: 0.36, r: 0.1, seg: 2, m: 'gloss' })
        for (const x of [-0.12, 0.12]) k.box(0.13, 0.26, 0.16, '#ffffff', { x, y: 0.13, r: 0.05, m: 'gloss' })
        for (const x of [-0.08, 0.08]) k.ball(0.022, '#17131f', { x, y: 0.4, z: 0.12, seg: 8 })
        k.box(0.09, 0.018, 0.01, '#17131f', { y: 0.33, z: 0.122, r: 0 })
      })
      for (let i = 0; i < 5; i++) k.cyl(0.045, 0.045, 0.16, ['#ff8a7a', '#5ac8c0', '#ffd23c', '#8ab4ff', '#b8f08a'][i], { x: -1.2 + i * 0.19, y: 1.03, m: 'gloss' })
    })
    k.at(1.75, 1.75, -3.8, 0, () => (k.box(1.75, 1.15, 0.08, '#e8eef0', { z: 0.03, m: 'gloss' }), k.picture(1.6, 1, xray(false), { z: 0.08, name: 'xray', px: 100 })))
    k.at(-3.7, 1.75, 1.3, Math.PI / 2, () => wallWindow(k, 1.6, 1.3, { blinds: true }))
    k.at(-2.6, 2.05, -3.8, 0, () => P.frame(k, 0.9, 0.9, (c, w, h) => {
      c.fillStyle = '#ffe27a'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#d42a5a'
      c.textAlign = 'center'
      c.font = `900 ${h * 0.17}px Montserrat`
      c.fillText('BRUSH', w / 2, h * 0.32)
      c.fillText('FLOSS', w / 2, h * 0.55)
      c.fillText('HOLD IT', w / 2, h * 0.78)
    }, { color: '#ffffff' }))
    for (const [x, z, r] of [[-3.1, -0.9, -1.25], [3.05, -1.9, 1.05], [-3.1, -1.9, -1.4]]) k.at(x, 0, z, r, () => P.chair(k, { color: '#ffffff', cushion: '#ff8a7a' }))
    k.at(3.2, 0, 0.4, 0, () => P.plant(k, { h: 1.2, pot: '#ffffff' }))
    s.watcherIs({ skin: '#c98f62', hair: 'short', hairColor: '#1c1410', shirt: '#ffffff', badge: '#5ac8c0', gloves: '#7ad8e8', glasses: '#22242c', pants: '#5ac8c0', extra: (b) => b.box(0.3, 0.13, 0.05, 'head', '#bff0f0', { y: 0.11, z: 0.2 }), voice: 0.9 }, { x: 0.35, z: -0.95, yaw: -0.12 })
    s.vars.nurse = s.npc({ skin: '#ffd9bb', hair: 'bun', hairColor: '#c9973f', shirt: '#ff9ab0', pants: '#ff9ab0', gloves: '#7ad8e8', voice: 1.3 }, { x: -1.35, z: -1.5, yaw: 0.6, pose: 'hold' })
    s.second = s.vars.nurse
    s.npc({ skin: '#6f452b', hair: 'afro', hairColor: '#1c1410', shirt: '#4a9ad8', voice: 1 }, { x: -3.1, z: -1.9, yaw: 1.75, sit: true, pose: 'lap', face: 'grit' })
    s.seatNpc(1, { hair: 'tails', shirt: '#ffd23c' }, { pose: 'lap', face: 'grit' })
    s.seatNpc(2, { hair: 'balding', shirt: '#7a8a5a', moustache: '#8a8a96' }, { pose: 'read' })
    k.part('tool', 0.12, 1.32, -0.42, (p) => (p.cyl(0.012, 0.012, 0.2, '#dfe8ec', { rx: 1.1, m: 'metal' }), p.cyl(0.004, 0.004, 0.06, '#aab4bc', { z: 0.11, y: -0.05, rx: 1.1, m: 'metal' })))
  },
  tick(s) {
    s.parts.tool.visible = s.live === s.def.events.drill || s.live === s.def.events.suction || s.trapOn
  },
  events: {
    drill: { w: { pose: 'hold', face: 'focus', look: [0, 0.3], motion: 'tremble' }, c: { face: 'shock', pose: 'shocked' }, tick: (s, dt, t) => ((s.parts.tool.position.x = 0.12 + Math.sin(t * 60) * 0.004), (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.16))), say: '🦷 Just a little buzz!' },
    suction: { w: { pose: 'hold', yaw: 0.5, face: 'focus' }, c: { n: 2, face: 'sus' }, on: (s) => s.vars.nurse.act('hold', 9, { face: 'focus', motion: 'type' }), say: '🌀 Open wiiiide!' },
    xray: { w: { pose: 'point', yaw: 2.7, face: 'focus' }, on: (s) => s.parts.xray.userData.redraw(xray(true)), off: (s) => s.parts.xray.userData.redraw(xray(false)), say: '🩻 Hmm. HMMMM.' },
    gloves: { w: { pose: 'clap', yaw: -2.2, look: [0, 0.4], face: 'focus' }, say: '🧤 Where are the big ones?' },
  },
  trap: { w: { pose: 'hold', face: 'focus', look: [0, 0.2] }, tick: (s, dt) => (s.watcher.root.position.z += (0.28 - s.watcher.root.position.z) * dt * 3.5), off: (s) => s.watcher.root.position.copy(s.watcher.home), say: '🔍 Let me take a CLOSER look.' },
}
