// 22. The Submarine: steel, red lamps, 300 metres down. Nobody opens a window here.
import * as P from '../engine/props.js'
import { buildRoom } from '../engine/room.js'

const radar = (t, ping) => (c, w, h) => {
  c.fillStyle = '#04180e'
  c.fillRect(0, 0, w, h)
  c.strokeStyle = '#1f8a4a'
  c.lineWidth = 2
  for (let i = 1; i < 4; i++) (c.beginPath(), c.arc(w / 2, h / 2, (h * 0.46 * i) / 3, 0, 7), c.stroke())
  const a = t * 2
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, h * 0.46)
  g.addColorStop(0, 'rgba(90,255,150,.9)')
  g.addColorStop(1, 'rgba(90,255,150,.15)')
  c.fillStyle = g
  c.beginPath()
  c.moveTo(w / 2, h / 2)
  c.arc(w / 2, h / 2, h * 0.46, a - 0.6, a)
  c.fill()
  c.fillStyle = ping ? '#ff5a5a' : '#8affb0'
  for (const [x, y] of [[0.36, 0.3], [0.62, 0.66], [0.7, 0.36]]) (c.beginPath(), c.arc(w * x, h * y, ping ? 9 : 5, 0, 7), c.fill())
}
export default {
  id: 'submarine',
  amb: 'water',
  light: { sky: '#a8d8d0', ground: '#3a5a5a', hemi: 1.5, amb: 1, ambColor: '#9ac8c0', sun: 1.5, sunColor: '#ffe8b8', sunPos: [1, 5, 3], sunAt: [0, 0, -0.5], shadow: 5, env: 0.45, bg: '#0a1c22', fog: '#12303a', fogNear: 9, fogFar: 24, points: [{ color: '#ffb45a', power: 12, dist: 6, at: [0, 2.2, 0] }, { color: '#ff2a2a', power: 5, dist: 6, at: [0, 2.2, -3] }], exposure: 1.12 },
  pools: [[0, 0, 2, 0.45], [0, -2.6, 1.6, 0.35]],
  seats: [
    { x: 0, z: 2.3, eye: 1.24, reach: 0.58 },
    { x: -1.28, z: 0.35, yaw: 0.75, eye: 1.24, reach: 0.58 },
    { x: 1.28, z: -0.85, yaw: 0.65, eye: 1.24, reach: 0.58 },
  ],
  watch: { pose: 'crossed', face: 'sus' },
  idles: [{ pose: 'hold', motion: 'type', dur: 3 }, { pose: 'write', motion: 'type', dur: 3 }, { look: 0.6, dur: 1.5, face: 'sus' }, { face: 'grit', dur: 2 }],
  lines: { sniff: ['👃 Gas leak?!', '🤢 We cannot surface for 6 days', '😷 Seal the bulkhead!', '⚓ Torpedo... from behind'], angry: ['⚓ WHO FIRED THAT?!', '😡 All hands... HOLD YOUR NOSE!', '🌊 I will make you SWIM home!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 4.4, d: 9.6, h: 2.8, floor: { type: 'metal', a: '#5a7074', b: '#48605f', tile: 1.3 }, wall: '#6a8a8a', wallMat: 'gloss', trim: '#3a5458', crown: false, ceil: { type: 'plain', color: '#5a7a7a' } })
    // Hull ribs, pipes, valves, rivets, portholes.
    for (let i = 0; i < 6; i++) {
      const z = -4.2 + i * 1.7
      for (const sx of [-1, 1]) (k.box(0.16, 2.2, 0.18, '#4a6668', { x: sx * 2.12, y: 1.1, z, m: 'metal' }), k.box(0.9, 0.16, 0.18, '#4a6668', { x: sx * 1.8, y: 2.42, z, rz: sx * -0.8, m: 'metal' }))
      k.box(2.9, 0.16, 0.18, '#4a6668', { y: 2.72, z, m: 'metal' })
      for (const sx of [-1, 1]) for (let j = 0; j < 4; j++) k.ball(0.022, '#8aa8a8', { x: sx * 2.03, y: 0.4 + j * 0.5, z, m: 'metal', seg: 5 })
    }
    P.pipe(k, [-1.3, 2.52, -4.7], [-1.3, 2.52, 4.6], { r: 0.07, color: '#d86a3a', bands: 6 })
    P.pipe(k, [-1.02, 2.58, -4.7], [-1.02, 2.58, 4.6], { r: 0.045, color: '#8aa8a8', bands: 6 })
    P.pipe(k, [1.2, 2.54, -4.7], [1.2, 2.54, 4.6], { r: 0.06, color: '#d8b03a', bands: 6 })
    P.pipe(k, [2.02, 2.3, 0.7], [2.02, 0.2, 0.7], { r: 0.055, color: '#d86a3a' })
    P.pipe(k, [-2.02, 2.3, -2.3], [-2.02, 0.2, -2.3], { r: 0.055, color: '#d8b03a' })
    for (const [x, y, z] of [[1.9, 1.3, 0.7], [-1.9, 1.35, -2.3], [1.95, 1.7, -2.9]]) k.at(x, y, z, x > 0 ? -Math.PI / 2 : Math.PI / 2, () => (k.ring(0.13, 0.02, '#e0322a', { m: 'gloss', seg: 16 }), k.box(0.25, 0.02, 0.02, '#e0322a', {}), k.box(0.02, 0.25, 0.02, '#e0322a', {})))
    for (const [sx, z] of [[-1, 1.8], [1, 2.4], [-1, -3.2]]) k.at(sx * 2.17, 1.55, z, (-sx * Math.PI) / 2, () => {
      k.ring(0.3, 0.055, '#d8a83a', { z: 0.04, m: 'metal', seg: 24 })
      k.picture(0.56, 0.56, (c, w, h) => {
        c.clearRect(0, 0, w, h)
        c.beginPath()
        c.arc(w / 2, h / 2, w * 0.49, 0, 7)
        c.clip()
        const g = c.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, '#1f7aa8')
        g.addColorStop(1, '#0a2a4a')
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#ffb03a'
        c.beginPath()
        c.ellipse(w * 0.45, h * 0.5, w * 0.17, h * 0.1, 0, 0, 7)
        c.moveTo(w * 0.6, h * 0.5)
        c.lineTo(w * 0.75, h * 0.4)
        c.lineTo(w * 0.75, h * 0.6)
        c.fill()
      }, { z: 0.03, transparent: true, px: 140 })
    })
    // Periscope, helm, consoles, red lamps, bunks.
    k.part('scope', 0.15, 0, -1.75, (p) => {
      p.cyl(0.1, 0.1, 2.2, '#c8d4d4', { y: 1.9, m: 'metal' })
      p.box(0.26, 0.42, 0.26, '#3a5458', { y: 1.42, m: 'gloss' })
      for (const x of [-0.24, 0.24]) p.box(0.24, 0.05, 0.05, '#d8a83a', { x, y: 1.36, m: 'metal' })
      p.box(0.18, 0.09, 0.08, '#17131f', { y: 1.5, z: 0.16 })
    })
    k.at(-1.75, 0, -1.5, Math.PI / 2, () => P.console_(k, { w: 1.7, color: '#4a6668', seed: 2 }))
    k.at(1.75, 0, -2.3, -Math.PI / 2, () => P.console_(k, { w: 1.6, color: '#4a6668', seed: 5 }))
    k.at(-1.78, 0, 0.5, Math.PI / 2, () => P.console_(k, { w: 1.3, color: '#4a6668', seed: 7 }))
    k.at(1.82, 0, -0.65, -Math.PI / 2, () => P.console_(k, { w: 1.3, color: '#4a6668', seed: 4 }))
    k.at(0, 0, -4.35, 0, () => {
      P.console_(k, { w: 2.6, h: 1.05, color: '#3a5458', seed: 9 })
      k.cyl(0.5, 0.5, 0.06, '#d8a83a', { y: 1.85, z: -0.2, rx: Math.PI / 2, m: 'metal', seg: 30 })
      k.picture(0.88, 0.88, radar(0), { y: 1.85, z: -0.16, px: 200, name: 'radar' })
    })
    for (const z of [-2.9, 0.4, 3.4]) k.at(0, 2.62, z, 0, () => (k.cyl(0.1, 0.13, 0.1, '#ff3a2a', { m: 'glow', glow: 1.2 }), k.cyl(0.15, 0.15, 0.03, '#3a5458', { y: 0.06 })))
    for (const [x, z, r] of [[0, 2.35, 0], [-1.28, 0.38, 0.75], [1.28, -0.82, 0.65]]) k.at(x, 0, z, r, () => P.stool(k, { color: '#3a5458', h: 0.46 }))
    k.at(1.7, 0, 1.6, -Math.PI / 2, () => P.crate(k, { s: 0.6, color: '#8a9a6a' }))
    s.watcherIs({ skin: '#e8a884', hat: 'captain', hair: 'short', shirt: '#22305a', jacket: '#22305a', lapel: '#ffc83a', belt: '#ffc83a', beard: '#f0f0f0', pants: '#22305a', voice: 0.55, scale: 1.02 }, { x: -0.42, z: -1.2, yaw: 0.1 })
    s.vars.sonar = s.npc({ skin: '#6f452b', hat: 'headset', hair: 'short', shirt: '#4a7a9a', pants: '#22305a', voice: 0.9 }, { x: 0.95, z: -2.3, yaw: Math.PI / 2, sit: true, pose: 'write' })
    s.npc({ skin: '#ffd9bb', hair: 'bun', hairColor: '#c9973f', shirt: '#4a7a9a', pants: '#22305a', voice: 1.2 }, { x: -0.95, z: -2.6, yaw: -Math.PI / 2, pose: 'hold' })
    s.npc({ skin: '#c98f62', hat: 'beanie', hatColor: '#d86a3a', shirt: '#ffffff', stripe: '#22305a', pants: '#22305a', voice: 0.8 }, { x: 0.75, z: 0.45, yaw: 2.7 })
    s.second = s.vars.sonar
    s.seatNpc(1, { hair: 'side', shirt: '#4a7a9a' }, { yaw: -Math.PI / 2, pose: 'write' })
    s.seatNpc(2, { hair: 'spiky', shirt: '#4a7a9a' }, { yaw: Math.PI / 2, pose: 'write' })
  },
  tick(s, dt, t) {
    if ((s.vars.d = (s.vars.d ?? 0) - dt) < 0) (s.vars.d = 0.1, s.parts.radar.userData.redraw(radar(t, s.live === s.def.events.sonar)))
    s.root.rotation.z = Math.sin(t * 0.5) * 0.012
    s.move('scope', { y: s.live === s.def.events.periscope || s.state !== 'cover' ? 0 : 0.35 }, 3, dt)
    const dark = s.trapOn
    s.vars.l = (s.vars.l ?? 1) + ((dark ? 0.35 : 1) - (s.vars.l ?? 1)) * Math.min(1, dt * 4)
    s.stage.points[0].intensity = 12 * s.vars.l
    s.stage.hemi.intensity = 1.5 * (0.45 + 0.55 * s.vars.l)
  },
  events: {
    sonar: { w: { pose: 'point', yaw: 1.6, face: 'shock' }, c: { face: 'focus' }, on: (s) => s.say(s.vars.sonar, '📡 PING! It is a whale!', 2), say: '🐋 Say hello to it!' },
    engine: { w: { pose: 'cheer', yaw: 2.9, face: 'laugh' }, c: { motion: 'tremble' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.4)), say: '⚙️ FULL SPEED AHEAD!' },
    periscope: { w: { pose: 'binoculars', yaw: 2.6, face: 'focus' }, say: '🔭 I spy... a duck.' },
    leak: { w: { pose: 'board', yaw: -1.9, face: 'grit', motion: 'board' }, c: { n: 2, pose: 'shocked', face: 'shock' }, tick: (s, dt) => Math.random() < dt * 14 && s.stage.fx.cloud({ x: -1.9, y: 1.35, z: -2.2 }, { n: 1, size: 0.13, color: '#8ad8ff', speed: 1.6, alpha: 0.8, life: 0.8 }), say: '💧 Hand me the chewing gum!' },
  },
  trap: { w: { pose: 'point', face: 'focus' }, c: { face: 'blank' }, say: '🤫 Not. One. Sound.' },
}
