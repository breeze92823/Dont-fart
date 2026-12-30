// 26. The Golf Final: sunshine, a silent crowd, and one very long putt.
import { SphereGeometry } from 'three'
import * as P from '../engine/props.js'
import { buildRoom, sign } from '../engine/room.js'

export default {
  id: 'golf',
  amb: 'birds',
  light: { sky: '#e0f4ff', ground: '#9ac878', hemi: 2.1, amb: 1.25, sun: 2.9, sunColor: '#fff4d0', sunPos: [5, 8, 3], sunAt: [0, 0, -1.5], shadow: 8, env: 0.3, bg: '#8ad0f8', fog: '#c8ecff', fogNear: 20, fogFar: 70, exposure: 1.03 },
  seats: [
    { x: 0, z: 2.5, eye: 1.26, reach: 0.58 },
    { x: -2.35, z: 0.75, yaw: -0.5, eye: 1.26, reach: 0.58 },
    { x: 2.45, z: 0.1, yaw: 0.5, eye: 1.26, reach: 0.58 },
  ],
  watch: { pose: 'crossed', face: 'sus' },
  idles: [{ pose: 'binoculars', dur: 3 }, { pose: 'phone', dur: 3 }, { look: 0.7, dur: 2 }, { motion: 'nod', dur: 1.5 }, { pose: 'tea', motion: 'sip', dur: 2.5 }],
  lines: { sniff: ['👃 Fresh cut... no', '🤢 A bogey!', '😷 Below par', '⛳ That is a STINKER'], angry: ['🤫 QUIET ON THE GREEN!', '😡 He was PUTTING!', '🏌️ You OWE me a birdie!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 16, d: 15, h: 6, open: ['front', 'back', 'left', 'right'], floor: { type: 'grass', a: '#5ab84a', b: '#44a03a', tile: 2.6, open: true, w: 40, d: 34 } })
    // The green with its flag, bunker, pond; hills and trees behind.
    k.cyl(3.3, 3.4, 0.05, '#8ae06a', { y: 0.025, z: -3.4, seg: 48, noShadow: true })
    k.cyl(3.05, 3.05, 0.052, '#9af07a', { y: 0.027, z: -3.4, seg: 48, noShadow: true })
    k.cyl(0.11, 0.11, 0.06, '#17301a', { x: 1.1, y: 0.03, z: -3.5, seg: 18, noShadow: true })
    k.cyl(0.018, 0.018, 2.1, '#ffffff', { x: 1.1, y: 1.05, z: -3.5, seg: 8 })
    k.part('flag', 1.1, 1.85, -3.5, (p) => (p.box(0.62, 0.38, 0.02, '#ff3a3a', { x: 0.32, m: 'fabric' }), p.box(0.2, 0.2, 0.024, '#ffffff', { x: 0.3 })))
    k.part('ball', -0.7, 0.085, -2.7, (p) => p.ball(0.045, '#ffffff', { m: 'gloss' }))
    k.cyl(1.5, 1.6, 0.04, '#f4e0a8', { x: -4.4, y: 0.02, z: -3.6, seg: 26, s: [1.2, 1, 0.8], noShadow: true })
    k.cyl(2, 2, 0.03, '#4ab8f0', { x: 5.6, y: 0.02, z: -5, seg: 30, s: [1.3, 1, 0.7], m: 'gloss', noShadow: true })
    for (let i = 0; i < 9; i++) k.add(new SphereGeometry(3.4, 14, 8), i % 2 ? '#5fb84e' : '#74c85e', { x: -16 + i * 4, y: -1.5, z: -14 - (i % 3) * 1.6, s: [1.3, 0.8, 1], noShadow: true, shade: 0.12 })
    for (const [x, z, h] of [[-7, -7.5, 3.6], [-5, -9, 4.4], [6.8, -8, 4], [8.6, -6, 3.4], [-9, -4, 3.8], [9.4, -2, 4], [3.5, -10, 4.4]]) k.at(x, 0, z, x, () => P.tree(k, { h, leaf: '#3f9a40' }))
    for (let i = 0; i < 6; i++) k.at(-14 + i * 5.6, 7 + (i % 2) * 1.4, -19, 0, () => [[0, 0, 1], [1, -0.15, 0.75], [-1, -0.2, 0.7], [0.4, 0.4, 0.7]].forEach(([x, y, r]) => k.ball(r, '#ffffff', { x, y, s: [1.2, 0.75, 0.6], seg: 9, noShadow: true, shade: 0.05 })))
    // Ropes, scoreboard, commentary booth, buggy.
    for (let i = 0; i < 7; i++) {
      const x = -4.2 + i * 1.4
      const z = -0.7 - Math.cos((i - 3) * 0.3) * 0.2
      k.cyl(0.025, 0.025, 0.7, '#ffffff', { x, y: 0.35, z, seg: 8 })
      k.ball(0.04, '#ffd23c', { x, y: 0.72, z, seg: 8 })
      if (i < 6) k.cyl(0.014, 0.014, 1.4, '#ffd23c', { x: x + 0.7, y: 0.58, z, rz: Math.PI / 2, seg: 6, noShadow: true })
    }
    k.at(-3.9, 0, -5.9, 0.35, () => {
      for (const x of [-0.8, 0.8]) k.box(0.1, 2.4, 0.1, '#ffffff', { x, y: 1.2 })
      k.box(2.2, 1.3, 0.12, '#1f6a3a', { y: 2, m: 'gloss' })
      k.picture(2.05, 1.15, (c, w, h) => {
        c.fillStyle = '#1f6a3a'
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#ffd23c'
        c.font = `900 ${h * 0.17}px Montserrat`
        c.fillText('LEADERBOARD', w * 0.06, h * 0.22)
        c.fillStyle = '#ffffff'
        c.font = `600 ${h * 0.15}px Fredoka`
        ;[['T. FORE', '-12'], ['B. BOGEY', '-11'], ['P. U.', '-3']].forEach(([a, b], i) => (c.fillText(a, w * 0.08, h * (0.46 + i * 0.2)), c.fillText(b, w * 0.76, h * (0.46 + i * 0.2))))
      }, { y: 2, z: 0.065, px: 130 })
    })
    k.part('buggy', 4.2, 0, -2.2, (p) => {
      p.box(1, 0.3, 1.7, '#ffffff', { y: 0.42, r: 0.08, m: 'gloss' })
      p.box(0.86, 0.14, 0.45, '#2a9a5a', { y: 0.64, z: -0.1, r: 0.04, m: 'fabric' })
      p.box(0.86, 0.45, 0.1, '#2a9a5a', { y: 0.88, z: -0.36, r: 0.04, m: 'fabric' })
      for (const x of [-0.45, 0.45]) for (const z of [-0.65, 0.6]) (p.cyl(0.018, 0.018, 1.15, '#d8dee6', { x, y: 1.1, z, m: 'metal', seg: 6 }), p.cyl(0.21, 0.21, 0.13, '#22242c', { x: x * 1.1, y: 0.21, z, rz: Math.PI / 2, seg: 14 }))
      p.box(1.1, 0.06, 1.5, '#ff8a3a', { y: 1.7, r: 0.025, m: 'gloss' })
    }, { ry: -0.8 })
    // Folding chairs for the gallery.
    for (const [x, z, r] of [[0, 2.55, 0], [-2.35, 0.8, -0.5], [2.45, 0.15, 0.5], [-1.2, 1.15, 0], [1.1, 1.25, 0]]) k.at(x, 0, z, r, () => P.chair(k, { color: '#ffffff', leg: '#c8d0dc', cushion: '#2a9a5a' }))
    k.at(0.62, 0, 2.2, 0, () => (k.box(0.4, 0.34, 0.3, '#ff5a5a', { y: 0.17, m: 'gloss' }), k.box(0.42, 0.07, 0.32, '#ffffff', { y: 0.37, m: 'gloss' })))
    // Marshal = the watcher; player, caddie, commentator, crowd.
    s.watcherIs({ skin: '#f3cba4', hat: 'cap', hatColor: '#2a9a5a', hair: 'short', shirt: '#ffffff', vest: '#2a9a5a', badge: '#ffd23c', shorts: true, pants: '#e0d0a0', moustache: '#e8e8f0', voice: 0.75 }, { x: 0.35, z: -1.5, yaw: -0.08 })
    k.part('paddle', 0.72, 1.25, -1.3, (p) => (p.cyl(0.012, 0.012, 0.6, '#ffffff', { y: 0.1, seg: 6 }), p.box(0.42, 0.26, 0.02, '#ffffff', { y: 0.5 }), p.picture(0.38, 0.22, sign(['QUIET'], { fg: '#d42a2a' }), { y: 0.5, z: 0.014, px: 260 })))
    s.vars.pro = s.npc({ skin: '#6f452b', hat: 'cap', hatColor: '#ffffff', hair: 'short', shirt: '#e0463c', belt: '#ffffff', pants: '#22242c', voice: 0.8 }, { x: -0.95, y: 0.05, z: -2.85, yaw: 1.5, pose: 'bow' })
    s.npc({ skin: '#ffd9bb', hat: 'sun', hatColor: '#f4e4b0', hair: 'long', hairColor: '#c9973f', shirt: '#ffffff', stripe: '#2f86ff', pack: '#2f6fb0', voice: 1.2 }, { x: -1.95, y: 0.05, z: -3.2, yaw: 1.2 })
    s.vars.com = s.npc({ skin: '#e8b88a', hat: 'headset', hair: 'side', hairColor: '#5a4a3a', shirt: '#ffcf5a', jacket: '#22305a', voice: 0.65 }, { x: -2.9, z: -2, yaw: 0.6, pose: 'hold' })
    s.second = s.vars.com
    s.npc({ skin: '#c98f62', hair: 'bun', hairColor: '#1c1410', shirt: '#ff8ab0', shades: true, voice: 1.3 }, { x: -1.2, z: 1.1, yaw: Math.PI, sit: true, pose: 'lap' })
    s.npc({ skin: '#f0c49a', hat: 'cap', hatColor: '#2f86ff', shirt: '#8ae0a8', voice: 0.9 }, { x: 1.1, z: 1.2, yaw: Math.PI, sit: true, pose: 'lap' })
    s.seatNpc(1, { hat: 'sun', shirt: '#b88af0' }, { pose: 'lap' })
    s.seatNpc(2, { hair: 'balding', shirt: '#ffffff', shades: true }, { pose: 'lap' })
  },
  tick(s, dt, t) {
    s.parts.flag.rotation.y = Math.sin(t * 1.6) * 0.35 - 0.3
    const b = s.parts.ball
    const roll = s.live === s.def.events.ball ? 1 : 0
    s.vars.r = roll ? Math.min(1, (s.vars.r ?? 0) + dt * 0.35) : 0
    const h = b.userData.home.p
    b.position.set(h.x + s.vars.r * 1.7, h.y, h.z - s.vars.r * 0.75)
    s.parts.paddle.visible = s.state === 'danger' || s.state === 'trap'
    const bg = s.parts.buggy
    if (s.live === s.def.events.buggy) (bg.rotation.z = Math.sin(t * 13) * 0.06, bg.position.y = Math.abs(Math.sin(t * 9)) * 0.06)
  },
  events: {
    cheer: { w: { pose: 'cheer', yaw: 2.6, face: 'laugh', motion: 'bounce' }, c: { pose: 'cheer', face: 'laugh', motion: 'bounce' }, on: (s) => (s.vars.pro.act('cheer', 9, { face: 'laugh', motion: 'bounce' }), s.stage.fx.confetti({ x: 0, y: 2.4, z: -2.4 }, 34)), say: '🏌️ UN-BE-LIEVABLE!' },
    plane: { w: { pose: 'shocked', yaw: 1.4, look: [0.2, -0.6], face: 'angry' }, c: { look: [0, -0.5], face: 'shock' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.3)), say: '✈️ EVERY. SINGLE. TIME!' },
    ball: { w: { pose: 'crossed', yaw: 2.7, face: 'focus' }, c: { face: 'grit' }, on: (s) => s.say(s.vars.com, '🎙️ It is rolling... rolling...', 2), say: '👀 Go in go in go in' },
    buggy: { w: { pose: 'point', yaw: 1.5, face: 'angry' }, c: { n: 2, face: 'laugh', motion: 'laugh' }, say: '🚙 REVERSE! The OTHER reverse!' },
  },
  trap: { w: { pose: { armR: [-2.9, 0, -0.1], armL: [0, 0, 0.08] }, face: 'focus' }, c: { face: 'grit' }, on: (s) => s.vars.pro.act('bow', 99, { face: 'focus' }), off: (s) => (s.vars.pro.actT = 0.01), say: '🤫 Quiet... please...' },
}
