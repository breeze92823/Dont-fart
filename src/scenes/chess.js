// 18. The Chess Final: one table, two clocks, a thousand eyes.
import * as P from '../engine/props.js'
import { buildRoom } from '../engine/room.js'

const board = (t) => (c, w, h) => {
  c.fillStyle = '#16202e'
  c.fillRect(0, 0, w, h)
  const s = h * 0.1
  const x0 = w * 0.05
  const y0 = h * 0.1
  for (let i = 0; i < 64; i++) ((c.fillStyle = (i + (i >> 3)) % 2 ? '#7a5a3a' : '#f0dcb8'), c.fillRect(x0 + (i % 8) * s, y0 + (i >> 3) * s, s, s))
  c.font = `${s * 0.95}px serif`
  c.textAlign = 'center'
  const put = (p, x, y, col) => ((c.fillStyle = col), c.fillText(p, x0 + (x + 0.5) * s, y0 + (y + 0.85) * s))
  '♜♞♝♛♚♝♞♜'.split('').forEach((p, i) => i % 3 && put(p, i, 0, '#17131f'))
  '♜♞♝♛♚♝♞♜'.split('').forEach((p, i) => (i + 1) % 3 && put(p, i, 7, '#ffffff'))
  ;[[1, 2], [3, 3], [4, 2], [6, 1]].forEach(([x, y]) => put('♟', x, y, '#17131f'))
  ;[[2, 5], [3, 4], [5, 5], [7, 6]].forEach(([x, y]) => put('♟', x, y, '#ffffff'))
  c.fillStyle = '#ffd23c'
  c.font = `900 ${h * 0.1}px Montserrat`
  c.fillText('GRAND FINAL', w * 0.76, h * 0.2, w * 0.4)
  c.fillStyle = '#ffffff'
  c.font = `900 ${h * 0.16}px Montserrat`
  c.fillText(`0:${String(59 - (Math.floor(t) % 60)).padStart(2, '0')}`, w * 0.76, h * 0.48)
  c.fillStyle = '#ff5a7a'
  c.font = `600 ${h * 0.075}px Fredoka`
  c.fillText('Absolute silence, please', w * 0.76, h * 0.68, w * 0.4)
}
export default {
  id: 'chess',
  amb: 'room',
  light: { sky: '#d8e0ff', ground: '#4a3a5a', hemi: 1.45, amb: 0.95, ambColor: '#c0c8f0', sun: 2.4, sunColor: '#fff0d0', sunPos: [0.5, 7, 2], sunAt: [0, 0, -0.2], shadow: 5.5, env: 0.45, bg: '#1a1c34', fog: '#1e2040', fogNear: 11, fogFar: 28, points: [{ color: '#fff0c8', power: 22, dist: 6, at: [0, 3.1, 0.4] }], exposure: 1.1 },
  pools: [[0, 0.4, 2.6, 0.8]],
  seats: [
    { x: 0, z: 1.6, eye: 1.24, table: 0.76, reach: 0.68 },
    { x: -3.1, z: -0.9, yaw: -1.05, eye: 1.24, reach: 0.6 },
    { x: 3.1, z: -0.9, yaw: 1.05, eye: 1.24, reach: 0.6 },
  ],
  watch: { pose: 'lean', face: 'sus' },
  idles: [{ pose: 'write', motion: 'write', dur: 3 }, { face: 'shock', dur: 1.2 }, { pose: 'lean', dur: 4, face: 'focus' }, { motion: 'nod', dur: 1.6 }, { face: 'sleep', dur: 3 }],
  lines: { sniff: ['👃 An unusual opening', '🤢 The Stink Gambit!', '😷 *cough* (penalty)', '♟️ Pawn to P-U'], angry: ['😡 THAT is cheating!', '♟️ Psychological warfare?!', '😠 ARBITER!!!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 11, d: 10.5, h: 5, floor: { type: 'carpet', a: '#3a3c6a', b: '#2c2e54', tile: 2.4 }, wall: '#2e3060', wallMat: 'fabric', low: '#4a2f28', lowH: 1.1, trim: '#d8a83a', trimMat: 'metal', ceil: { type: 'plain', color: '#22244a' } })
    k.cyl(2.5, 2.6, 0.02, '#5a2f3a', { y: 0.012, z: 0.4, m: 'fabric', seg: 40, noShadow: true })
    k.cyl(2.35, 2.35, 0.022, '#7a3f4a', { y: 0.013, z: 0.4, m: 'fabric', seg: 40, noShadow: true })
    // The table with a real board mid-game.
    k.at(0, 0, 0.55, 0, () => {
      P.table(k, { w: 1.5, d: 1.05, h: 0.76, top: '#6b3a22', leg: '#4a2614' })
      k.box(0.66, 0.035, 0.66, '#3a1e10', { y: 0.777, m: 'gloss' })
      for (let i = 0; i < 64; i++) k.box(0.075, 0.006, 0.075, (i + (i >> 3)) % 2 ? '#7a4a2a' : '#f4e4c4', { x: -0.2625 + (i % 8) * 0.075, y: 0.797, z: -0.2625 + (i >> 3) * 0.075, r: 0, noShadow: true, flat: true })
      const piece = (x, y, white, tall) => {
        const c = white ? '#fff6e4' : '#2a2030'
        k.at(-0.2625 + x * 0.075, 0.8, -0.2625 + y * 0.075, 0, () => (k.cyl(0.018, 0.026, 0.02, c, { up: true, m: 'gloss', seg: 10, noShadow: true }), k.cyl(0.009, 0.017, tall ? 0.075 : 0.035, c, { y: tall ? 0.055 : 0.035, m: 'gloss', seg: 8, noShadow: true }), k.ball(tall ? 0.016 : 0.014, c, { y: tall ? 0.1 : 0.06, m: 'gloss', seg: 8, noShadow: true })))
      }
      ;[[0, 0], [2, 0], [3, 0], [4, 0], [6, 0]].forEach(([x, y]) => piece(x, y, false, true))
      ;[[1, 2], [3, 3], [4, 2], [6, 1], [7, 1]].forEach(([x, y]) => piece(x, y, false, false))
      ;[[0, 7], [1, 7], [4, 7], [5, 7], [3, 6]].forEach(([x, y]) => piece(x, y, true, true))
      ;[[2, 5], [3, 4], [5, 5], [7, 6], [0, 6]].forEach(([x, y]) => piece(x, y, true, false))
    })
    k.part('clock', 0.55, 0.84, 0.55, (p) => {
      p.box(0.14, 0.13, 0.3, '#c4202b', { m: 'gloss', r: 0.025 })
      for (const z of [-0.075, 0.075]) (p.cyl(0.05, 0.05, 0.01, '#ffffff', { x: -0.072, z, rz: Math.PI / 2, seg: 16 }), p.box(0.006, 0.036, 0.005, '#17131f', { x: -0.079, y: 0.014, z, r: 0 }), p.cyl(0.02, 0.02, 0.03, '#ffd23c', { y: 0.078, z, m: 'metal' }))
    })
    k.at(0, 0, 1.68, 0, () => P.fancyChair(k, { wood: '#4a2614', cushion: '#22305a' }))
    k.at(0, 0, -0.62, Math.PI, () => P.fancyChair(k, { wood: '#4a2614', cushion: '#c4202b' }))
    k.at(-0.55, 0.76, 0.75, 0, () => P.waterBottle(k))
    // Big screen, spotlights, trophy, crowd stands.
    k.at(0, 3.1, -5.25, 0, () => (k.box(5, 2.5, 0.1, '#0e141e', { z: 0.02, m: 'gloss' }), k.picture(4.8, 2.3, board(0), { z: 0.08, px: 100, name: 'screen' })))
    for (const x of [-2, 0, 2]) k.at(x, 4.7, 0.6, 0, () => (k.cyl(0.18, 0.13, 0.32, '#17131f', {}), k.cyl(0.15, 0.15, 0.03, '#fff4d0', { y: -0.17, m: 'glow', glow: 1.4 })))
    for (const sx of [-1, 1]) for (let r = 0; r < 2; r++) k.box(1.1, 0.28 + r * 0.28, 5, '#4a2f28', { x: sx * (3.9 + r * 0.95), y: (0.28 + r * 0.28) / 2 - 0.14 + 0.14, z: -1.8, m: 'wood' })
    k.box(6.4, 0.3, 1.2, '#4a2f28', { y: 0.15, z: -3.7, m: 'wood' })
    k.at(2.2, 0, -2.35, 0, () => (k.box(0.6, 0.9, 0.6, '#22305a', { y: 0.45, m: 'gloss' }), k.lathe([[0, 0.9], [0.12, 0.9], [0.04, 1], [0.05, 1.1], [0.2, 1.25], [0.22, 1.5], [0.18, 1.5]], '#ffc02a', { m: 'metal' })))
    s.watcherIs({ skin: '#f3cba4', hair: 'side', hairColor: '#e8e8f0', shirt: '#ffffff', jacket: '#3a1a24', lapel: '#c4202b', tie: '#17131f', glasses: '#17131f', voice: 0.7 }, { x: 0, z: -0.64, yaw: 0, sit: true })
    s.vars.arbiter = s.npc({ skin: '#6f452b', hair: 'bun', hairColor: '#1c1410', shirt: '#ffffff', stripe: '#17131f', pants: '#17131f', voice: 1.1 }, { x: 1.65, z: -0.55, yaw: -0.8, pose: 'crossed' })
    s.second = s.vars.arbiter
    const people = [[-2.4, -3.7], [-1.2, -3.8], [0.05, -3.7], [1.2, -3.8], [2.5, -3.7]]
    people.forEach(([x, z], i) => s.randomNpc({ x, y: 0.3, z, yaw: 0 }, i === 2 ? { hat: 'crown' } : {}))
    s.randomNpc({ x: -3.9, y: 0.02, z: -2.6, yaw: 1.2, sit: false })
    s.randomNpc({ x: 3.9, y: 0.02, z: -2.6, yaw: -1.2, sit: false })
    k.at(-3.1, 0, -0.86, -1.05, () => P.chair(k, { color: '#c4202b', leg: '#17131f' }))
    k.at(3.1, 0, -0.86, 1.05, () => P.chair(k, { color: '#c4202b', leg: '#17131f' }))
    s.seatNpc(1, { hair: 'afro', shirt: '#ffb45a' }, { pose: 'lap' })
    s.seatNpc(2, { hair: 'tails', shirt: '#5ac8c0' }, { pose: 'lap' })
  },
  tick(s, dt, t) {
    if ((s.vars.d = (s.vars.d ?? 0) - dt) < 0) (s.vars.d = 1, s.parts.screen.userData.redraw(board(t)))
    s.parts.clock.rotation.z *= 1 - Math.min(1, dt * 8)
  },
  events: {
    clock: { w: { pose: 'cheer', face: 'laugh', yaw: 0.6 }, c: { pose: 'cheer', face: 'laugh', motion: 'bounce' }, on: (s) => ((s.parts.clock.rotation.z = 0.5), s.stage.fx.bump(0.6, 2)), say: '⏱️ HA! YOUR MOVE!' },
    gasp: { w: { pose: 'shocked', yaw: 2.8, face: 'shock' }, c: { pose: 'shocked', face: 'shock' }, say: '😱 What? WHAT DID I MISS?' },
    think: { w: { pose: { ...{ thighL: [-1.5, 0, 0], thighR: [-1.5, 0, 0], shinL: [1.5, 0, 0], shinR: [1.5, 0, 0] }, chest: [0.32, 0, 0], head: [0.35, 0, 0], armL: [-1.1, 0, 0], armR: [-1.1, 0, 0], foreL: [-1.95, 0.25, 0], foreR: [-1.95, -0.25, 0] }, face: 'focus' }, say: '🤔 If knight takes... hmm...' },
    arbiter: { w: { pose: 'point', yaw: 1.1, face: 'angry' }, on: (s) => (s.vars.arbiter.act('shrug', 9, { face: 'talk' }), s.say(s.vars.arbiter, '📕 Rule 12, sir!', 2)), say: '😤 He is BREATHING at me!' },
  },
  trap: { w: { pose: 'lean', face: 'sus' }, c: { face: 'sus', toWatcher: false }, say: '🤫 *a pin drops*' },
}
