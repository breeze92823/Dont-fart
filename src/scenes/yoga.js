// 11. Yoga Class: deep breaths, dangerous poses.
import * as P from '../engine/props.js'
import { buildRoom, wallWindow } from '../engine/room.js'

const mat = (k, c) => (k.box(0.68, 0.016, 1.75, c, { y: 0.009, m: 'fabric', r: 0.005 }), k.box(0.6, 0.004, 1.65, c, { y: 0.019, m: 'fabric', r: 0, glow: 1.1 }))
export default {
  id: 'yoga',
  amb: 'birds',
  light: { sky: '#fff2e0', ground: '#c99a6a', hemi: 2, amb: 1.2, ambColor: '#ffeccc', sun: 3, sunColor: '#ffdca0', sunPos: [-6, 4.6, -1.4], sunAt: [0.4, 0, 0], shadow: 6.5, env: 0.35, bg: '#ffe8c4', exposure: 1.04 },
  pools: [[-1.6, 0, 2.6, 0.6], [1.6, -1.6, 2.2, 0.4]],
  seats: [
    { x: 0, z: 2.4, eye: 0.98, reach: 0.6, handY: 0.42 },
    { x: -1.9, z: 0.7, yaw: -0.36, eye: 0.98, reach: 0.6, handY: 0.42 },
    { x: 1.8, z: -0.5, yaw: 0.36, eye: 0.98, reach: 0.6, handY: 0.42 },
  ],
  watch: { pose: 'zen', face: 'happy' },
  idles: [{ pose: 'om', dur: 3, face: 'sleep' }, { face: 'grit', motion: 'tremble', dur: 2.2 }, { motion: 'nod', dur: 1.6 }, { face: 'sleep', dur: 3 }],
  lines: { sniff: ['👃 Breathe in... oh no', '🤢 Not THAT chakra', '😷 Exhale. EXHALE!', '🧘 I am one with the... ew'], angry: ['🧘 Who disturbed the energy?!', '😠 That is NOT inner peace!', '🌬️ WRONG kind of wind!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 9, d: 9.6, h: 3.4, floor: { type: 'planks', a: '#e0b078', b: '#c89058', tile: 2.6 }, wall: '#fbeedb', trim: '#d8a870', trimMat: 'wood', ceil: { type: 'beams', color: '#fff6e8', beam: '#d8a870', n: 4 } })
    for (const z of [-2.7, 0, 2.7]) k.at(-4.5, 1.75, z, Math.PI / 2, () => wallWindow(k, 2, 2.4, { frame: '#d8a870', sky: { top: '#8ad0f0', bottom: '#fff4d0', land: '#7ab860' } }))
    // Front: big sun circle, bamboo, buddha-free little fountain, gong.
    k.at(0, 0, -4.8, 0, () => {
      k.cyl(1.15, 1.15, 0.05, '#ffb45a', { y: 1.75, z: 0.03, rx: Math.PI / 2, seg: 40, noShadow: true })
      k.cyl(0.95, 0.95, 0.05, '#ffcf7a', { y: 1.75, z: 0.045, rx: Math.PI / 2, seg: 40, noShadow: true })
      for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) {
        const h = 2.2 + ((i * 7) % 5) * 0.18
        k.cyl(0.035, 0.04, h, i % 2 ? '#7ab85a' : '#94cc6a', { x: sx * (2.6 + i * 0.2), y: h / 2, z: 0.3 + (i % 2) * 0.14, seg: 8 })
        for (let j = 0; j < 4; j++) k.cyl(0.044, 0.044, 0.025, '#5a9a44', { x: sx * (2.6 + i * 0.2), y: 0.4 + j * 0.5, z: 0.3 + (i % 2) * 0.14, seg: 8 })
      }
    })
    k.box(2.4, 0.18, 1.5, '#c89058', { y: 0.09, z: -3.5, m: 'wood' })
    k.at(0, 0.18, -3.5, Math.PI / 2, () => mat(k, '#ff8aa0'), 0.95)
    k.at(2.15, 0, -3.5, -0.3, () => {
      for (const x of [-0.55, 0.55]) k.box(0.08, 1.6, 0.08, '#8a4a26', { x, y: 0.8, m: 'wood' })
      k.box(1.35, 0.1, 0.1, '#8a4a26', { y: 1.62, m: 'wood' })
    })
    k.part('gong', 2.15, 0.92, -3.5, (p) => (p.cyl(0.42, 0.42, 0.05, '#e0a83a', { rx: Math.PI / 2, m: 'metal', seg: 28 }), p.cyl(0.13, 0.17, 0.05, '#f0c05a', { z: 0.04, rx: Math.PI / 2, m: 'metal' })), { ry: -0.3 })
    const cols = ['#5ac8c0', '#ffb45a', '#a08ae0', '#ff8aa0', '#8ad06a', '#6ab4f0', '#f0d060', '#e07ac0']
    const spots = [[0, 2.4], [-1.9, 0.7], [1.8, -0.5], [-0.75, -0.6], [-2.4, -1.4], [2.1, 1.6], [0.95, -2], [-2.2, 2.6]]
    spots.forEach(([x, z], i) => k.at(x, 0, z - 0.35, 0, () => (mat(k, cols[i]), i && k.at(0.5, 0, -0.5, 0, () => P.waterBottle(k, { cap: cols[(i + 3) % 8] })))))
    for (let i = 0; i < 3; i++) k.ball(0.32, cols[i * 2], { x: 3.6 - (i % 2) * 0.2, y: 0.32, z: -1.8 + i * 0.78, m: 'gloss', seg: 18 })
    k.at(4.2, 0, 2.6, -Math.PI / 2, () => {
      k.box(1.5, 1.2, 0.4, '#d8a870', { y: 0.6, m: 'wood' })
      for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) k.cyl(0.075, 0.075, 0.36, cols[(i + r * 2) % 8], { x: -0.58 + i * 0.23, y: 0.2 + r * 0.36, z: 0.08, rx: Math.PI / 2, m: 'fabric' })
    })
    k.at(3.7, 0, -4, 0, () => P.plant(k, { h: 1.5, pot: '#ffffff' }))
    k.at(-0.95, 0.18, -3.3, 0, () => P.candle(k, { h: 0.14 }))
    k.at(0.95, 0.18, -3.3, 0, () => P.candle(k, { h: 0.14 }))
    s.watcherIs({ skin: '#c98f62', hair: 'bun', hairColor: '#1c1410', shirt: '#8a54c8', short: true, pants: '#5a3a9a', shoes: '#c98f62', earrings: '#ffd23c', voice: 1 }, { x: 0, y: -0.06, z: -3.45, yaw: 0, sit: true })
    const g = (x, z, o) => s.npc({ shoes: '#f0c49a', short: true, ...o }, { x, y: -0.24, z, yaw: Math.PI, sit: true, pose: 'zen' })
    g(-0.75, -0.6, { skin: '#f3cba4', hair: 'long', hairColor: '#c9973f', shirt: '#ff7a9a', pants: '#22305a', scale: 0.9, voice: 1.3 })
    g(-2.4, -1.4, { skin: '#6f452b', hair: 'bald', shirt: '#5ac8c0', beard: '#1c1410', pants: '#22242c', voice: 0.7 })
    g(2.1, 1.6, { skin: '#ffd9bb', hair: 'mohawk', hairColor: '#4ac86a', shirt: '#ffb45a', pants: '#5a6a8a', voice: 1.1 })
    g(0.95, -2, { skin: '#e8b88a', hair: 'bob', hairColor: '#8f8f98', shirt: '#8ad06a', pants: '#3a6a4a', voice: 1.2 })
    s.seatNpc(1, { hair: 'tails', shirt: '#ffd23c', short: true }, { y: -0.24, pose: 'zen' })
    s.seatNpc(2, { hair: 'short', shirt: '#4a9ad8', short: true }, { y: -0.24, pose: 'zen' })
    for (const p of s.people) p.headY = 1.1
    s.watcher.y0 = s.watcher.root.position.y
  },
  events: {
    gong: { w: { pose: 'point', yaw: 0.9, face: 'happy' }, c: { pose: 'om', face: 'sleep' }, tick: (s, dt, t) => (s.parts.gong.rotation.x = Math.sin(t * 14) * 0.16 * Math.exp(-t * 0.6)), say: '🔔 Feel the vibrations...' },
    om: { w: { pose: 'om', face: 'sing', look: [0, -0.3] }, c: { pose: 'om', face: 'sing', motion: 'sing' }, say: '🕉️ OMMMMMMM' },
    demo: { w: { pose: { root: [0, 0, 0], thighL: [-0.2, 0, 0.9], thighR: [-0.2, 0, -0.9], armL: [-3, 0, 0.1], armR: [-3, 0, -0.1], chest: [0.4, 0, 0] }, yaw: Math.PI, face: 'grit' }, tick: (s, dt, t) => (s.watcher.root.rotation.z += (Math.PI - s.watcher.root.rotation.z) * Math.min(1, dt * 6), (s.watcher.root.position.y += (1.62 - s.watcher.root.position.y) * Math.min(1, dt * 6))), warn: (s) => (s.vars.down = true), off: (s) => ((s.watcher.root.rotation.z = 0), (s.watcher.root.position.y = s.watcher.y0)), c: { face: 'shock' }, say: '🤸 Easy, right?' },
    mat: { w: { pose: 'bow', yaw: -1.4, face: 'focus', look: [0, 0.4], motion: 'nod' }, say: '🧻 Stay flat, will you!' },
  },
  trap: { w: { pose: 'om', face: 'grit' }, c: { pose: { thighL: [-2.3, 0, 0.5], thighR: [-2.3, 0, -0.5], shinL: [0.9, 0, 0], shinR: [0.9, 0, 0], armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3], chest: [-0.5, 0, 0] }, face: 'grit', motion: 'tremble' }, say: '🦵 Knees to chest! SQUEEZE!' },
}
