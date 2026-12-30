// 19. The Meditation Retreat: a mountain temple where even thoughts are loud.
import * as P from '../engine/props.js'
import { buildRoom } from '../engine/room.js'

export default {
  id: 'retreat',
  amb: 'birds',
  light: { sky: '#d8f0ff', ground: '#c9a078', hemi: 1.9, amb: 1.15, ambColor: '#fff0d8', sun: 2.8, sunColor: '#ffdca8', sunPos: [5, 6, -2], sunAt: [0, 0, 0], shadow: 7.5, env: 0.3, bg: '#a8dcf0', fog: '#cfeaf4', fogNear: 12, fogFar: 46, exposure: 1.04 },
  pools: [[0, 0, 3, 0.4], [2.4, -1.5, 2.2, 0.5]],
  seats: [
    { x: 0, z: 2.4, eye: 0.98, reach: 0.6, handY: 0.42 },
    { x: -1.9, z: 0.5, yaw: -0.4, eye: 0.98, reach: 0.6, handY: 0.42 },
    { x: 1.9, z: -0.3, yaw: 0.42, eye: 0.98, reach: 0.6, handY: 0.42 },
  ],
  watch: { pose: 'zen', face: 'sus' },
  idles: [{ pose: 'om', dur: 4, face: 'sleep' }, { face: 'sleep', dur: 4 }, { face: 'grit', motion: 'tremble', dur: 2 }, { motion: 'nod', dur: 2, face: 'sleep' }],
  lines: { sniff: ['👃 I release... that smell', '🤢 Let it pass. LET IT PASS', '😷 My aura!', '🍃 A foul wind blows'], angry: ['🙏 The mountain HEARD that.', '😠 Inner peace! INNER!', '🧘 Who broke my THIRD EYE?!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 9, d: 9, h: 3.8, open: ['front', 'back', 'left', 'right'], floor: { type: 'planks', a: '#c98a55', b: '#a86c3c', tile: 2.4, open: true } })
    k.box(9.4, 0.3, 9.4, '#8a4a2a', { y: -0.16, m: 'wood', noShadow: true })
    // Red pillars, curved roof beams, paper lanterns, mountains in the mist.
    for (const x of [-4.1, 4.1]) for (const z of [-4.1, -0.2, 3.7]) {
      k.cyl(0.17, 0.19, 3.7, '#d0342c', { x, y: 1.85, z, m: 'gloss' })
      k.cyl(0.27, 0.3, 0.16, '#5a6068', { x, y: 0.08, z })
      k.box(0.7, 0.16, 0.7, '#ffc23a', { x, y: 3.72, z, m: 'gloss' })
    }
    for (const z of [-4.1, 3.7]) (k.box(9.4, 0.26, 0.26, '#d0342c', { y: 3.5, z, m: 'gloss' }), k.box(9.8, 0.14, 0.4, '#2a7a5a', { y: 3.92, z, m: 'gloss' }))
    for (const x of [-4.1, 4.1]) k.box(0.26, 0.26, 8.4, '#d0342c', { x, y: 3.5, z: -0.2, m: 'gloss' })
    k.box(9.9, 0.1, 9.2, '#7a3a24', { y: 4.05, z: -0.2, m: 'wood', noShadow: true })
    for (let i = 0; i < 6; i++) k.box(9.4, 0.12, 0.14, '#a84a2c', { y: 3.93, z: -3.4 + i * 1.35, m: 'wood', noShadow: true })
    for (const [x, z] of [[-2.8, -3.6], [2.8, -3.6], [-2.8, 0.6], [2.8, 0.6]]) k.at(x, 2.75, z, 0, () => (k.cyl(0.006, 0.006, 0.9, '#5a2a1a', { y: 0.6, seg: 5, noShadow: true }), k.ball(0.23, '#ff8a4a', { s: [1, 1.1, 1], m: 'glow', glow: 0.95, seg: 14 }), k.cyl(0.13, 0.13, 0.05, '#2a1a14', { y: 0.24 }), k.cyl(0.13, 0.13, 0.05, '#2a1a14', { y: -0.24 }), k.cyl(0.02, 0.05, 0.16, '#d0342c', { y: -0.36 })))
    for (const [x, h, z, c] of [[-13, 9, -24, '#8ab8c8'], [-4, 12, -30, '#a0c8d4'], [7, 10, -26, '#90bccc'], [16, 8, -22, '#7eaebe'], [-22, 8, -16, '#7eaebe'], [24, 9, -14, '#8ab8c8']]) (k.cone(h * 0.95, h, c, { x, y: h / 2 - 2.5, z, seg: 7, noShadow: true, shade: 0.1 }), k.cone(h * 0.29, h * 0.3, '#ffffff', { x, y: h * 0.85 - 2.48, z, seg: 7, noShadow: true, shade: 0 }))
    for (let i = 0; i < 9; i++) k.ball(1.6, '#ffffff', { x: -14 + i * 3.6, y: -1.6 + (i % 3) * 0.4, z: -9 - (i % 2) * 2.5, s: [1.8, 0.5, 1], seg: 10, noShadow: true, shade: 0 })
    // Garden: bonsai, raked sand, stones; the altar with the great bell.
    for (const sx of [-1, 1]) k.at(sx * 3.4, 0, -3.4, 0, () => {
      k.box(1.1, 0.26, 0.6, '#5a6068', { y: 0.13, r: 0.05 })
      k.cyl(0.06, 0.11, 0.5, '#6b4427', { y: 0.46, x: 0.05, rz: 0.3, m: 'wood', seg: 8 })
      for (const [x, y, r] of [[-0.12, 0.82, 0.2], [0.18, 0.72, 0.16], [-0.32, 0.66, 0.14]]) k.ball(r, '#4f9a48', { x, y, s: [1.3, 0.7, 1], seg: 8 })
    })
    k.box(3.2, 0.3, 1.5, '#a84a2c', { y: 0.15, z: -3, m: 'wood' })
    k.box(3.3, 0.05, 1.6, '#ffc23a', { y: 0.31, z: -3, m: 'gloss' })
    k.cyl(0.52, 0.56, 0.14, '#ffb03a', { y: 0.4, z: -2.85, m: 'fabric', seg: 22 })
    k.at(0, 0, -4.05, 0, () => {
      for (const x of [-0.95, 0.95]) k.box(0.16, 2.7, 0.16, '#d0342c', { x, y: 1.35, m: 'gloss' })
      k.box(2.5, 0.2, 0.24, '#d0342c', { y: 2.68, m: 'gloss' })
    })
    k.part('bell', 0, 2.55, -4.05, (p) => p.lathe([[0, 0], [0.16, -0.02], [0.32, -0.2], [0.4, -0.75], [0.5, -0.98], [0.46, -0.98], [0.3, -0.3], [0, -0.1]], '#3f9a7a', { m: 'metal', seg: 24 }))
    for (const x of [-1.15, 1.15]) k.at(x, 0.33, -2.55, 0, () => (k.cyl(0.13, 0.1, 0.14, '#ffc23a', { up: true, m: 'metal' }), [-0.03, 0, 0.03].forEach((i) => k.cyl(0.005, 0.005, 0.26, '#8a3a2a', { x: i, y: 0.25, seg: 5 })), k.ball(0.012, '#ff6a2a', { y: 0.385, m: 'glow', glow: 1.4, seg: 6 })))
    for (const x of [-1.75, 1.75]) k.at(x, 0.3, -3.1, 0, () => P.candle(k, { h: 0.3 }))
    const spots = [[0, 2.4], [-1.9, 0.5], [1.9, -0.3], [-0.85, -0.75], [-2.7, -1.6], [2.7, 1.5], [0.9, -1.35], [-2.3, 2.4]]
    spots.forEach(([x, z], i) => k.cyl(0.4, 0.44, 0.1, ['#c4303a', '#e0903a', '#8a4aa0'][i % 3], { x, y: 0.05, z, m: 'fabric', seg: 18 }))
    // The monk, the seekers.
    s.watcherIs({ skin: '#c98f62', hair: 'bald', shirt: '#ff8a2a', sash: '#d0342c', robe: true, short: true, shoes: '#c98f62', pants: '#ff8a2a', beard: '#f0f0f0', voice: 0.65, scale: 1.1 }, { x: 0, y: 0.22, z: -2.85, yaw: 0, sit: true })
    const g = (x, z, o) => s.npc({ shoes: '#f0c49a', ...o }, { x, y: -0.16, z, yaw: Math.PI, sit: true, pose: 'zen', face: 'sleep' })
    g(-0.85, -0.75, { skin: '#f3cba4', hair: 'long', hairColor: '#a34a24', shirt: '#f4e8d0', pants: '#f4e8d0', voice: 1.2 })
    g(0.9, -1.35, { skin: '#6f452b', hair: 'bald', shirt: '#ffb45a', pants: '#ffb45a', voice: 0.7 })
    g(-2.7, -1.6, { skin: '#ffd9bb', hair: 'bun', hairColor: '#c9973f', shirt: '#8ad0b8', pants: '#5aa890', voice: 1.3 })
    g(2.7, 1.5, { skin: '#e8b88a', hair: 'side', hairColor: '#1c1410', beard: '#1c1410', shirt: '#ffffff', pants: '#8a8a96', voice: 0.8 })
    s.seatNpc(1, { hair: 'spiky', shirt: '#e0a0c0' }, { y: -0.16, pose: 'zen', face: 'sleep' })
    s.seatNpc(2, { hair: 'bob', shirt: '#a0c8f0' }, { y: -0.16, pose: 'zen', face: 'sleep' })
    for (const p of s.people) p.headY = 1.1
    s.watcher.headY = 1.3
  },
  tick(s, dt, t) {
    const b = s.parts.bell
    b.rotation.z = s.live === s.def.events.bell ? Math.sin(t * 3) * 0.32 : b.rotation.z * (1 - Math.min(1, dt * 2))
  },
  events: {
    bell: { w: { pose: 'om', yaw: 2.6, face: 'happy' }, c: { face: 'shock', pose: 'shocked' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.24)), say: '🔔 Hear the mountain speak!' },
    chimes: { w: { pose: 'om', yaw: -0.9, face: 'sing', look: [-0.3, -0.3] }, c: { face: 'happy', motion: 'nod' }, on: (s) => s.stage.fx.cloud({ x: 2.4, y: 1.8, z: -1.5 }, { n: 6, size: 0.12, color: '#ffc0d8', speed: 1.4, alpha: 0.9, life: 2.4 }), say: '🎐 The wind has jokes today.' },
    eyes: { w: { pose: 'om', face: 'sleep' }, c: { face: 'sleep' }, say: '😌 Close your eyes...' },
    incense: { w: { pose: 'hold', yaw: -1.1, look: [0, 0.4], face: 'focus' }, tick: (s, dt, t) => Math.random() < dt * 5 && s.stage.fx.cloud({ x: -1.15, y: 0.75, z: -2.55 }, { n: 1, size: 0.16, color: '#e8e0f0', speed: 0.2, alpha: 0.5 }), say: '🕯️ Sandalwood hides much.' },
  },
  trap: { w: { pose: 'zen', face: 'smirk' }, say: '👁️ I see... EVERYTHING.' },
}
