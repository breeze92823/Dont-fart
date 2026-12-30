// Rooms: floor with a painted shade map (contact shadows, lamp pools, dark edges), softly graded
// walls, trim, ceilings, windows, doors and pictures. Everything goes through the Kit.
import { CanvasTexture, Color, Mesh, MeshLambertMaterial, MeshStandardMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace } from 'three'
import { paintFloor } from './textures.js'

const c = new Color()

// A wall (or ceiling) as a finely divided plane, darker toward its edges like baked occlusion.
function gradedPlane(k, w, h, color, o) {
  const sx = Math.max(2, Math.min(14, Math.round(w / 0.7)))
  const sy = Math.max(2, Math.min(10, Math.round(h / 0.45)))
  const g = new PlaneGeometry(w, h, sx, sy).toNonIndexed()
  const p = g.attributes.position
  k.add(g, color, { m: 'plaster', flat: true, noShadow: true, ...o })
  const list = k.buckets.get(o.m || 'plaster')
  const made = list[list.length - 1]
  const cols = made.attributes.color
  c.set(color)
  const edge = o.edge ?? 0.3
  for (let i = 0; i < p.count; i++) {
    const dx = Math.min(p.getX(i) + w / 2, w / 2 - p.getX(i))
    const lo = p.getY(i) + h / 2
    const hi = h / 2 - p.getY(i)
    const f = (d, r) => 1 - Math.exp(-d / r)
    let s = 1 - edge * (1 - f(dx, 0.7)) - edge * 0.8 * (1 - f(lo, 0.55)) - edge * 0.9 * (1 - f(hi, 0.5))
    if (o.light) s *= 1 + o.light * Math.exp(-(((p.getX(i) - (o.lightX || 0)) / 2.4) ** 2) - (hi / 1.6) ** 2)
    cols.setXYZ(i, c.r * s, c.g * s, c.b * s)
  }
  g.dispose()
}

// opts: w (x), d (z), h, floor { type, a, b, tile }, wall, low (wainscot colour), trim, ceil { type, color },
//       open: list of sides without a wall ('back' | 'front' | 'left' | 'right').
// The room is centred on the origin, the front (what players look at) is -Z.
export function buildRoom(k, o) {
  const { w, d, h } = o
  const open = o.open ?? []
  k.roomSize = { w, d }
  k.floorSpec = o.floor
  const sides = [
    ['front', w, 0, -d / 2, 0], ['back', w, 0, d / 2, Math.PI],
    ['left', d, -w / 2, 0, Math.PI / 2], ['right', d, w / 2, 0, -Math.PI / 2],
  ]
  for (const [side, len, x, z, ry] of sides) {
    if (open.includes(side)) continue
    k.at(x, 0, z, ry, () => {
      const lowH = o.low ? (o.lowH ?? 0.95) : 0
      gradedPlane(k, len, h - lowH, o.wall, { y: lowH + (h - lowH) / 2, m: o.wallMat || 'plaster', light: side === 'front' ? 0.12 : 0 })
      if (o.low) {
        gradedPlane(k, len, lowH, o.low, { y: lowH / 2, z: 0.02, m: o.lowMat || 'wood', edge: 0.35 })
        const n = Math.max(2, Math.round(len / 0.9))
        for (let i = 0; i < n; i++) k.box(len / n - 0.16, lowH - 0.32, 0.03, o.low, { x: -len / 2 + (len / n) * (i + 0.5), y: lowH / 2 + 0.02, z: 0.035, m: o.lowMat || 'wood', r: 0.012, noShadow: true })
        k.box(len, 0.07, 0.07, o.trim, { y: lowH, z: 0.035, m: o.trimMat || 'gloss', noShadow: true })
      }
      if (o.trim) {
        k.box(len, 0.14, 0.05, o.trim, { y: 0.07, z: 0.025, m: o.trimMat || 'gloss', noShadow: true })
        if (o.crown !== false) k.box(len, 0.1, 0.09, o.crownColor ?? o.trim, { y: h - 0.05, z: 0.045, m: o.trimMat || 'gloss', noShadow: true })
        if (o.stripe) k.box(len, 0.13, 0.025, o.trim, { y: o.stripe, z: 0.013, m: 'gloss', noShadow: true })
      }
    })
  }
  if (o.ceil && o.ceil.type !== 'none') ceiling(k, o)
}

function ceiling(k, o) {
  const { w, d, h, ceil } = o
  gradedPlane(k, w, d, ceil.color, { y: h, rx: Math.PI / 2, edge: 0.22 })
  if (ceil.type === 'tiles') {
    const step = ceil.step ?? 1.1
    for (let x = -w / 2; x <= w / 2 + 0.01; x += step) k.box(0.035, 0.02, d, ceil.line ?? '#c9c6bd', { x, y: h - 0.01, r: 0, noShadow: true, flat: true })
    for (let z = -d / 2; z <= d / 2 + 0.01; z += step) k.box(w, 0.02, 0.035, ceil.line ?? '#c9c6bd', { y: h - 0.01, z, r: 0, noShadow: true, flat: true })
  } else if (ceil.type === 'beams') {
    const n = ceil.n ?? 4
    for (let i = 0; i < n; i++) k.box(w, 0.26, 0.22, ceil.beam, { y: h - 0.13, z: -d / 2 + (d / n) * (i + 0.5), m: 'wood', noShadow: true })
    k.box(0.24, 0.3, d, ceil.beam, { y: h - 0.17, m: 'wood', noShadow: true })
  }
  for (const [x, z, lw = 1, ld = 0.5] of ceil.lamps ?? []) {
    k.box(lw + 0.08, 0.05, ld + 0.08, '#f4f4f0', { x, y: h - 0.03, z, noShadow: true })
    k.box(lw, 0.02, ld, ceil.lampColor ?? '#fffbe8', { x, y: h - 0.06, z, m: 'glow', r: 0, noShadow: true })
  }
}

// The floor is made last: by then the kit knows every prop's footprint.
export function buildFloor(k, { pools = [], size = 512 } = {}) {
  const spec = k.floorSpec
  if (!spec) return null
  const { w, d } = k.roomSize
  const fw = spec.w ?? w
  const fd = spec.d ?? d
  const map = new CanvasTexture(paintFloor(spec.type, spec.a, spec.b))
  map.wrapS = map.wrapT = RepeatWrapping
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  map.repeat.set(fw / (spec.tile ?? 2), fd / (spec.tile ?? 2))

  // Shade map: white = lit. Blurred by drawing each footprint as a canvas shadow only.
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const g = cv.getContext('2d')
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, size, size)
  const X = (x) => ((x + fw / 2) / fw) * size
  const Z = (z) => ((z + fd / 2) / fd) * size
  const px = size / Math.max(fw, fd)
  for (const s of k.shadows) {
    if (s.w > w * 0.9 && s.d > d * 0.9) continue
    const a = Math.min(0.5, s.a * (0.35 + Math.min(1, Math.max(s.w, s.d)) * 0.4))
    g.shadowColor = `rgba(20,16,34,${a})`
    g.shadowBlur = (0.1 + s.y * 0.5) * px * 2
    g.shadowOffsetX = size * 4
    const x0 = X(s.x - s.w / 2)
    const z0 = Z(s.z - s.d / 2)
    g.fillRect(x0 - size * 4, z0, Math.max(1.5, (s.w / fw) * size), Math.max(1.5, (s.d / fd) * size))
  }
  g.shadowColor = 'transparent'
  // Darker toward the walls.
  if (!spec.open) {
    const e = 0.6 * px
    for (const [x, y, x2, y2] of [[0, 0, e, 0], [size, 0, size - e, 0], [0, 0, 0, e], [0, size, 0, size - e]]) {
      const gr = g.createLinearGradient(x, y, x2, y2)
      gr.addColorStop(0, 'rgba(20,16,34,.42)')
      gr.addColorStop(1, 'rgba(20,16,34,0)')
      g.fillStyle = gr
      g.fillRect(0, 0, size, size)
    }
  }
  if (pools.length) {
    g.globalCompositeOperation = 'multiply'
    g.fillStyle = '#d6d2de'
    g.fillRect(0, 0, size, size)
    g.globalCompositeOperation = 'screen'
    for (const [x, z, r, a = 0.35] of pools) {
      const gr = g.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), r * px)
      gr.addColorStop(0, `rgba(255,255,255,${a})`)
      gr.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = gr
      g.fillRect(0, 0, size, size)
    }
  }
  const shade = new CanvasTexture(cv)
  shade.flipY = true
  const shiny = spec.type === 'marble' || spec.type === 'checker' || spec.rough
  const mat = shiny ? new MeshStandardMaterial({ map, roughness: spec.rough ?? 0.3 }) : new MeshLambertMaterial({ map })
  mat.onBeforeCompile = (s) => {
    s.uniforms.shadeMap = { value: shade }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vShadeUv;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvShadeUv = uv;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D shadeMap;\nvarying vec2 vShadeUv;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= texture2D(shadeMap, vShadeUv).rgb;')
  }
  mat.customProgramCacheKey = () => (shiny ? 'shadedFloorShiny' : 'shadedFloor')
  k.owned.push(map, shade, mat)
  const mesh = new Mesh(new PlaneGeometry(fw, fd), mat)
  mesh.rotation.x = -Math.PI / 2
  mesh.receiveShadow = true
  k.group.add(mesh)
  return mesh
}

// --- Wall fittings (call inside k.at(...) facing +Z out of the wall) -----------------------------------
export function windowSky(ctx, w, h, { top = '#4f9be0', bottom = '#cfeaff', land = '#69a84f', night = false } = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, top)
  g.addColorStop(1, bottom)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  if (night) {
    ctx.fillStyle = '#ffffff'
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % w, ((i * 61) % h) * 0.7, 2, 2)
    ctx.beginPath()
    ctx.arc(w * 0.72, h * 0.25, h * 0.08, 0, 7)
    ctx.fill()
  } else {
    ctx.fillStyle = 'rgba(255,255,255,.85)'
    for (const [x, y, r] of [[0.2, 0.25, 0.08], [0.28, 0.22, 0.1], [0.37, 0.26, 0.07], [0.7, 0.4, 0.07], [0.78, 0.37, 0.09]]) {
      ctx.beginPath()
      ctx.ellipse(x * w, y * h, r * w * 1.2, r * h * 0.7, 0, 0, 7)
      ctx.fill()
    }
  }
  if (land) {
    ctx.fillStyle = land
    ctx.beginPath()
    ctx.moveTo(0, h)
    ctx.lineTo(0, h * 0.74)
    ctx.quadraticCurveTo(w * 0.3, h * 0.6, w * 0.55, h * 0.74)
    ctx.quadraticCurveTo(w * 0.8, h * 0.84, w, h * 0.7)
    ctx.lineTo(w, h)
    ctx.fill()
  }
}

export function wallWindow(k, w, h, o = {}) {
  const f = o.frame ?? '#f3f1ea'
  k.picture(w, h, (c, a, b) => (o.paint ? o.paint(c, a, b) : windowSky(c, a, b, o.sky)), { z: 0.03, px: 80, name: o.name })
  k.box(w + 0.16, 0.08, 0.1, f, { y: h / 2 + 0.04, z: 0.05, m: 'gloss' })
  k.box(w + 0.26, 0.08, 0.2, f, { y: -h / 2 - 0.04, z: 0.09, m: 'gloss' })
  for (const x of [-w / 2 - 0.04, w / 2 + 0.04]) k.box(0.08, h, 0.1, f, { x, z: 0.05, m: 'gloss' })
  const bars = o.bars ?? 1
  for (let i = 1; i <= bars; i++) k.box(0.05, h, 0.06, f, { x: -w / 2 + (w / (bars + 1)) * i, z: 0.05, m: 'gloss' })
  if (o.cross) k.box(w, 0.05, 0.06, f, { z: 0.05, m: 'gloss' })
  if (o.blinds) for (let i = 0; i < 9; i++) k.box(w - 0.04, 0.012, 0.07, '#f4f2ea', { y: h / 2 - 0.05 - i * 0.065, z: 0.1, rx: 0.5, r: 0 })
  if (o.curtain) {
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.cyl(0.055, 0.075, h + 0.5, o.curtain, { x: s * (w / 2 + 0.08 + i * 0.085), y: -0.12, z: 0.12 + (i % 2) * 0.035, m: 'fabric', seg: 8 })
    k.cyl(0.025, 0.025, w + 1.3, o.rod ?? '#d6a63c', { y: h / 2 + 0.17, z: 0.14, rz: Math.PI / 2, m: 'metal', seg: 8 })
  }
}

export function wallDoor(k, o = {}) {
  const col = o.color ?? '#8a4b2a'
  const w = o.w ?? 0.95
  const h = o.h ?? 2.1
  k.box(w + 0.2, h + 0.1, 0.06, o.frame ?? '#efece4', { y: (h + 0.1) / 2, z: 0.02, m: 'gloss' })
  k.box(w, h, 0.06, col, { y: h / 2, z: 0.05, m: 'wood', grain: true })
  for (const [y, ph] of o.glass ? [[0.55, 0.75]] : [[0.55, 0.75], [1.5, 0.75]]) k.box(w * 0.7, ph, 0.02, col, { y, z: 0.085, m: 'wood', grain: true, r: 0.01 })
  if (o.glass) k.box(w * 0.34, 0.62, 0.02, '#bfe3ef', { y: 1.55, z: 0.085, m: 'gloss' })
  k.cyl(0.035, 0.035, 0.06, '#d9b45a', { x: w * 0.38, y: 1, z: 0.11, rx: Math.PI / 2, m: 'metal', seg: 10 })
  k.box(0.13, 0.025, 0.025, '#d9b45a', { x: w * 0.32, y: 1, z: 0.14, m: 'metal' })
}

export function wallClock(k, r = 0.24) {
  k.cyl(r + 0.03, r + 0.03, 0.06, '#22222a', { rx: Math.PI / 2, z: 0.03, m: 'gloss', seg: 28 })
  k.cyl(r, r, 0.02, '#ffffff', { rx: Math.PI / 2, z: 0.065, seg: 28 })
  for (let i = 0; i < 12; i++) k.box(0.014, i % 3 ? 0.03 : 0.055, 0.008, '#22222a', { x: Math.sin((i / 6) * Math.PI) * r * 0.82, y: Math.cos((i / 6) * Math.PI) * r * 0.82, z: 0.078, rz: (-i / 6) * Math.PI, r: 0 })
  const hand = (len, w2, name) => k.part(name, 0, 0, 0.085, (p) => p.box(w2, len, 0.008, '#22222a', { y: len / 2 - 0.02, r: 0 }), { shadow: false })
  hand(r * 0.5, 0.022, 'clockHour')
  hand(r * 0.75, 0.014, 'clockMin')
}

// Text sign helper for k.picture.
export function sign(lines, { bg = '#ffffff', fg = '#d42a2a', border = null, font = 'Montserrat', weight = 900 } = {}) {
  return (c, w, h) => {
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    if (border) {
      c.strokeStyle = border
      c.lineWidth = Math.max(3, h * 0.05)
      c.strokeRect(c.lineWidth, c.lineWidth, w - c.lineWidth * 2, h - c.lineWidth * 2)
    }
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const size = Math.min((h * 0.78) / lines.length, 400)
    lines.forEach((t, i) => {
      c.fillStyle = Array.isArray(fg) ? fg[i % fg.length] : fg
      let s = size * 0.86
      c.font = `${weight} ${s}px ${font}, sans-serif`
      const m = c.measureText(t).width
      if (m > w * 0.86) c.font = `${weight} ${(s = (s * w * 0.86) / m)}px ${font}, sans-serif`
      c.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size)
    })
  }
}
