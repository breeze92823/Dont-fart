// 13. The Courtroom: high bench, heavy wood, and a gallery that loves drama.
import * as P from '../engine/props.js'
import { buildRoom, wallWindow } from '../engine/room.js'

export default {
  id: 'court',
  amb: 'room',
  light: { sky: '#ffeed0', ground: '#b8845a', hemi: 2, amb: 1.4, ambColor: '#ffe0b0', sun: 2.5, sunColor: '#ffe2a8', sunPos: [-6, 6, 1], sunAt: [0, 0, -1], shadow: 7, env: 0.35, bg: '#7a4a2a', exposure: 1.06 },
  pools: [[0, -2.4, 2.8, 0.45], [-2.6, 1, 2, 0.45]],
  seats: [
    { x: 0, z: 2.35, eye: 1.24, table: 0.76, reach: 0.62 },
    { x: -3.55, z: -0.7, yaw: -1.05, eye: 1.42, y: 0.18, reach: 0.6 },
    { x: 2.6, z: 0.6, yaw: 0.5, eye: 1.24, table: 0.76, reach: 0.62 },
  ],
  watch: { pose: 'hold', face: 'sus' },
  idles: [{ pose: 'read', dur: 4 }, { pose: 'write', motion: 'write', dur: 3 }, { look: 0.7, dur: 1.5, face: 'sus' }, { face: 'shock', dur: 1.2 }, { face: 'sleep', dur: 3 }],
  lines: { sniff: ['👃 I smell guilt!', '🤢 Exhibit P... U!', '😷 *cough* Objection', '⚖️ The evidence is... airborne'], angry: ['⚖️ CONTEMPT OF COURT!', '😡 WHO DARES?!', '👨‍⚖️ I will CLEAR this room!'], blame: ['👉 GUILTY!', '👉 Objection! It was THEM!', '🙅 I plead the fifth!'] },
  build(s) {
    const { k } = s
    buildRoom(k, { w: 10, d: 10, h: 4.4, floor: { type: 'planks', a: '#9a5a30', b: '#74401f', tile: 2.4 }, wall: '#f0dfc0', low: '#6b351a', lowH: 1.5, trim: '#8a4a24', trimMat: 'wood', ceil: { type: 'beams', color: '#e8d4b0', beam: '#6b351a', n: 4 } })
    k.box(1.5, 0.012, 7, '#8a1a2a', { y: 0.008, z: 1, m: 'fabric', noShadow: true })
    // The bench, with the seal and scales above.
    k.at(0, 0, -3.6, 0, () => {
      k.box(3.6, 0.35, 1.9, '#7a3f1e', { y: 0.17, m: 'wood' })
      k.box(3, 1.25, 0.14, '#6b351a', { y: 0.95, z: 0.78, m: 'wood' })
      for (const x of [-1, 0, 1]) k.box(0.8, 0.85, 0.05, '#8a4a24', { x, y: 0.95, z: 0.86, m: 'wood', r: 0.02 })
      k.box(3.2, 0.09, 0.62, '#4a2210', { y: 1.6, z: 0.6, m: 'gloss' })
      for (const x of [-1.42, 1.42]) k.box(0.16, 1.25, 1.4, '#6b351a', { x, y: 0.95, z: 0.1, m: 'wood' })
      k.at(0.75, 1.65, 0.62, 0, () => (k.cyl(0.09, 0.09, 0.035, '#4a2210', { y: 0.02, m: 'wood' })))
      k.at(-0.9, 1.65, 0.55, 0.3, () => (P.book(k, { color: '#8a1a2a', h: 0.06 }), k.at(0, 0.06, 0, 0.2, () => P.book(k, { color: '#22305a', h: 0.05 }))))
      k.box(1.1, 1.5, 0.16, '#5a1a24', { y: 1.5, z: -0.62, m: 'fabric', r: 0.06 })
    })
    k.part('gavel', 0.6, 1.76, -2.98, (p) => (p.cyl(0.05, 0.05, 0.16, '#8a4a24', { rz: Math.PI / 2, m: 'wood' }), p.cyl(0.014, 0.014, 0.3, '#c98a4a', { z: 0.16, rx: Math.PI / 2, m: 'wood' })))
    k.at(0, 3.3, -4.98, 0, () => {
      k.cyl(0.62, 0.62, 0.06, '#e0b03a', { z: 0.03, rx: Math.PI / 2, m: 'metal', seg: 30 })
      k.cyl(0.52, 0.52, 0.06, '#22305a', { z: 0.045, rx: Math.PI / 2, seg: 30 })
      k.box(0.03, 0.56, 0.03, '#ffd66a', { z: 0.09, m: 'metal' })
      k.box(0.62, 0.03, 0.03, '#ffd66a', { y: 0.2, z: 0.09, m: 'metal' })
      for (const x of [-0.29, 0.29]) (k.ball(0.11, '#ffd66a', { x, y: 0.02, z: 0.09, s: [1, 0.45, 0.4], m: 'metal', seg: 10 }), k.box(0.01, 0.2, 0.01, '#ffd66a', { x, y: 0.12, z: 0.09, m: 'metal', r: 0 }))
    })
    for (const x of [-2.7, 2.7]) k.at(x, 0, -4.4, 0, () => P.flagStand(k, x < 0 ? ['#22305a', '#ffffff', '#c4202b'] : ['#c4202b', '#ffd23c', '#22305a'], { h: 2.5 }))
    // Witness stand on the right of the bench, jury box on the left.
    k.at(2.75, 0, -2.6, -0.5, () => {
      k.box(1.2, 0.22, 1.1, '#7a3f1e', { y: 0.11, m: 'wood' })
      for (const [x, z, w, r] of [[0, 0.52, 1.2, 0], [-0.57, 0, 1.05, Math.PI / 2], [0.57, 0, 1.05, Math.PI / 2]]) k.at(x, 0.22, z, r, () => (k.box(w, 0.75, 0.07, '#6b351a', { y: 0.38, m: 'wood' }), k.box(w + 0.06, 0.06, 0.14, '#4a2210', { y: 0.77, m: 'gloss' })))
      k.at(0, 0.99, 0.5, Math.PI, () => P.deskMic(k))
    })
    k.at(-3.75, 0, -1.2, Math.PI / 2, () => {
      k.box(4.2, 0.18, 1.8, '#7a3f1e', { y: 0.09, m: 'wood' })
      k.box(4.2, 0.4, 0.9, '#7a3f1e', { y: 0.2, z: -0.45, m: 'wood' })
      k.box(4.2, 0.8, 0.08, '#6b351a', { y: 0.58, z: 0.9, m: 'wood' })
      k.box(4.3, 0.07, 0.18, '#4a2210', { y: 1, z: 0.9, m: 'gloss' })
    })
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) k.at(-3.6 - r * 0.75, 0.16 + r * 0.2, 0.35 - i * 1.02, -Math.PI / 2, () => P.chair(k, { color: '#5a1a24', leg: '#4a2210' }))
    // Lawyers' tables, railing, gallery bench behind.
    for (const [x, z] of [[0, 1.4], [2.6, -0.35]]) k.at(x, 0, z, 0, () => (P.table(k, { w: 1.9, d: 0.8, h: 0.76, top: '#8a4a24', leg: '#6b351a' }), k.at(-0.55, 0.76, 0, 0.2, () => (P.paper(k), k.at(0.1, 0.004, 0.03, 0.4, () => P.paper(k)))), k.at(0.6, 0.76, 0.05, 0, () => P.book(k, { color: '#22305a', h: 0.07 })), k.at(0.25, 0.76, -0.2, 0, () => P.deskMic(k))))
    k.at(0, 0, 2.4, 0, () => P.fancyChair(k, { wood: '#6b351a', cushion: '#22305a' }))
    k.at(2.6, 0, 0.65, 0, () => P.fancyChair(k, { wood: '#6b351a', cushion: '#22305a' }))
    k.at(-1.55, 0, 1.6, 0.35, () => (k.box(0.5, 0.7, 0.4, '#d9b07a', { y: 0.36, m: 'fabric' }), k.box(0.52, 0.12, 0.42, '#c99a63', { y: 0.76, m: 'fabric' }), k.picture(0.36, 0.2, (c, w, h) => ((c.fillStyle = '#ffffff'), c.fillRect(0, 0, w, h), (c.fillStyle = '#c4202b'), (c.font = `900 ${h * 0.5}px Montserrat`), (c.textAlign = 'center'), c.fillText('EVIDENCE', w / 2, h * 0.68, w * 0.9)), { y: 0.45, z: 0.21, px: 200 })))
    for (const z of [-2.5, 1.6]) for (const sx of [-1, 1]) k.at(sx * 5, 2.8, z, (-sx * Math.PI) / 2, () => wallWindow(k, 1.3, 1.9, { frame: '#8a4a24', cross: true, sky: { land: '#9ab070' } }))
    k.at(0, 3.7, 0.6, 0, () => P.chandelier(k, { arms: 6, r: 0.55, drop: 0.5, color: '#e0b03a' }))
    s.watcherIs({ skin: '#e8b88a', hat: 'wig', shirt: '#22182e', collar: '#ffffff', robe: true, glasses: '#e0b03a', gown: false, voice: 0.6, scale: 1.05 }, { x: 0, y: 0.52, z: -3.75, yaw: 0 })
    s.vars.witness = s.npc({ skin: '#ffd9bb', hair: 'balding', hairColor: '#8a5a2a', shirt: '#e0a84a', stripe: '#8a4a24', voice: 1.2 }, { x: 2.75, y: 0.22, z: -2.75, yaw: -0.5, face: 'grit' })
    s.vars.lawyer = s.npc({ skin: '#6f452b', hair: 'side', hairColor: '#1c1410', shirt: '#ffffff', jacket: '#22305a', tie: '#c4202b', voice: 0.9 }, { x: -1.15, z: -0.9, yaw: 2.4, pose: 'point' })
    s.second = s.vars.lawyer
    const jury = [[0, 1, { skin: '#f3cba4', hair: 'bun', hairColor: '#9a9aa6', shirt: '#8a54c8' }], [0, 2, { skin: '#c98f62', hair: 'afro', hairColor: '#1c1410', shirt: '#3fae5a' }], [0, 3, { skin: '#ffd9bb', hat: 'cap', hatColor: '#d42a2a', hair: 'short', shirt: '#4a9ad8' }], [1, 1, { skin: '#6f452b', hair: 'long', hairColor: '#1c1410', shirt: '#ffb45a' }], [1, 2, { skin: '#f0c49a', hair: 'spiky', hairColor: '#c9973f', shirt: '#d84a5f' }]]
    for (const [r, i, o] of jury) s.npc({ ...o, voice: 0.8 + i * 0.2 }, { x: -3.55 - r * 0.75, y: 0.18 + r * 0.2, z: 0.3 - i * 1.02, yaw: Math.PI / 2, sit: true, pose: 'lap' })
    s.seatNpc(1, { hair: 'bob', shirt: '#26b0a6' }, { pose: 'lap' })
    s.seatNpc(2, { hair: 'side', shirt: '#ffffff', jacket: '#4a2a44', tie: '#ffd23c' }, { pose: 'write' })
    s.vars.wig = 0
  },
  tick(s, dt, t) {
    const g = s.parts.gavel
    g.rotation.x = s.live === s.def.events.gavel ? -0.5 - Math.abs(Math.sin(t * 9)) * 0.8 : 0
    g.position.y = 1.76 + (s.live === s.def.events.gavel ? Math.abs(Math.sin(t * 9)) * 0.12 : 0)
  },
  events: {
    gavel: { w: { pose: 'board', yaw: -0.8, face: 'angry', motion: 'board' }, c: { face: 'shock', motion: 'tremble' }, tick: (s) => (s.stage.fx.shake = Math.max(s.stage.fx.shake, 0.2)), say: '🔨 ORDER! ORDER! ...and fries!' },
    uproar: { w: { pose: 'shocked', yaw: -1.1, face: 'shock' }, c: { pose: 'cheer', face: 'angry', motion: 'bounce' }, say: '😱 SETTLE DOWN!' },
    evidence: { w: { pose: 'read', face: 'focus', look: [0, 0.4] }, c: { n: 3, face: 'sus' }, on: (s) => s.vars.lawyer.act('point', 9, { face: 'talk' }), say: '🔎 Is this... a sock?' },
    wig: { w: { pose: 'bow', yaw: 1.3, look: [0, 0.6], face: 'shock' }, c: { face: 'laugh', motion: 'laugh' }, say: '😳 My WIG! Nobody look!' },
  },
  trap: { w: { pose: 'point', face: 'angry' }, c: { face: 'sus' }, on: (s) => s.vars.lawyer.lookAt(s.eye), say: '👉 YOU! Tell the TRUTH!' },
}
