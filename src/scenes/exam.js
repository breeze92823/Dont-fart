// 1. The Exam: a bright classroom, a whiteboard full of gas jokes, one suspicious teacher.
import * as P from '../engine/props.js'
import { buildRoom, sign, wallClock, wallDoor, wallWindow } from '../engine/room.js'

const DESKS = [
  // x, z, backpack colour (row 1 is at the board)
  [-2.3, -2.1, '#3fae5a'], [0, -1.7, '#e0463c'], [2.3, -2.1, '#2f7fd6'],
  [-2.5, 0.05, '#8a54c8'], [0, 0.35, '#3fae5a'], [2.5, 0.05, '#2f7fd6'],
  [-2.45, 2.1, '#8a54c8'], [0, 2.4, '#e0463c'], [2.45, 2.1, '#8a54c8'],
]
const BOARD = ['Chapter 4: GASES', 'Gas expands to fill', 'the room it is in.', 'Q1) 2x + 5 = 17', 'Q2) Speed of smell?', 'Q3) Who did it?!']

function drawBoard(lines, chars) {
  return (c, w, h) => {
    c.fillStyle = '#fdfdfb'
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'rgba(120,140,190,.08)'
    for (let i = 0; i < 5; i++) c.fillRect(((i * 211) % w) - 40, (i * 53) % h, 190, 26)
    let left = chars
    c.textBaseline = 'top'
    lines.forEach((l, i) => {
      if (left <= 0) return
      c.fillStyle = i === 0 ? '#1f7a4a' : i % 2 ? '#2b55b8' : '#c4322b'
      c.font = `600 ${h * 0.13}px Fredoka, sans-serif`
      c.fillText(l.slice(0, left), w * 0.05, h * (0.06 + i * 0.152))
      left -= l.length
    })
  }
}

export default {
  id: 'exam',
  amb: 'class',
  light: { sky: '#fff8ec', ground: '#c9bda6', hemi: 2.1, amb: 1.5, sun: 2.3, sunColor: '#fff0d0', sunPos: [-5.5, 6.2, 2.5], sunAt: [0.6, 0, -0.8], shadow: 6.2, env: 0.3, bg: '#bfe0f2', exposure: 1.12 },
  pools: [[-2, -2, 2.6], [2, -2, 2.6], [0, 1, 2.8], [-3.6, 0.5, 2, 0.5]],
  seats: [
    { x: 0, z: 2.95, eye: 1.24, table: 0.74, reach: 0.64 },
    { x: -2.5, z: 0.65, yaw: -0.36, eye: 1.24, table: 0.74, reach: 0.64 },
    { x: 2.3, z: -1.5, yaw: 0.34, eye: 1.24, table: 0.74, reach: 0.64 },
  ],
  watch: { pose: 'crossed', face: 'sus' },
  idles: [{ motion: 'write', dur: 3 }, { pose: 'lean', dur: 4 }, { face: 'sleep', pose: 'lean', dur: 3 }, { look: 0.7, dur: 1.5, face: 'smirk' }, { look: -0.7, dur: 1.5 }, { motion: 'nod', dur: 2 }],
  lines: { angry: ['😡 WHO DID THAT?!', '😠 Is something FUNNY?', '🤬 In MY classroom?!'], sniff: ['👃 What IS that?', '🙄 Not NOW...', '😷 *cough cough*', '🤢 Ew, Kevin!'] },

  build(s) {
    const { k } = s
    buildRoom(k, {
      w: 8.6, d: 10, h: 3.3, floor: { type: 'carpet', a: '#a89a78', b: '#8f8262', tile: 2.4 }, wall: '#eee9dd', trim: '#1f8a45', crownColor: '#e8e4d8', stripe: 2.15,
      ceil: { type: 'tiles', color: '#fbf8ef', step: 1.05, lamps: [[-2, -2.6, 1.1, 0.55], [2, -2.6, 1.1, 0.55], [-2, 0.6, 1.1, 0.55], [2, 0.6, 1.1, 0.55]] },
    })
    // Front wall.
    k.at(0, 0, -5, 0, () => {
      k.box(3.5, 1.5, 0.05, '#aeb4bd', { y: 1.72, z: 0.03, m: 'metal', noShadow: true })
      k.picture(3.36, 1.36, drawBoard(BOARD, 40), { y: 1.72, z: 0.062, px: 170, name: 'board' })
      k.box(3.3, 0.04, 0.1, '#aeb4bd', { y: 0.97, z: 0.09, m: 'metal' })
      for (const [x, c] of [[-0.3, '#22242c'], [-0.12, '#d42a2a'], [0.06, '#2b55b8']]) k.cyl(0.012, 0.012, 0.13, c, { x, y: 1.0, z: 0.1, rz: Math.PI / 2, seg: 8 })
      k.box(0.14, 0.045, 0.06, '#5b6270', { x: 0.45, y: 1.01, z: 0.1 })
      k.picture(0.62, 0.62, sign(['NO', 'PHONES'], { fg: '#d42a2a', bg: '#f3f1e8', border: '#c9c5b8' }), { x: -2.45, y: 1.85, z: 0.02 })
      k.picture(0.62, 0.62, sign(['QUIET', 'PLEASE'], { fg: '#d42a2a', bg: '#f3f1e8', border: '#c9c5b8' }), { x: 2.45, y: 1.85, z: 0.02 })
      k.at(2.75, 2.68, 0, 0, () => wallClock(k, 0.2))
      k.cyl(0.1, 0.1, 0.09, '#2b2d36', { x: 3.4, y: 2.72, z: 0.05, rx: Math.PI / 2 })
      k.at(3.5, 0, 0, 0, () => k.box(0.5, 1.1, 0.35, '#7a5a3c', { y: 0.55, z: 0.2, m: 'wood' }))
      k.at(3.5, 1.1, 0.2, 0, () => P.plant(k, { h: 0.55, pot: '#e0884a' }))
    })
    // Left wall: windows with blinds over the radiator. Right wall: the door and the notice board.
    for (const z of [-2.6, 0.7]) k.at(-4.3, 1.75, z, Math.PI / 2, () => wallWindow(k, 1.9, 1.25, { blinds: true, sky: { land: '#5fae58' } }))
    for (const z of [-2.6, 0.7]) k.at(-4.3, 0, z, Math.PI / 2, () => P.radiator(k, 1.5))
    k.at(4.3, 0, -2.4, -Math.PI / 2, () => wallDoor(k, { color: '#8a4526', glass: true }))
    k.at(4.3, 1.65, 0.6, -Math.PI / 2, () => {
      k.box(1.9, 1.15, 0.05, '#8a5a36', { z: 0.02, m: 'wood', noShadow: true })
      k.box(1.78, 1.03, 0.02, '#c99a63', { z: 0.045, m: 'fabric', noShadow: true })
      const notes = [['#ffe27a', -0.62, 0.22, 0.05], ['#9fe0ff', -0.2, 0.26, -0.06], ['#ffb3c8', 0.25, 0.2, 0.08], ['#ffffff', 0.62, 0.2, -0.03], ['#b8f0b0', -0.5, -0.24, -0.08], ['#ffffff', 0, -0.22, 0.03], ['#ffd0a0', 0.5, -0.25, 0.06]]
      for (const [c, x, y, r] of notes) k.box(0.32, 0.36, 0.006, c, { x, y, z: 0.06, rz: r, r: 0, noShadow: true })
    })
    // Teacher's desk, projector, bin.
    k.at(-2.5, 0, -3.95, 0, () => {
      k.box(1.7, 0.7, 0.7, '#a8622f', { y: 0.36, m: 'wood' })
      k.box(1.8, 0.05, 0.8, '#c07a40', { y: 0.74, m: 'wood' })
      for (const x of [-0.45, 0.45]) k.box(0.66, 0.5, 0.02, '#8f5226', { x, y: 0.36, z: 0.36, m: 'wood' })
      k.at(0.3, 0.765, 0, Math.PI, () => P.laptop(k, { color: '#3a3f4d' }))
      k.at(-0.55, 0.765, 0.1, 0.2, () => (P.book(k, { color: '#2f6fb0' }), k.at(0.01, 0.036, 0, 0.3, () => P.book(k, { color: '#b7352e' }))))
      k.at(-0.15, 0.765, 0.2, 0, () => P.mug(k))
      k.ball(0.045, '#d42a2a', { x: -0.33, y: 0.805, z: 0.22, m: 'gloss' })
      k.cyl(0.004, 0.004, 0.03, '#5a3a1c', { x: -0.33, y: 0.86, z: 0.22, seg: 5 })
    })
    k.at(-1.2, 0, -4.5, 0, () => P.bin(k))
    k.at(0, 2.8, -1.4, 0, () => {
      k.cyl(0.03, 0.03, 0.5, '#d8dade', { y: 0.25, m: 'metal', noShadow: true })
      k.box(0.42, 0.14, 0.36, '#f3f4f6', { y: -0.05, m: 'gloss', noShadow: true })
      k.cyl(0.05, 0.05, 0.05, '#2b3a5a', { y: -0.05, z: -0.2, rx: Math.PI / 2, m: 'gloss', noShadow: true })
    })
    // Desks, chairs, papers and backpacks.
    const chairs = ['#f4f0e8', '#ffb0b4', '#f4f0e8']
    DESKS.forEach(([x, z, bag], i) => k.at(x, 0, z, i === 6 ? -0.12 : i === 8 ? 0.12 : 0, () => {
      P.desk(k)
      k.at(0, 0, 0.62, 0, () => i !== 7 && P.chair(k, { color: chairs[i % 3] }))
      k.at(-0.12, 0.742, 0.08, 0.06, () => P.paper(k))
      k.at(0.14, 0.742, 0.1, 0.5, () => P.pencil(k))
      if (i % 2) k.at(-0.42, 0.742, -0.14, 0.2, () => P.pencilCase(k, { color: i % 3 ? '#2f6fd0' : '#8a54c8' }))
      else k.at(0.45, 0.742, -0.16, 0, () => P.waterBottle(k))
      if (i !== 7) k.at(x > 0 ? 0.72 : x < 0 ? 0.72 : 0.78, 0, 0.42, 0.25, () => P.backpack(k, { color: bag }))
    }))
    // My own desk: bottle on the right, eraser, a second sheet.
    k.at(0, 0.742, 2.4, 0, () => {
      k.at(0.44, 0, 0.0, 0, () => P.waterBottle(k))
      k.box(0.05, 0.022, 0.03, '#ff9fb0', { x: 0.27, y: 0.011, z: -0.04 })
    })
    // Class.
    s.watcherIs({ skin: '#f0c49a', hair: 'bun', hairColor: '#7a2f1c', shirt: '#f3f3f0', vest: '#c8545e', bowtie: '#c4202b', pants: '#6b2f3a', dress: false, glasses: '#22242c', shoes: '#4a2b1c', voice: 1.15 }, { x: 1.0, z: -4.05, yaw: 0 })
    s.vars.kevin = s.npc({ skin: '#ffd9a0', hat: 'cap', hatColor: '#d8262f', shirt: '#ffd21f', pants: '#2f6fd6', hair: 'short', voice: 1.3 }, { x: -2.3, z: -1.5, yaw: Math.PI, sit: true, pose: 'write' })
    s.npc({ skin: '#6f452b', hair: 'bun', hairColor: '#20140e', shirt: '#f0a92c', pants: '#36405a', voice: 1.4 }, { x: 0, z: -1.1, yaw: Math.PI, sit: true, pose: 'write' })
    s.randomNpc({ x: -2.45, z: 2.65, yaw: Math.PI, sit: true, pose: 'write' }, { hair: 'bob', hairColor: '#7a4a24', shirt: '#1f6f8f', pants: '#8a4a5a' })
    s.randomNpc({ x: 2.45, z: 2.65, yaw: Math.PI, sit: true, pose: 'write' }, { hair: 'spiky', hairColor: '#2b1b12', shirt: '#8a54c8' })
    s.npc({ skin: '#ffd9bb', hair: 'tails', hairColor: '#e6c66a', shirt: '#2ad0b8', pants: '#5a78b0', voice: 1.5 }, { x: 2.5, z: 0.65, yaw: Math.PI, sit: true, pose: 'write' })
    s.seatNpc(0, {}, { pose: 'write' })
    s.seatNpc(1, { skin: '#f3cba4', hair: 'side', hairColor: '#8a5a2a', shirt: '#2f6f9f', pants: '#7a3b4b' }, { pose: 'write' })
    s.seatNpc(2, { skin: '#c98f62', hair: 'bun', hairColor: '#2b1b12', shirt: '#26808f', pants: '#8a4a5a' }, { pose: 'write' })
    s.vars.chars = 34
  },

  events: {
    board: {
      w: { pose: 'board', motion: 'board', yaw: Math.PI, face: 'focus' },
      tick(s, dt) {
        const v = s.vars
        const before = Math.floor(v.chars)
        v.chars += dt * 9
        if (v.chars > 112) v.chars = 0
        if (Math.floor(v.chars) !== before) s.parts.board.userData.redraw(drawBoard(BOARD, Math.floor(v.chars)))
      },
    },
    papers: { w: { pose: 'bow', yaw: -1.5, face: 'focus', motion: 'nod' }, c: { n: 2, face: 'smirk' }, say: '📄 Where did I put it...' },
    cough: { w: { pose: 'crossed', yaw: -0.7, look: [-0.5, 0], face: 'shock' }, c: { pose: 'coughs', motion: 'cough', face: 'shock' }, say: '😮 Goodness! Water!' },
    bell: { w: { pose: 'shocked', yaw: 0.8, look: [0.4, -0.2], face: 'shock' }, c: { pose: 'cheer', face: 'laugh', motion: 'bounce', n: 6 }, say: '🙉 That is NOT the end!' },
  },
  trap: { w: { pose: 'hipsHands', face: 'angry' }, say: ['🧐 AHA!', '😠 I SAW that!'] },
}
