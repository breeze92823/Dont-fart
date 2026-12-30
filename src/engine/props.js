// Furniture and clutter, built from the Kit. Each prop stands on y = 0 at the current k.at(...) origin
// and faces +Z (its user sits or stands on the +Z side) unless noted.
const TAU = Math.PI * 2

export function desk(k, { w = 1.25, d = 0.62, h = 0.74, top = '#d9b07a', leg = '#54575f' } = {}) {
  k.box(w, 0.045, d, top, { y: h - 0.022, m: 'wood', r: 0.012 })
  k.box(w - 0.12, 0.1, d - 0.14, '#6d5a4a', { y: h - 0.1, r: 0.008 })
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.05, h - 0.05, 0.05, leg, { x: x * (w / 2 - 0.06), y: (h - 0.05) / 2, z: z * (d / 2 - 0.06), m: 'metal' })
  for (const x of [-1, 1]) k.box(0.035, 0.035, d - 0.14, leg, { x: x * (w / 2 - 0.06), y: 0.13, m: 'metal' })
}

export function chair(k, { color = '#f3efe6', leg = '#6a6d75', seat = 0.45, back = 0.92, cushion = null } = {}) {
  k.box(0.46, 0.05, 0.44, color, { y: seat, r: 0.02, m: 'gloss' })
  if (cushion) k.box(0.42, 0.06, 0.4, cushion, { y: seat + 0.05, r: 0.026, m: 'fabric' })
  k.box(0.46, back - seat - 0.12, 0.045, color, { y: (back + seat) / 2 + 0.06, z: 0.21, r: 0.02, m: 'gloss' })
  for (const x of [-0.19, 0.19]) {
    k.box(0.035, back - 0.05, 0.035, leg, { x, y: (back - 0.05) / 2, z: 0.18, m: 'metal' })
    k.box(0.035, seat, 0.035, leg, { x, y: seat / 2, z: -0.18, m: 'metal' })
  }
  k.box(0.38, 0.025, 0.025, leg, { y: 0.18, z: -0.18, m: 'metal' })
}

export function fancyChair(k, { wood = '#5a2616', cushion = '#c4202b' } = {}) {
  k.box(0.5, 0.07, 0.48, wood, { y: 0.42, m: 'wood', r: 0.02 })
  k.box(0.46, 0.08, 0.44, cushion, { y: 0.48, m: 'fabric', r: 0.035 })
  k.box(0.5, 0.62, 0.06, wood, { y: 0.84, z: 0.23, m: 'wood', r: 0.025 })
  k.box(0.4, 0.46, 0.05, cushion, { y: 0.84, z: 0.195, m: 'fabric', r: 0.022 })
  k.ball(0.04, '#d9a441', { x: -0.23, y: 1.17, z: 0.23, m: 'metal', seg: 8 })
  k.ball(0.04, '#d9a441', { x: 0.23, y: 1.17, z: 0.23, m: 'metal', seg: 8 })
  for (const x of [-0.2, 0.2]) for (const z of [-0.18, 0.2]) k.cyl(0.032, 0.02, 0.4, wood, { x, y: 0.2, z, m: 'wood', seg: 8 })
}

export function officeChair(k, { color = '#2b2f3a', back = 0.62 } = {}) {
  k.box(0.52, 0.1, 0.5, color, { y: 0.5, r: 0.045, m: 'fabric' })
  k.box(0.5, back, 0.09, color, { y: 0.66 + back / 2, z: 0.25, r: 0.04, m: 'fabric' })
  k.cyl(0.03, 0.03, 0.3, '#7d818c', { y: 0.3, m: 'metal', seg: 10 })
  for (let i = 0; i < 5; i++) k.at(0, 0, 0, (i / 5) * TAU, () => {
    k.box(0.05, 0.045, 0.3, '#33363f', { y: 0.12, z: 0.15 })
    k.ball(0.04, '#17181d', { y: 0.04, z: 0.29, seg: 8 })
  })
  for (const x of [-0.28, 0.28]) {
    k.box(0.05, 0.2, 0.05, '#33363f', { x, y: 0.6, z: 0.05 })
    k.box(0.07, 0.04, 0.3, '#33363f', { x, y: 0.71, z: 0.02 })
  }
}

export function armchair(k, { color = '#7a2f3f', leg = '#3b2416' } = {}) {
  k.box(0.82, 0.24, 0.76, color, { y: 0.3, r: 0.06, m: 'fabric' })
  k.box(0.56, 0.14, 0.58, color, { y: 0.47, z: -0.04, r: 0.06, m: 'fabric', shade: 0.1 })
  k.box(0.82, 0.76, 0.2, color, { y: 0.74, z: 0.32, r: 0.08, m: 'fabric' })
  for (const x of [-0.36, 0.36]) k.box(0.17, 0.36, 0.72, color, { x, y: 0.5, z: -0.02, r: 0.07, m: 'fabric' })
  for (const x of [-0.32, 0.32]) for (const z of [-0.3, 0.3]) k.cyl(0.035, 0.02, 0.18, leg, { x, y: 0.09, z, seg: 8, m: 'wood' })
}

export function stool(k, { color = '#c4202b', h = 0.72 } = {}) {
  k.cyl(0.19, 0.19, 0.08, color, { y: h, m: 'fabric' })
  k.cyl(0.2, 0.2, 0.03, '#d9a441', { y: h - 0.05, m: 'metal' })
  k.cyl(0.03, 0.03, h, '#8c8f99', { y: h / 2, m: 'metal', seg: 10 })
  k.cyl(0.18, 0.21, 0.04, '#8c8f99', { y: 0.02, m: 'metal' })
  k.ring(0.14, 0.012, '#8c8f99', { y: h * 0.35, rx: Math.PI / 2, m: 'metal' })
}

export function roundTable(k, { r = 0.8, h = 0.74, cloth = '#fff6e4', skirt = 0.5 } = {}) {
  k.cyl(r, r, 0.04, cloth, { y: h - 0.02, seg: 32, m: 'fabric', noShadow: true })
  const pts = []
  for (let i = 0; i <= 5; i++) pts.push([r + 0.004 + (i / 5) * 0.05, h - 0.02 - (i / 5) * skirt])
  k.lathe(pts.reverse(), cloth, { m: 'fabric', seg: 32, shade: 0.3 })
  k.cyl(0.07, 0.09, h, '#4a2417', { y: h / 2, m: 'wood' })
  k.cyl(0.3, 0.36, 0.05, '#4a2417', { y: 0.025, m: 'wood' })
}

export function table(k, { w = 2, d = 1, h = 0.75, top = '#7a4426', leg = '#4b2817', mat = 'wood' } = {}) {
  k.box(w, 0.07, d, top, { y: h - 0.035, m: mat, r: 0.02 })
  k.box(w - 0.2, 0.1, d - 0.2, leg, { y: h - 0.12, m: 'wood' })
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.1, h - 0.07, 0.1, leg, { x: x * (w / 2 - 0.12), y: (h - 0.07) / 2, z: z * (d / 2 - 0.12), m: 'wood' })
}

export function counter(k, { w = 3, d = 0.6, h = 1.05, body = '#5a2616', top = '#2b1a14' } = {}) {
  k.box(w, h - 0.06, d, body, { y: (h - 0.06) / 2, m: 'wood' })
  k.box(w + 0.1, 0.06, d + 0.12, top, { y: h - 0.03, m: 'gloss', r: 0.02 })
  const n = Math.max(1, Math.round(w / 0.8))
  for (let i = 0; i < n; i++) k.box(w / n - 0.14, h - 0.36, 0.03, body, { x: -w / 2 + (w / n) * (i + 0.5), y: h / 2 - 0.02, z: d / 2 + 0.01, m: 'wood', r: 0.012 })
  k.box(w, 0.1, 0.03, top, { y: 0.05, z: d / 2 + 0.01 })
}

export const candle = (k, { h = 0.22, holder = '#d9a441' } = {}) => {
  k.cyl(0.075, 0.09, 0.025, holder, { y: 0.0125, m: 'metal' })
  k.cyl(0.033, 0.036, h, '#fff3d8', { y: 0.025 + h / 2, m: 'gloss' })
  k.ball(0.022, '#ffc23a', { y: h + 0.065, s: [1, 1.9, 1], m: 'glow', glow: 1.5, seg: 8 })
}
export const plate = (k, { r = 0.15, color = '#ffffff' } = {}) => {
  k.lathe([[0, 0.004], [r * 0.65, 0.004], [r, 0.022], [r * 0.98, 0.028], [r * 0.62, 0.012], [0, 0.012]], color, { m: 'gloss', seg: 24, noShadow: true })
}
export const wineGlass = (k, { wine = '#b01230' } = {}) => {
  k.lathe([[0.045, 0], [0.045, 0.006], [0.008, 0.014], [0.007, 0.09], [0.035, 0.12], [0.048, 0.16], [0.042, 0.22]], '#e8f4ff', { m: 'glass', seg: 14 })
  if (wine) k.lathe([[0, 0.112], [0.03, 0.12], [0.043, 0.155], [0, 0.156]], wine, { m: 'gloss', seg: 14 })
}
export const bottle = (k, { color = '#1f5f36', label = '#f4ead0', h = 0.3 } = {}) => {
  k.lathe([[0, 0], [0.042, 0], [0.042, h * 0.6], [0.016, h * 0.76], [0.015, h], [0, h]], color, { m: 'gloss', seg: 12 })
  if (label) k.cyl(0.0435, 0.0435, h * 0.26, label, { y: h * 0.34, seg: 12, open: true })
}
export const waterBottle = (k, { color = '#9fd8f4', cap = '#1f6fe0', h = 0.23 } = {}) => {
  k.cyl(0.038, 0.038, h, color, { y: h / 2, m: 'water', seg: 14 })
  k.cyl(0.0375, 0.0375, h * 0.7, '#5cb8ee', { y: h * 0.36, m: 'gloss', seg: 14 })
  k.cyl(0.03, 0.03, 0.045, cap, { y: h + 0.022, m: 'gloss', seg: 14 })
}
export const mug = (k, { color = '#ffffff', drink = '#4b2a17' } = {}) => {
  k.cyl(0.042, 0.038, 0.095, color, { y: 0.0475, m: 'gloss' })
  k.cyl(0.036, 0.036, 0.004, drink, { y: 0.094, noShadow: true })
  k.ring(0.028, 0.008, color, { x: 0.05, y: 0.05, m: 'gloss', seg: 12 })
}
export const book = (k, { color = '#b7352e', w = 0.17, d = 0.24, h = 0.035 } = {}) => {
  k.box(w, h, d, color, { y: h / 2, r: 0.004 })
  k.box(w - 0.012, h - 0.012, d - 0.01, '#f7f0dc', { x: 0.008, y: h / 2, r: 0 })
}
export const paper = (k, { w = 0.21, d = 0.29, color = '#ffffff', lines = true } = {}) => {
  k.box(w, 0.003, d, color, { y: 0.002, r: 0, noShadow: true, flat: true })
  if (lines) for (let i = 0; i < 6; i++) k.box(w * (i % 3 === 2 ? 0.45 : 0.75), 0.001, 0.006, '#8b94a8', { x: i % 3 === 2 ? -w * 0.15 : 0, y: 0.0045, z: -d * 0.36 + i * d * 0.13, r: 0, noShadow: true, flat: true })
}
export const pencil = (k, { color = '#ffc21a' } = {}) => {
  k.cyl(0.006, 0.006, 0.16, color, { y: 0.006, rx: Math.PI / 2, seg: 6, noShadow: true })
  k.cone(0.006, 0.02, '#f2d3a0', { y: 0.006, z: -0.09, rx: -Math.PI / 2, seg: 6, noShadow: true })
  k.cyl(0.0065, 0.0065, 0.02, '#ff7a8a', { y: 0.006, z: 0.085, rx: Math.PI / 2, seg: 6, noShadow: true })
}
export const pencilCase = (k, { color = '#2f6fd0' } = {}) => {
  k.box(0.22, 0.05, 0.08, color, { y: 0.026, r: 0.02, m: 'fabric' })
  k.box(0.2, 0.006, 0.01, '#e9ecf4', { y: 0.052, r: 0, m: 'metal' })
}
export const laptop = (k, { color = '#c9ced8', screen = '#3f7fd8' } = {}) => {
  k.box(0.34, 0.016, 0.24, color, { y: 0.008, m: 'metal' })
  k.box(0.29, 0.002, 0.11, '#2b2f3a', { y: 0.017, z: -0.03, r: 0 })
  k.at(0, 0.012, -0.12, 0, () => {
    k.box(0.34, 0.225, 0.012, color, { y: 0.11, z: -0.03, rx: -0.24, m: 'metal' })
    k.box(0.315, 0.195, 0.004, screen, { y: 0.112, z: -0.022, rx: -0.24, m: 'glow', glow: 0.8, r: 0 })
  })
}
export const monitor = (k, { screen = '#3f7fd8', w = 0.55 } = {}) => {
  k.box(0.22, 0.02, 0.16, '#2b2f3a', { y: 0.01 })
  k.box(0.04, 0.14, 0.03, '#2b2f3a', { y: 0.08, z: -0.03 })
  k.box(w, w * 0.6, 0.035, '#20232c', { y: 0.14 + w * 0.3, r: 0.012, m: 'gloss' })
  k.box(w - 0.04, w * 0.6 - 0.04, 0.004, screen, { y: 0.14 + w * 0.3, z: 0.018, m: 'glow', glow: 0.75, r: 0 })
}
export const phone = (k, { screen = '#6fd0ff' } = {}) => {
  k.box(0.075, 0.01, 0.15, '#1b1d25', { y: 0.005, m: 'gloss', noShadow: true })
  k.box(0.065, 0.002, 0.135, screen, { y: 0.011, m: 'glow', glow: 0.8, r: 0 })
}

export function backpack(k, { color = '#7b3fb0', strap = '#1f1f29' } = {}) {
  k.box(0.38, 0.46, 0.24, color, { y: 0.24, r: 0.07, seg: 2, m: 'fabric' })
  k.box(0.3, 0.2, 0.08, color, { y: 0.17, z: 0.14, r: 0.03, m: 'fabric' })
  k.box(0.26, 0.012, 0.012, '#e9ecf4', { y: 0.255, z: 0.17, r: 0, m: 'metal' })
  for (const x of [-0.1, 0.1]) k.box(0.055, 0.42, 0.02, strap, { x, y: 0.26, z: 0.122, r: 0.004 })
  k.ring(0.045, 0.012, strap, { y: 0.48, seg: 10 })
}

export function plant(k, { pot = '#c96a3c', h = 1, color = '#3f8f45' } = {}) {
  k.cyl(0.17, 0.12, 0.28, pot, { y: 0.14, m: 'gloss' })
  k.cyl(0.185, 0.185, 0.05, pot, { y: 0.27, m: 'gloss' })
  k.cyl(0.155, 0.155, 0.01, '#3a261a', { y: 0.285 })
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4
    const t = 0.35 + ((i * 37) % 10) / 22
    k.at(0, 0.28, 0, a, () => {
      const len = h * (0.5 + ((i * 53) % 10) / 20)
      k.cone(0.075, len, i % 2 ? color : '#57ab57', { x: Math.sin(t) * len * 0.45, y: Math.cos(t) * len * 0.5, rz: -t, s: [1, 1, 0.28], seg: 6, noShadow: i > 2 })
    })
  }
}

export function flowers(k, { colors = ['#ff9fc0', '#ffffff', '#ffd1e0'], vase = '#cfe8f5', n = 7, h = 0.26 } = {}) {
  if (vase) k.lathe([[0, 0], [0.05, 0], [0.065, 0.06], [0.035, 0.13], [0.05, 0.16]], vase, { m: 'gloss', seg: 14 })
  for (let i = 0; i < n; i++) {
    const a = i * 2.4
    const r = 0.03 + (i / n) * 0.09
    const x = Math.cos(a) * r
    const z = Math.sin(a) * r
    const y = h - r * 0.7
    k.cyl(0.004, 0.004, y - 0.1, '#4f9a4a', { x: x * 0.6, y: 0.1 + (y - 0.1) / 2, z: z * 0.6, seg: 5, noShadow: true })
    rose(k, x, y, z, colors[i % colors.length], 0.035)
  }
}
export function rose(k, x, y, z, color, r = 0.04) {
  k.ball(r, color, { x, y, z, seg: 7, noShadow: true })
  for (let j = 0; j < 3; j++) k.ball(r * 0.72, color, { x: x + Math.cos(j * 2.1) * r * 0.6, y: y - r * 0.15, z: z + Math.sin(j * 2.1) * r * 0.6, seg: 5, noShadow: true })
}

export function radiator(k, w = 1.1) {
  const n = Math.round(w / 0.1)
  for (let i = 0; i < n; i++) k.box(0.075, 0.5, 0.09, '#f1efe8', { x: -w / 2 + (i + 0.5) * (w / n), y: 0.4, z: 0.08, r: 0.02, m: 'gloss' })
  k.cyl(0.02, 0.02, 0.2, '#d8d5cc', { x: -w / 2 - 0.05, y: 0.1, z: 0.08, seg: 8, m: 'metal' })
}

export function bin(k, { color = '#5b6270' } = {}) {
  k.cyl(0.16, 0.12, 0.34, color, { y: 0.17, m: 'gloss' })
  k.ring(0.16, 0.012, '#3b414c', { y: 0.34, rx: Math.PI / 2 })
  k.ball(0.06, '#f5f5f0', { x: 0.03, y: 0.34, seg: 6 })
}

export function bookshelf(k, { w = 1.6, h = 2.2, d = 0.32, wood = '#7a4a2a', rows = 5, seed = 1, bottom = 0.08 } = {}) {
  const cols = ['#b7352e', '#2f6fb0', '#2f8f5a', '#d9a441', '#7a4aa0', '#e07a3a', '#394a6b', '#e8dcc0', '#8a2f55']
  k.box(w, 0.06, d, wood, { y: h - 0.03, m: 'wood' })
  k.box(w, bottom, d, wood, { y: bottom / 2, m: 'wood' })
  k.box(w, h, 0.03, wood, { y: h / 2, z: -d / 2 + 0.015, m: 'wood', shade: 0.45 })
  for (const x of [-w / 2 + 0.025, w / 2 - 0.025]) k.box(0.05, h, d, wood, { x, y: h / 2, m: 'wood' })
  let s = seed * 97
  const rnd = () => ((s = (s * 16807 + 11) % 2147483647) % 1000) / 1000
  const rh = (h - bottom - 0.06) / rows
  for (let r = 0; r < rows; r++) {
    const y = bottom + r * rh
    if (r) k.box(w - 0.08, 0.035, d - 0.03, wood, { y, z: 0.01, m: 'wood' })
    let x = -w / 2 + 0.07
    while (x < w / 2 - 0.13) {
      if (rnd() < 0.09) {
        x += 0.1
        continue
      }
      const bw = 0.03 + rnd() * 0.045
      const bh = rh * (0.6 + rnd() * 0.25)
      k.box(bw - 0.004, bh, d * 0.62, cols[Math.floor(rnd() * cols.length)], { x: x + bw / 2, y: y + 0.02 + bh / 2, z: 0.03, r: 0, noShadow: true })
      x += bw
    }
  }
}

export function column(k, { h = 5, r = 0.28, color = '#e6dccb', cap = '#e0b34c' } = {}) {
  k.cyl(r, r * 1.08, h - 0.7, color, { y: h / 2, seg: 20, m: 'gloss' })
  k.box(r * 2.9, 0.2, r * 2.9, color, { y: 0.1, r: 0.03, m: 'gloss' })
  k.cyl(r * 1.25, r * 1.4, 0.14, color, { y: 0.27, seg: 20, m: 'gloss' })
  k.cyl(r * 1.4, r * 1.1, 0.16, cap, { y: h - 0.36, seg: 20, m: 'metal' })
  k.box(r * 3.1, 0.28, r * 3.1, color, { y: h - 0.14, r: 0.03, m: 'gloss' })
}

export function chandelier(k, { arms = 6, r = 0.6, drop = 0.7, color = '#d9a441' } = {}) {
  k.cyl(0.015, 0.015, drop, color, { y: drop / 2 + 0.1, m: 'metal', seg: 6, noShadow: true })
  k.ball(0.09, color, { y: 0.08, m: 'metal' })
  k.ring(r, 0.025, color, { rx: Math.PI / 2, m: 'metal', seg: 28 })
  for (let i = 0; i < arms; i++) k.at(0, 0, 0, (i / arms) * TAU, () => {
    k.box(r, 0.03, 0.03, color, { x: r / 2, m: 'metal' })
    k.cyl(0.05, 0.03, 0.03, color, { x: r, y: 0.04, m: 'metal', seg: 10 })
    k.cyl(0.022, 0.022, 0.12, '#fff6e0', { x: r, y: 0.11, seg: 8 })
    k.ball(0.026, '#ffd76a', { x: r, y: 0.2, s: [1, 1.7, 1], m: 'glow', glow: 1.5, seg: 8 })
  })
}

export function pew(k, { w = 2.4, wood = '#5b2d1a' } = {}) {
  k.box(w, 0.06, 0.42, wood, { y: 0.44, z: -0.02, m: 'wood' })
  k.box(w, 0.55, 0.06, wood, { y: 0.72, z: 0.21, m: 'wood' })
  k.box(w + 0.06, 0.07, 0.12, wood, { y: 1.01, z: 0.21, m: 'wood', r: 0.025 })
  k.box(w, 0.3, 0.04, wood, { y: 0.24, z: 0.12, m: 'wood' })
  for (const x of [-w / 2, w / 2]) {
    k.box(0.09, 0.98, 0.56, wood, { x, y: 0.49, z: 0.01, m: 'wood', r: 0.03 })
    k.box(0.11, 0.05, 0.6, wood, { x, y: 1, z: 0.01, m: 'wood', r: 0.02 })
  }
}

export function lectern(k, { wood = '#5b2d1a', front = null, h = 1.12 } = {}) {
  k.box(0.62, h, 0.42, wood, { y: h / 2, m: 'wood' })
  k.box(0.76, 0.07, 0.56, wood, { y: h + 0.04, rx: 0.18, m: 'wood', r: 0.02 })
  k.box(0.72, 0.1, 0.52, wood, { y: 0.05, m: 'wood' })
  if (front) k.box(0.4, 0.55, 0.02, front, { y: h * 0.55, z: -0.215, m: 'gloss' })
}

export function micStand(k, { h = 1.4 } = {}) {
  k.cyl(0.16, 0.18, 0.03, '#23252d', { y: 0.015, m: 'metal' })
  k.cyl(0.012, 0.012, h, '#8f939e', { y: h / 2, m: 'metal', seg: 8 })
  k.cyl(0.022, 0.017, 0.12, '#23252d', { y: h + 0.02, z: 0.03, rx: 0.6, seg: 10 })
  k.ball(0.034, '#b9bec9', { y: h + 0.075, z: 0.07, m: 'metal', seg: 10 })
}

export function deskMic(k) {
  k.cyl(0.05, 0.055, 0.02, '#23252d', { y: 0.01, m: 'metal', seg: 12 })
  k.cyl(0.005, 0.005, 0.24, '#23252d', { y: 0.13, z: 0.03, rx: 0.25, seg: 6, noShadow: true })
  k.ball(0.018, '#3b3f4b', { y: 0.25, z: 0.06, seg: 8, noShadow: true })
}

export function tripodCamera(k, { body = '#23252d', h = 1.25, big = false } = {}) {
  for (let i = 0; i < 3; i++) k.at(0, 0, 0, (i / 3) * TAU, () => k.cyl(0.014, 0.018, h * 1.06, '#4a4e5a', { y: h / 2, z: 0.2, rx: -0.33, seg: 6, m: 'metal' }))
  const s = big ? 1.7 : 1
  k.at(0, h + 0.1 * s, 0, 0, () => {
    k.box(0.2, 0.17, 0.3, body, { r: 0.02, m: 'gloss' })
    k.cyl(0.07, 0.06, 0.16, '#14151a', { z: 0.21, rx: Math.PI / 2, m: 'gloss' })
    k.cyl(0.052, 0.052, 0.01, '#3b5a9a', { z: 0.295, rx: Math.PI / 2, m: 'gloss' })
    k.box(0.08, 0.07, 0.1, body, { y: 0.115, z: -0.03 })
  }, s)
}

export function speaker(k, { h = 1 } = {}) {
  k.box(0.46, h, 0.4, '#20222a', { y: h / 2, r: 0.02 })
  k.cyl(0.16, 0.16, 0.02, '#0d0e12', { y: h * 0.33, z: 0.205, rx: Math.PI / 2 })
  k.cyl(0.07, 0.1, 0.03, '#4a4e5a', { y: h * 0.33, z: 0.21, rx: Math.PI / 2 })
  k.cyl(0.075, 0.075, 0.02, '#0d0e12', { y: h * 0.74, z: 0.205, rx: Math.PI / 2 })
}

export function sofaSeat(k, { color = '#b0202c', arm = '#20151a', cup = true } = {}) {
  k.box(0.6, 0.2, 0.58, color, { y: 0.38, r: 0.06, m: 'fabric' })
  k.box(0.6, 0.72, 0.16, color, { y: 0.76, z: 0.28, r: 0.07, m: 'fabric' })
  k.box(0.6, 0.28, 0.5, arm, { y: 0.14 })
  for (const x of [-0.36, 0.36]) {
    k.box(0.12, 0.5, 0.6, arm, { x, y: 0.37, r: 0.03 })
    if (cup) k.cyl(0.045, 0.045, 0.02, '#0c0c10', { x, y: 0.63, z: -0.2 })
  }
}

export function popcorn(k, { color = '#d8262f' } = {}) {
  k.cyl(0.085, 0.06, 0.17, '#fff8ec', { y: 0.085, seg: 12 })
  for (let i = 0; i < 6; i++) k.at(0, 0, 0, (i / 6) * TAU, () => k.box(0.035, 0.165, 0.006, color, { y: 0.085, z: 0.073, rx: 0.15, r: 0 }))
  for (let i = 0; i < 12; i++) k.ball(0.022, i % 3 ? '#fff0c4' : '#ffe08a', { x: Math.cos(i * 2.4) * 0.05 * ((i % 4) / 3), y: 0.18 + ((i * 7) % 5) * 0.006, z: Math.sin(i * 2.4) * 0.06 * ((i % 4) / 3 + 0.2), seg: 5, noShadow: true })
}

export function floorLamp(k, { shade = '#ffe9b8', h = 1.6 } = {}) {
  k.cyl(0.15, 0.17, 0.03, '#33302e', { y: 0.015, m: 'metal' })
  k.cyl(0.014, 0.014, h, '#c79a45', { y: h / 2, m: 'metal', seg: 8 })
  k.cyl(0.13, 0.23, 0.28, shade, { y: h, m: 'glow', glow: 0.95, seg: 20 })
}

export function wallLamp(k, { shade = '#ffe2a4' } = {}) {
  k.box(0.1, 0.18, 0.03, '#c79a45', { z: 0.015, m: 'metal' })
  k.cyl(0.05, 0.09, 0.15, shade, { y: 0.07, z: 0.11, m: 'glow', glow: 1.05, seg: 14 })
}

// Control panel with rows of buttons, gauges and small screens (submarine, capsule, studio, scanner).
export function console_(k, { w = 1.4, h = 0.95, d = 0.5, color = '#5a6670', seed = 3, glow = ['#ff5a4a', '#ffd23c', '#5cff8a', '#5cc8ff'] } = {}) {
  k.box(w, h * 0.72, d, color, { y: h * 0.36, m: 'gloss' })
  k.box(w, 0.06, d * 0.95, color, { y: h * 0.78, z: 0.03, rx: 0.38, m: 'gloss' })
  k.box(w, h * 0.6, 0.12, color, { y: h * 1.05, z: -d / 2 + 0.06, m: 'gloss' })
  const n = Math.floor(w / 0.13)
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) {
    const on = (i * 7 + j * 5 + seed) % 4
    const x = -w / 2 + (i + 0.5) * (w / n)
    k.box(0.05, 0.03, 0.05, on ? glow[(i + j + seed) % glow.length] : '#2b3038', { x, y: h * 0.83 - (j - 1) * 0.052, z: 0.03 + (j - 1) * 0.12, rx: 0.38, m: on ? 'glow' : 'gloss', glow: 0.85, r: 0.006, noShadow: true })
  }
  for (let i = 0; i < Math.floor(w / 0.42); i++) {
    const x = -w / 2 + 0.24 + i * 0.42
    if ((i + seed) % 2) {
      k.cyl(0.12, 0.12, 0.02, '#e8ecef', { x, y: h * 1.12, z: -d / 2 + 0.13, rx: Math.PI / 2, seg: 18 })
      k.ring(0.12, 0.014, '#c9ced6', { x, y: h * 1.12, z: -d / 2 + 0.14, m: 'metal' })
      k.box(0.012, 0.09, 0.006, '#d42a2a', { x: x + 0.02, y: h * 1.12 + 0.02, z: -d / 2 + 0.146, rz: -0.7 + i, r: 0 })
    } else k.box(0.3, 0.2, 0.02, glow[(i + seed + 2) % glow.length], { x, y: h * 1.12, z: -d / 2 + 0.13, m: 'glow', glow: 0.5, r: 0.01 })
  }
}

export function pipe(k, a, b, { r = 0.05, color = '#8a939c', bands = 2 } = {}) {
  const [ax, ay, az] = a
  const [bx, by, bz] = b
  const dx = bx - ax
  const dy = by - ay
  const dz = bz - az
  const len = Math.hypot(dx, dy, dz)
  const ry = Math.atan2(dx, dz)
  const rx = Math.acos(dy / len)
  k.at((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, ry, () => {
    k.cyl(r, r, len, color, { rx, m: 'metal', seg: 10, noShadow: true })
    for (let i = 0; i < bands; i++) {
      const t = (i + 0.5) / bands - 0.5
      k.cyl(r * 1.25, r * 1.25, 0.05, color, { rx, y: Math.cos(rx) * len * t, z: Math.sin(rx) * len * t, m: 'metal', seg: 10, noShadow: true })
    }
  })
}

export function crate(k, { s = 0.6, color = '#b98a55' } = {}) {
  k.box(s, s, s, color, { y: s / 2, m: 'wood' })
  for (const y of [0.05, s - 0.05]) for (const r of [0, Math.PI / 2]) k.at(0, 0, 0, r, () => k.box(s + 0.03, 0.09, s + 0.03, color, { y, m: 'wood', r: 0.01 }))
}

export function flagStand(k, colors = ['#d42a2a', '#ffffff', '#2f5fc0'], { h = 2.1, vertical = false } = {}) {
  k.cyl(0.13, 0.15, 0.05, '#c79a45', { y: 0.025, m: 'metal' })
  k.cyl(0.014, 0.014, h, '#c79a45', { y: h / 2, m: 'metal', seg: 8 })
  k.ball(0.035, '#ffd66a', { y: h + 0.02, m: 'metal', seg: 8 })
  colors.forEach((c, i) => {
    if (vertical) k.box(0.17, 0.9, 0.035, c, { x: 0.1 + i * 0.16, y: h - 0.55 - i * 0.04, m: 'fabric', r: 0.012, noShadow: true })
    else k.box(0.5, 0.3, 0.03, c, { x: 0.26, y: h - 0.2 - i * 0.295, rz: -0.05, m: 'fabric', r: 0.012, noShadow: true })
  })
}

export function gift(k, { s = 0.26, color = '#ff5a8a', ribbon = '#ffd23c' } = {}) {
  k.box(s, s * 0.8, s, color, { y: s * 0.4, m: 'gloss' })
  k.box(s + 0.01, s * 0.81, s * 0.16, ribbon, { y: s * 0.4 })
  k.box(s * 0.16, s * 0.81, s + 0.01, ribbon, { y: s * 0.4 })
}

export function tree(k, { h = 3, leaf = '#4f9a48', trunk = '#6b4427' } = {}) {
  k.cyl(0.09, 0.15, h * 0.5, trunk, { y: h * 0.25, m: 'wood', seg: 8 })
  for (const [x, y, z, r] of [[0, 0.72, 0, 0.32], [0.2, 0.58, 0.1, 0.23], [-0.2, 0.6, -0.08, 0.24], [0.04, 0.9, -0.04, 0.2]]) k.ball(r * h, leaf, { x: x * h, y: y * h, z: z * h, seg: 9 })
}
export const bush = (k, { r = 0.4, color = '#4f9a48' } = {}) => {
  k.ball(r, color, { y: r * 0.6, seg: 9 })
  k.ball(r * 0.7, color, { x: r * 0.7, y: r * 0.45, seg: 8 })
  k.ball(r * 0.65, color, { x: -r * 0.65, y: r * 0.42, z: r * 0.2, seg: 8 })
}

export function frame(k, w, h, paint, { color = '#d9a441', name } = {}) {
  k.box(w + 0.16, h + 0.16, 0.05, color, { z: 0.025, m: 'metal', r: 0.02, noShadow: true })
  k.box(w + 0.05, h + 0.05, 0.02, '#2a1d14', { z: 0.05, noShadow: true })
  return k.picture(w, h, paint, { z: 0.063, px: 110, name })
}
