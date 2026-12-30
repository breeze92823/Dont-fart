// 7. Awards Night: gold, velvet, cameras, and a spotlight with a mind of its own.
import * as P from '../engine/props.js'
import { buildRoom } from '../engine/room.js'

const show = (t, clip) => (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, '#2a0a5a')
  g.addColorStop(1, '#8a1a7a')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 12; i++) {
    c.fillStyle = `rgba(255,220,120,${0.06 + 0.05 * (i % 2)})`
    c.beginPath()
    c.moveTo(w / 2, h * 0.5)
    const a = (i / 12) * 6.283 + t * 0.3
    c.lineTo(w / 2 + Math.cos(a) * w, h / 2 + Math.sin(a) * w)
    c.lineTo(w / 2 + Math.cos(a + 0.26) * w, h / 2 + Math.sin(a + 0.26) * w)
    c.fill()
  }
  c.textAlign = 'center'
  c.fillStyle = '#ffd84a'
  if (clip) {
    c.fillStyle = '#0a0a12'
    c.fillRect(w * 0.14, h * 0.14, w * 0.72, h * 0.72)
    c.fillStyle = ['#4ab0ff', '#ff7a5a', '#5ae08a'][Math.floor(t * 1.4) % 3]
    c.fillRect(w * 0.17, h * 0.19, w * 0.66, h * 0.62)
    c.fillStyle = '#17131f'
    const x = w * (0.35 + 0.15 * Math.sin(t * 2))
    c.fillRect(x, h * 0.42, w * 0.05, h * 0.39)
    c.fillRect(x - 3, h * 0.32, w * 0.06, h * 0.12)
  } else {
    c.font = `900 ${h * 0.2}px Montserrat`
    c.fillText('THE GOLDEN', w / 2, h * 0.44)
    c.fillText('CHEEKS', w / 2, h * 0.68)
  }
}

export default {
  id: 'awards',
  amb: 'crowd',
  light: { sky: '#d8a8ff', ground: '#6a2a5a', hemi: 1.5, amb: 1, ambColor: '#c890e0', sun: 1.7, sunColor: '#ffe0a0', sunPos: [2, 7, 2], sunAt: [0, 0, -3], shadow: 7, env: 0.5, bg: '#1a0a2a', fog: '#2a0f3a', fogNear: 12, fogFar: 34, points: [{ color: '#ffcf5a', power: 30, dist: 11, at: [0, 3, -5] }, { color: '#ffffff', power: 0.01, dist: 5, at: [0, 3, 1.4] }], exposure: 1.12 },
  pools: [[0, -4.6, 2.6, 0.6], [0, 1, 2, 0.3]],
  seats: [
    { x: 0, z: 2.6, eye: 1.26, reach: 0.58 },
    { x: -2.1, z: 0.7, yaw: -0.3, eye: 1.26, reach: 0.58 },
    { x: 1.7, z: -1.1, yaw: 0.28, eye: 1.26, reach: 0.58 },
  ],
  watch: { pose: 'hold', face: 'smirk' },
  idles: [{ pose: 'clap', motion: 'clap', dur: 1.4, face: 'happy' }, { pose: 'phone', dur: 2.5 }, { look: 0.6, dur: 1.5, face: 'smirk' }, { face: 'grit', dur: 2 }],
  lines: { sniff: ['👃 Whose perfume is THAT?', '🤢 Best stink goes to...', '😷 Darling, no.', '🎬 Cut! CUT!'], angry: ['🎤 Well! SOMEBODY is live!', '📹 Camera two, get THAT!', '😠 On MY show?!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 12, d: 13, h: 5.4, floor: { type: 'carpet', a: '#8a1230', b: '#5a0a22', tile: 2.6 }, wall: '#4a1a5a', wallMat: 'fabric', trim: '#f0b83a', trimMat: 'metal', ceil: { type: 'plain', color: '#2a1038' } })
    // Stage with steps, footlights, screen and curtains.
    k.at(0, 0, -5, 0, () => {
      k.box(9, 0.6, 3, '#2a1a3a', { y: 0.3, m: 'gloss' })
      k.box(9.1, 0.07, 3.1, '#f0b83a', { y: 0.6, m: 'metal' })
      k.box(8.9, 0.02, 2.9, '#6a2a3a', { y: 0.645, m: 'gloss' })
      for (let i = 0; i < 18; i++) k.ball(0.055, '#ffe9a0', { x: -4.3 + i * 0.506, y: 0.42, z: 1.55, m: 'glow', glow: 1.3, seg: 6 })
      for (let i = 0; i < 3; i++) k.box(1.5, 0.2, 0.32, '#f0b83a', { x: -3.1, y: 0.1 + i * 0.2, z: 2.3 - i * 0.32, m: 'metal' })
      k.picture(4.4, 2.3, show(0, false), { y: 2.85, z: -1.2, px: 90, name: 'screen' })
      k.box(4.7, 0.13, 0.14, '#f0b83a', { y: 4.06, z: -1.22, m: 'metal' })
      k.box(4.7, 0.13, 0.14, '#f0b83a', { y: 1.64, z: -1.22, m: 'metal' })
      for (const sx of [-1, 1]) {
        k.box(0.13, 2.5, 0.14, '#f0b83a', { x: sx * 2.3, y: 2.85, z: -1.22, m: 'metal' })
        for (let i = 0; i < 9; i++) k.cyl(0.17, 0.2, 4.7, i % 2 ? '#c4162e' : '#a01026', { x: sx * (2.75 + i * 0.26), y: 2.95, z: -1.05 + (i % 2) * 0.12, m: 'fabric', seg: 8 })
        // Giant golden cheeks statue.
        k.at(sx * 3.4, 0.64, 0.2, 0, () => {
          k.box(0.7, 0.4, 0.7, '#22182e', { y: 0.2, m: 'gloss' })
          for (const x of [-0.17, 0.17]) k.ball(0.25, '#ffc42a', { x, y: 0.62, m: 'metal', seg: 14 })
          k.box(0.42, 0.55, 0.3, '#ffc42a', { y: 1.08, m: 'metal', r: 0.08 })
          k.ball(0.17, '#ffc42a', { y: 1.52, m: 'metal' })
          for (const a of [-1, 1]) k.box(0.1, 0.5, 0.1, '#ffc42a', { x: a * 0.33, y: 1.45, rz: -a * 0.5, m: 'metal', r: 0.03 })
        })
      }
      k.at(0, 0.64, 0.35, 0, () => P.lectern(k, { wood: '#3a1a4a', front: '#f0b83a' }))
      k.at(0.5, 0.64, 0.75, 0, () => P.micStand(k, { h: 1.35 }))
    })
    // Lighting rig and the spotlight that picks people.
    k.box(9, 0.12, 0.12, '#3a3a46', { y: 4.8, z: -2.6, m: 'metal', noShadow: true })
    for (let i = 0; i < 7; i++) k.at(-3.9 + i * 1.3, 4.55, -2.6, 0, () => (k.cyl(0.16, 0.12, 0.3, '#22242c', { rx: 0.7 }), k.cyl(0.14, 0.14, 0.03, ['#ffd84a', '#ff7ac8', '#7ac8ff'][i % 3], { y: -0.13, z: 0.1, rx: 0.7, m: 'glow', glow: 1.3 })))
    k.part('beam', 0, 4.4, -2.4, (p) => p.cone(0.75, 5.6, '#fff6d0', { y: -2.8, m: 'glass', seg: 20 }), { shadow: false })
    for (const sx of [-1, 1]) k.at(sx * 4.8, 0, -1.6, sx * -2.4, () => P.tripodCamera(k, { big: true }))
    for (const z of [-3.4, 0, 3.4]) for (const sx of [-1, 1]) k.at(sx * 5.98, 2.6, z, (-sx * Math.PI) / 2, () => (P.wallLamp(k, { shade: '#ffd27a' }), k.box(0.9, 3, 0.05, '#5a2070', { y: -0.4, z: -0.01, m: 'fabric', noShadow: true })))
    // Rows of velvet chairs.
    for (const [z, xs] of [[-2.7, [-2.4, -0.9, 0.9, 2.4]], [-1.1, [-2.9, -1.35, 1.7, 3.1]], [0.7, [-2.1, 1.1, 2.6]], [2.6, [-1.7, 0, 1.7]]]) for (const x of xs) k.at(x, 0, z + 0.06, 0, () => P.fancyChair(k, { wood: '#e0a830', cushion: '#b0122a' }))
    s.watcherIs({ skin: '#e8b88a', hair: 'side', hairColor: '#1c1410', shirt: '#ffffff', jacket: '#d8a01a', lapel: '#22182e', bowtie: '#22182e', pants: '#22182e', voice: 0.9 }, { x: 0.45, y: 0.64, z: -4.1, yaw: 0 })
    s.vars.star = s.npc({ skin: '#6f452b', hair: 'afro', hairColor: '#1c1410', shirt: '#ff4a8a', dress: true, gown: true, earrings: '#ffd23c', voice: 1.3 }, { x: -1.4, y: 0.64, z: -4.3, yaw: 0.3, pose: 'hold' })
    s.vars.cam = s.npc({ skin: '#f3cba4', hat: 'headset', hair: 'short', shirt: '#22242c', pants: '#22242c', voice: 0.8 }, { x: 4.45, z: -2.1, yaw: -2.4, pose: 'photo' })
    s.second = s.vars.cam
    const g = (x, z, o) => s.npc(o, { x, z, yaw: Math.PI, sit: true, pose: 'lap' })
    g(-0.9, -2.7, { skin: '#ffd9bb', hair: 'bun', hairColor: '#c9973f', shirt: '#26b0a6', dress: true, voice: 1.3 })
    g(0.9, -2.7, { skin: '#c98f62', hair: 'short', hairColor: '#1c1410', shirt: '#ffffff', jacket: '#1c1c2a', voice: 0.8 })
    g(-1.35, -1.1, { skin: '#6f452b', hat: 'top', hatColor: '#1c1c2a', hair: 'short', shirt: '#ffffff', jacket: '#3a1a5a', voice: 0.7 })
    g(3.1, -1.1, { skin: '#f3cba4', hair: 'long', hairColor: '#8a2a1a', shirt: '#ffd23c', dress: true, voice: 1.4 })
    g(1.1, 0.7, { skin: '#e8b88a', hair: 'mohawk', hairColor: '#e0307a', shirt: '#22242c', shades: true, voice: 1 })
    g(-1.7, 2.6, { skin: '#f0c49a', hair: 'bob', hairColor: '#2b1b12', shirt: '#e0463c', dress: true, pearls: true, voice: 1.2 })
    s.seatNpc(1, { hair: 'side', shirt: '#ffffff', jacket: '#22305a', bowtie: '#22305a' }, { pose: 'lap' })
    s.seatNpc(2, { hair: 'long', shirt: '#8a54c8', dress: true }, { pose: 'lap' })
    s.vars.bt = 0
  },
  tick(s, dt, t) {
    const v = s.vars
    if ((v.draw = (v.draw ?? 0) - dt) < 0) (v.draw = 0.12, s.parts.screen.userData.redraw(show(t, v.clip)))
    // Beam: wanders over the crowd; in the trap it lands on you.
    const on = s.trapOn
    const tx = on ? s.eye.x : Math.sin(t * 0.7) * 2.6
    const tz = on ? s.eye.z - 0.9 : -0.6 + Math.sin(t * 0.43) * 1.8
    v.bx = (v.bx ?? 0) + (tx - (v.bx ?? 0)) * Math.min(1, dt * 5)
    v.bz = (v.bz ?? 0) + (tz - (v.bz ?? 0)) * Math.min(1, dt * 5)
    const b = s.parts.beam
    b.rotation.x = -Math.atan2(v.bz + 2.4, 4.4)
    b.rotation.z = Math.atan2(v.bx, 4.4)
    const p = s.stage.points[1]
    p.position.set(v.bx, 2.5, v.bz)
    p.intensity = on ? 26 : 9
  },
  events: {
    applause: { w: { pose: 'clap', yaw: -0.9, motion: 'clap', face: 'happy' }, c: { pose: 'clap', motion: 'clap', face: 'laugh' }, on: (s) => s.stage.fx.confetti({ x: 0, y: 3.4, z: -3.4 }, 34), say: '👏 What a talent!' },
    drums: { w: { pose: 'cheer', yaw: 0.9, face: 'sing' }, c: { face: 'grit', motion: 'tremble' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.18)), say: '🥁 And the winner iiiiis...' },
    envelope: { w: { pose: 'read', face: 'focus', look: [0, 0.4], motion: 'nod' }, c: { face: 'grit' }, say: '✉️ Who glued this shut?' },
    clip: { w: { pose: 'hipsHands', yaw: 3, face: 'happy' }, c: { face: 'happy' }, on: (s) => (s.vars.clip = true), off: (s) => (s.vars.clip = false), say: '🎬 Roll the clip!' },
  },
  trap: { w: { pose: 'point', face: 'laugh' }, c: { pose: 'point', face: 'laugh', n: 4 }, say: '🔦 And YOU! Yes, YOU!' },
}
