// 8. The Library: tall shelves, green lamps, dust in the light. Silence is the enemy.
import * as P from '../engine/props.js'
import { buildRoom, sign, wallClock, wallWindow } from '../engine/room.js'

const lamp = (k) => {
  k.box(0.18, 0.025, 0.13, '#c79a45', { y: 0.012, m: 'metal' })
  k.cyl(0.012, 0.012, 0.3, '#c79a45', { y: 0.16, m: 'metal', seg: 8 })
  k.box(0.34, 0.075, 0.14, '#1f8a55', { y: 0.33, m: 'gloss', r: 0.03 })
  k.box(0.28, 0.01, 0.1, '#fff2c0', { y: 0.29, m: 'glow', glow: 1.2, r: 0 })
}
export default {
  id: 'library',
  amb: 'room',
  light: { sky: '#ffe6bf', ground: '#8a5a3a', hemi: 1.6, amb: 1, ambColor: '#ffd8a0', sun: 2.6, sunColor: '#ffd28a', sunPos: [-6, 5.5, -1], sunAt: [0.5, 0, 0.3], shadow: 7, env: 0.3, bg: '#5a3a24', points: [{ color: '#ffd07a', power: 7, dist: 5, at: [0, 1.5, 1] }], exposure: 1.08 },
  pools: [[0, 1, 2.4, 0.4], [-2.4, -0.5, 2, 0.55]],
  seats: [
    { x: 0, z: 2.45, eye: 1.22, table: 0.76, reach: 0.62 },
    { x: -1.15, z: 0.15, yaw: -2.2 + 1.7, eye: 1.22, reach: 0.6 },
    { x: 3, z: 0.4, yaw: 0.9, eye: 1.22, reach: 0.6 },
  ],
  watch: { pose: 'crossed', face: 'sus' },
  idles: [{ pose: 'read', dur: 5, face: 'focus' }, { face: 'sleep', dur: 3.5, pose: 'lean' }, { motion: 'nod', dur: 1.4 }, { pose: 'lean', dur: 4 }],
  lines: { sniff: ['👃 Old books...?', '🤢 *whispers* ew', '😷 *very quiet cough*', '📕 Chapter one: gas.'], laugh: ['🤭 pffft...', '🫢 hihihi'], angry: ['🤫 SHHHHH!!!', '😡 This is a LIBRARY!', '🤬 *whisper-screams*'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 10, d: 10.4, h: 4.2, floor: { type: 'planks', a: '#a86a3a', b: '#7f4a26', tile: 2.2 }, wall: '#d8c39a', low: '#6b3d20', lowH: 1, trim: '#5a3018', trimMat: 'wood', ceil: { type: 'beams', color: '#c9ab7a', beam: '#5a3018', n: 5 } })
    k.box(4.4, 0.012, 3.6, '#1f5a44', { y: 0.008, z: 1.2, m: 'fabric', noShadow: true })
    k.box(4.1, 0.014, 3.3, '#2f7a5a', { y: 0.009, z: 1.2, m: 'fabric', noShadow: true })
    // Shelves: along the back wall and as aisles.
    for (let i = 0; i < 3; i++) k.at(-3.3 + i * 1.75, 0, -5, 0, () => P.bookshelf(k, { w: 1.7, h: 3.5, d: 0.36, rows: 8, seed: i + 3, wood: '#6b3d20' }))
    k.at(-3.6, 0, -2.4, 0.18, () => P.bookshelf(k, { w: 2.1, h: 2.7, d: 0.4, rows: 6, seed: 9, wood: '#7a4626' }))
    k.at(3.75, 0, -1.2, -0.5, () => P.bookshelf(k, { w: 1.9, h: 2.7, d: 0.4, rows: 6, seed: 14, wood: '#7a4626' }))
    k.at(4.8, 0, 2.6, -Math.PI / 2, () => P.bookshelf(k, { w: 2.4, h: 3.2, d: 0.36, rows: 7, seed: 21, wood: '#6b3d20' }))
    // Rolling ladder.
    k.part('ladder', -1.55, 0, -4.45, (p) => {
      for (const x of [-0.25, 0.25]) p.box(0.05, 3.2, 0.05, '#c79a45', { x, y: 1.55, z: 0, rx: -0.13, m: 'wood' })
      for (let i = 0; i < 9; i++) p.box(0.48, 0.035, 0.08, '#c79a45', { y: 0.25 + i * 0.34, z: 0.17 - i * 0.045, m: 'wood' })
    })
    // Librarian's counter.
    k.at(1.75, 0, -2.1, -0.12, () => {
      P.counter(k, { w: 2.5, d: 0.7, h: 1.02, body: '#6b3d20', top: '#8a5630' })
      k.at(-0.8, 1.02, 0, 0, () => lamp(k))
      k.at(0.7, 1.02, 0.05, 0.2, () => [['#b7352e', 0], ['#2f6fb0', 0.036], ['#d9a441', 0.072], ['#2f8f5a', 0.108]].forEach(([c, y], i) => k.at(0, y, 0, i * 0.2, () => P.book(k, { color: c }))))
      k.at(0.25, 1.02, 0.1, 0, () => (k.cyl(0.035, 0.04, 0.03, '#3a2016', { y: 0.015 }), k.cyl(0.012, 0.012, 0.07, '#c79a45', { y: 0.06, m: 'metal' }), k.ball(0.022, '#3a2016', { y: 0.1 })))
      k.at(-0.2, 1.02, 0.12, 0, () => (k.ball(0.05, '#f0b83a', { y: 0.012, cut: 0.5, m: 'metal' }), k.ball(0.012, '#f0b83a', { y: 0.066, m: 'metal' })))
    })
    k.at(1.9, 2.55, -5.2, 0, () => k.picture(1.9, 0.75, sign(['SILENCE'], { bg: '#4a2414', fg: '#ffd66a', border: '#ffd66a' }), { z: 0.04 }))
    k.at(3.9, 2.4, -5.2, 0, () => wallClock(k, 0.26))
    for (const z of [-0.6, 2.8]) k.at(-5, 2.1, z, Math.PI / 2, () => wallWindow(k, 1.5, 2.2, { frame: '#6b3d20', cross: true, sky: { top: '#f0b45a', bottom: '#fff0c8', land: '#8aa05a' } }))
    // Reading tables.
    const reading = () => {
      P.table(k, { w: 2.3, d: 1.05, h: 0.76, top: '#9a5a30', leg: '#6b3d20' })
      k.at(0, 0.76, -0.2, 0, () => lamp(k))
    }
    k.at(0, 0, 1.45, 0, () => {
      reading()
      k.at(-0.62, 0.76, 0.1, 0.4, () => (P.book(k, { color: '#8a2f55' }), k.at(0, 0.036, 0, -0.5, () => P.book(k, { color: '#394a6b' }))))
      k.at(0.02, 0.765, 0.22, 0, () => (k.box(0.34, 0.012, 0.25, '#b7352e', { y: 0.006 }), k.box(0.16, 0.022, 0.235, '#fbf4e0', { x: -0.081, y: 0.016, rz: -0.05, r: 0.004 }), k.box(0.16, 0.022, 0.235, '#fbf4e0', { x: 0.081, y: 0.016, rz: 0.05, r: 0.004 })))
      k.at(0.55, 0.76, 0.2, 0.5, () => P.pencil(k))
    })
    k.at(2.35, 0, -0.35, 0.3, () => (P.table(k, { w: 1.2, d: 0.9, h: 0.76, top: '#9a5a30', leg: '#6b3d20' }), k.at(0, 0.76, 0, 0, () => lamp(k))))
    k.at(0, 0, 2.5, 0, () => P.chair(k, { color: '#8a5630', leg: '#5a3018', cushion: '#1f8a55' }))
    k.at(-1.2, 0, 0.2, -0.5, () => P.armchair(k, { color: '#2f6a4a' }))
    k.at(3.05, 0, 0.45, 0.9, () => P.armchair(k, { color: '#8a2f3f' }))
    k.at(0.95, 0, 0.55, Math.PI + 0.2, () => P.chair(k, { color: '#8a5630', leg: '#5a3018', cushion: '#1f8a55' }))
    k.at(-3.2, 0, 1.9, 0, () => (k.ball(0.32, '#4a8ac0', { y: 1, m: 'gloss', seg: 18 }), k.ring(0.37, 0.02, '#c79a45', { y: 1, m: 'metal', rz: 0.4 }), k.cyl(0.03, 0.03, 0.66, '#5a3018', { y: 0.33, m: 'wood' }), k.cyl(0.22, 0.26, 0.05, '#5a3018', { y: 0.025, m: 'wood' }), [[0.2, 1.12, 0.2], [-0.18, 0.95, 0.24], [0.05, 0.85, 0.28]].forEach(([x, y, z]) => k.ball(0.1, '#6ab05a', { x, y, z, s: [1.2, 0.9, 0.5], seg: 7 }))))
    s.watcherIs({ skin: '#f0c49a', hair: 'bun', hairColor: '#9a9aa6', shirt: '#6a4a8a', vest: '#8a6ab0', glasses: '#c79a45', pants: '#4a3a5a', pearls: true, voice: 1.1 }, { x: 1.55, z: -2.85, yaw: -0.15 })
    s.npc({ skin: '#6f452b', hair: 'spiky', hairColor: '#1c1410', shirt: '#f0a92c', glasses: '#22242c', voice: 1.2 }, { x: 0.95, z: 0.5, yaw: 0.2, sit: true, pose: 'read' })
    s.npc({ skin: '#f3cba4', hair: 'balding', hairColor: '#9a9aa6', shirt: '#7a5a3a', beard: '#c8c8d0', voice: 0.65 }, { x: -2.6, z: -1.6, yaw: 2.7, pose: 'read' })
    s.npc({ skin: '#ffd9bb', hair: 'tails', hairColor: '#a34a24', shirt: '#4a9ad8', pack: '#e0463c', voice: 1.5 }, { x: -0.6, z: -3.9, yaw: 2.9 })
    s.seatNpc(1, { hair: 'bob', shirt: '#d84a5f' }, { pose: 'read' })
    s.seatNpc(2, { hat: 'beanie', hatColor: '#4a6ad8', shirt: '#8a8a96' }, { pose: 'read' })
    s.seatNpc(0)
    s.second = s.crowd[1]
  },
  tick(s, dt) {
    // The librarian walks to the ladder and back.
    const up = s.vars.up ? 1 : 0
    const w = s.watcher
    const h = w.home
    s.vars.u = (s.vars.u ?? 0) + (up - (s.vars.u ?? 0)) * Math.min(1, dt * 4)
    const u = s.vars.u
    w.root.position.set(h.x + (-1.55 - h.x) * u, u > 0.6 ? (u - 0.6) * 2.6 : 0, h.z + (-4.0 - h.z) * u)
  },
  events: {
    stamp: { w: { pose: 'write', look: [0, 0.5], face: 'focus', motion: 'type' }, say: '🔖 Overdue. Overdue. OVERDUE.' },
    ladder: { w: { pose: 'board', yaw: Math.PI, face: 'focus' }, on: (s) => (s.vars.up = true), warn: (s) => (s.vars.up = false), off: (s) => (s.vars.up = false), say: '🪜 Top shelf again...' },
    shelve: { w: { pose: 'board', yaw: 2.6, face: 'focus', motion: 'board' }, say: '📚 A... B... where is C?' },
    thunder: { w: { pose: 'shocked', yaw: 1.4, face: 'shock' }, c: { pose: 'shocked', face: 'shock' }, tick: (s, dt, t) => (s.stage.hemi.intensity = 1.6 + (Math.sin(t * 37) > 0.75 ? 4 : 0)), off: (s) => (s.stage.hemi.intensity = 1.6) },
    books: { w: { pose: 'shocked', yaw: 1.9, face: 'angry' }, c: { face: 'shock', pose: 'shocked' }, on: (s) => ((s.stage.fx.shake = 0.6), s.stage.fx.cloud({ x: 3.4, y: 0.6, z: -1 }, { n: 5, size: 0.6, color: '#d8c8a0' })), say: '😱 NOT THE ENCYCLOPEDIAS!' },
  },
  trap: { w: { pose: 'nose', face: 'angry' }, c: { n: 2, face: 'sus' }, say: '🤫 SHHHHHHHHH!' },
}
