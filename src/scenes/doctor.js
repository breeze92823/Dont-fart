// 27. The Doctor's Check-up: a paper gown, a cold stethoscope, and your tummy gurgles.
import * as P from '../engine/props.js'
import { buildRoom, wallWindow } from '../engine/room.js'

export default {
  id: 'doctor',
  amb: 'hum',
  light: { sky: '#f4fcff', ground: '#b8d0d8', hemi: 2.1, amb: 1.3, sun: 2, sunColor: '#fff8e8', sunPos: [-4.5, 6, 1.5], shadow: 5.5, env: 0.5, bg: '#d8f0f8', exposure: 1.02 },
  pools: [[0, 0.4, 2.4, 0.4]],
  seats: [
    { x: 0, z: 1.75, eye: 1.42, y: 0.12, reach: 0.56 },
    { x: -2.75, z: -0.4, yaw: -1, eye: 1.24, reach: 0.56 },
    { x: 2.75, z: -1.15, yaw: 1, eye: 1.24, reach: 0.56 },
  ],
  watch: { pose: 'read', face: 'sus' },
  idles: [{ face: 'grit', motion: 'tremble', dur: 2 }, { pose: 'phone', dur: 3 }, { pose: 'read', dur: 3 }, { motion: 'cough', pose: 'coughs', dur: 1.6 }],
  lines: { sniff: ['👃 I need a sample of THAT', '🤢 Quarantine!', '😷 Good. Mask on.', '🧪 Fascinating... and awful'], angry: ['🩺 I HEARD that. In STEREO.', '😠 That is not a cough!', '📋 "Patient: explosive."'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 7.8, d: 7.8, h: 3, floor: { type: 'checker', a: '#ffffff', b: '#b8dcec', tile: 1.7 }, wall: '#e4f4fa', low: '#4aa8d8', lowH: 1, lowMat: 'gloss', trim: '#ffffff', ceil: { type: 'tiles', color: '#ffffff', line: '#d8e4ea', step: 1.1, lamps: [[-1.6, -1.2, 1.1, 0.55], [1.6, -1.2, 1.1, 0.55], [0, 1.5, 1.1, 0.55]] } })
    // I sit on the examination table, paper roll and all.
    k.at(0, 0, 1.65, 0, () => {
      k.box(0.82, 0.14, 1.9, '#4aa8d8', { y: 0.6, z: 0.35, r: 0.05, m: 'gloss' })
      k.box(0.5, 0.012, 1.85, '#ffffff', { y: 0.677, z: 0.33, r: 0 })
      k.box(0.74, 0.5, 1.6, '#ffffff', { y: 0.28, z: 0.4, m: 'gloss' })
    })
    // Skeleton friend.
    k.part('bones', 1.75, 0, -2.75, (p) => {
      const B = '#fbf4e0'
      p.cyl(0.018, 0.018, 1.95, '#8a98a8', { y: 0.97, z: -0.08, m: 'metal', seg: 8 })
      p.cyl(0.24, 0.26, 0.04, '#8a98a8', { y: 0.02, z: -0.05, m: 'metal' })
      p.box(0.3, 0.28, 0.28, B, { y: 1.68, r: 0.06 })
      p.box(0.2, 0.08, 0.22, B, { y: 1.5, z: 0.02 })
      for (const x of [-0.07, 0.07]) p.ball(0.045, '#17131f', { x, y: 1.7, z: 0.135, seg: 8 })
      p.cyl(0.03, 0.03, 0.6, B, { y: 1.15, seg: 8 })
      for (let i = 0; i < 4; i++) p.ring(0.17 - i * 0.012, 0.016, B, { y: 1.34 - i * 0.085, rx: Math.PI / 2, seg: 14 })
      p.box(0.28, 0.11, 0.13, B, { y: 0.86, r: 0.04 })
      for (const x of [-1, 1]) {
        p.cyl(0.02, 0.02, 0.36, B, { x: x * 0.23, y: 1.2, seg: 7 })
        p.cyl(0.018, 0.018, 0.34, B, { x: x * 0.24, y: 0.84, seg: 7 })
        p.box(0.07, 0.09, 0.05, B, { x: x * 0.24, y: 0.64 })
        p.cyl(0.026, 0.026, 0.38, B, { x: x * 0.09, y: 0.62, seg: 7 })
        p.cyl(0.022, 0.022, 0.36, B, { x: x * 0.09, y: 0.26, seg: 7 })
        p.box(0.08, 0.05, 0.17, B, { x: x * 0.09, y: 0.07, z: 0.04 })
      }
    }, { ry: -0.35 })
    // Big scanner ring, desk, eye chart, posters, sink.
    k.at(-1.9, 0, -2.75, 0.3, () => {
      k.cyl(0.98, 0.98, 0.72, '#ffffff', { y: 1.1, rx: Math.PI / 2, m: 'gloss', seg: 32 })
      k.ring(0.72, 0.13, '#c8e8f4', { y: 1.1, z: 0.36, m: 'gloss', seg: 32 })
      k.cyl(0.6, 0.6, 0.02, '#1a2a3a', { y: 1.1, z: 0.365, rx: Math.PI / 2, seg: 28 })
      k.box(1.5, 0.4, 0.8, '#dfe8ee', { y: 0.2, m: 'gloss' })
      k.box(0.44, 0.1, 1.2, '#4aa8d8', { y: 0.78, z: 0.7, m: 'gloss', r: 0.04 })
      k.box(0.36, 0.66, 0.36, '#dfe8ee', { y: 0.38, z: 1, m: 'gloss' })
    })
    k.part('ring', -1.79, 1.1, -2.39, (p) => [0, 1, 2, 3, 4, 5].forEach((i) => p.box(0.1, 0.06, 0.02, ['#5cff9a', '#4ab0ff'][i % 2], { x: Math.cos(i * 1.047) * 0.72, y: Math.sin(i * 1.047) * 0.72, rz: i * 1.047, m: 'glow', glow: 1.2 })), { ry: 0.3 })
    k.at(0.35, 1.95, -3.9, 0, () => P.frame(k, 0.85, 1.25, (c, w, h) => {
      c.fillStyle = '#ffffff'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#17131f'
      c.textAlign = 'center'
      ;[['H', 0.24], ['O L', 0.17], ['D I T', 0.13], ['I N P L', 0.1], ['E A S E !', 0.08]].reduce((y, [t, z]) => ((c.font = `900 ${h * z}px Montserrat`), c.fillText(t, w / 2, y + h * z * 0.9), y + h * (z + 0.035)), h * 0.05)
    }, { color: '#c8d8e0' }))
    k.at(2.6, 0, -3.5, 0, () => (P.counter(k, { w: 1.9, d: 0.55, h: 0.92, body: '#ffffff', top: '#4aa8d8' }), k.at(-0.5, 0.92, 0, 0, () => P.monitor(k, { screen: '#3ac88a', w: 0.45 })), [0, 1, 2].forEach((i) => k.cyl(0.06, 0.06, 0.17, ['#ffb0c0', '#ffffff', '#b0e0ff'][i], { x: 0.1 + i * 0.17, y: 1.005, m: 'gloss' }))))
    k.at(-3.9, 1.7, 1.2, Math.PI / 2, () => wallWindow(k, 1.6, 1.3, { blinds: true }))
    k.at(3.9, 1.85, 0.6, -Math.PI / 2, () => P.frame(k, 0.95, 1.15, (c, w, h) => {
      c.fillStyle = '#ffe8c0'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#ff8a9a'
      c.beginPath()
      c.ellipse(w * 0.5, h * 0.55, w * 0.27, h * 0.27, 0.4, 0, 7)
      c.fill()
      c.strokeStyle = '#d84a5f'
      c.lineWidth = w * 0.035
      c.beginPath()
      for (let i = 0; i < 40; i++) c.lineTo(w * (0.34 + 0.32 * ((i % 10) / 10)), h * (0.42 + i * 0.0065 + 0.025 * Math.sin(i * 1.4)))
      c.stroke()
      c.fillStyle = '#22305a'
      c.textAlign = 'center'
      c.font = `900 ${h * 0.09}px Montserrat`
      c.fillText('YOUR GUT & YOU', w / 2, h * 0.16, w * 0.9)
    }, { color: '#ffffff' }))
    k.part('trolley', 1.15, 0, -1.15, (p) => {
      for (const y of [0.3, 0.8]) p.box(0.62, 0.035, 0.42, '#dfe8ee', { y, m: 'metal' })
      for (const x of [-0.28, 0.28]) for (const z of [-0.18, 0.18]) (p.cyl(0.014, 0.014, 0.85, '#b8c8d0', { x, y: 0.45, z, m: 'metal', seg: 6 }), p.ball(0.035, '#22242c', { x, y: 0.035, z, seg: 7 }))
      p.cyl(0.05, 0.05, 0.13, '#ffb0c0', { x: -0.18, y: 0.88, m: 'gloss' })
      p.box(0.16, 0.06, 0.1, '#4aa8d8', { x: 0.05, y: 0.845 })
      p.cyl(0.018, 0.018, 0.2, '#ffffff', { x: 0.2, y: 0.835, rz: Math.PI / 2, m: 'gloss', seg: 8 })
    })
    for (const [x, z, r] of [[-2.8, -0.38, -1], [2.8, -1.13, 1], [-3.2, 0.55, -1.4]]) k.at(x, 0, z, r, () => P.chair(k, { color: '#ffffff', cushion: '#4aa8d8' }))
    s.watcherIs({ skin: '#6f452b', hair: 'short', hairColor: '#8a8a96', shirt: '#8ad0f0', jacket: '#ffffff', lapel: '#e4eef4', stethoscope: true, glasses: '#22242c', pants: '#4a6a8a', voice: 0.75 }, { x: 0.2, z: -0.65, yaw: -0.05 })
    k.part('clip', 0.2, 1.2, -0.27, (p) => (p.box(0.24, 0.32, 0.015, '#b8743a', { m: 'wood' }), p.box(0.2, 0.27, 0.006, '#ffffff', { z: 0.01 }), p.box(0.08, 0.03, 0.02, '#c8d0d8', { y: 0.15, z: 0.01, m: 'metal' })), { ry: Math.PI })
    s.vars.nurse = s.npc({ skin: '#ffd9bb', hair: 'bun', hairColor: '#a34a24', shirt: '#4ac8b0', pants: '#4ac8b0', badge: '#ffffff', voice: 1.3 }, { x: -1.05, z: -1.55, yaw: 0.35, pose: 'hold' })
    s.second = s.vars.nurse
    s.npc({ skin: '#f3cba4', hair: 'balding', hairColor: '#8a5a2a', shirt: '#ffd23c', scale: 0.95, voice: 0.9 }, { x: -3.2, z: 0.55, yaw: 1.74, sit: true, pose: 'lap', face: 'grit' })
    s.seatNpc(1, { hair: 'tails', shirt: '#ff8ab0' }, { pose: 'lap' })
    s.seatNpc(2, { hair: 'side', shirt: '#8ae0a8' }, { pose: 'lap' })
  },
  tick(s, dt, t) {
    s.parts.ring.rotation.z += dt * (s.live === s.def.events.scanner ? 6 : 0.4)
    const tr = s.parts.trolley
    const fall = s.live === s.def.events.trolley
    s.vars.f = (s.vars.f ?? 0) + ((fall ? 1 : 0) - (s.vars.f ?? 0)) * Math.min(1, dt * (fall ? 9 : 2))
    tr.rotation.z = -s.vars.f * 1.45
    s.parts.bones.rotation.z = Math.sin(t * 1.2) * 0.02 + (s.live === s.def.events.skeleton ? Math.sin(t * 8) * 0.12 : 0)
    s.parts.clip.visible = s.state !== 'trap' && s.watcher.actT <= 0
  },
  events: {
    scanner: { w: { pose: 'shocked', yaw: -2.4, face: 'talk' }, c: { pose: 'shocked', face: 'shock' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.3)), say: '🧲 IT IS SUPPOSED TO DO THAT!' },
    trolley: { w: { pose: 'point', yaw: 1.3, face: 'angry' }, c: { pose: 'shocked', face: 'shock' }, on: (s) => ((s.stage.fx.shake = 0.6), s.vars.nurse.act('shocked', 9, { face: 'shock' })), say: '💥 Not the good thermometer!' },
    chart: { w: { pose: 'write', look: [0, 0.4], motion: 'write', face: 'focus' }, say: '📋 Mhm... mhm... oh. OH.' },
    skeleton: { w: { pose: 'hold', yaw: 2.4, face: 'focus' }, say: '🦴 Hold still, Gary.' },
  },
  trap: { w: { pose: { armR: [-1.45, 0, 0], foreR: [-0.15, 0, 0], armL: [-0.3, 0, 0.2] }, face: 'focus' }, tick: (s, dt) => (s.watcher.root.position.z += (0.35 - s.watcher.root.position.z) * Math.min(1, dt * 3.5)), off: (s) => s.watcher.root.position.copy(s.watcher.home), say: '🩺 Breathe in... HOLD IT...' },
}
