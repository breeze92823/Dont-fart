// Procedural texture painters. Everything is drawn into canvases once at load,
// so the game ships no image files. Each painter returns tileable canvases:
// a colour map plus whatever data maps it needs (height -> bump or a derived
// tangent-space normal map, roughness). Same seed = same look every load.
import { makeRng } from '../shared/rng.js'

function canvas(size) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  return c
}

// --- Tileable noise -------------------------------------------------------------
// Value noise on a periodic lattice: the last cell wraps to the first, so the
// result tiles seamlessly. fbm stacks octaves at doubling frequency.
function periodicNoise(size, cells, rand) {
  const lattice = new Float32Array(cells * cells)
  for (let i = 0; i < lattice.length; i++) lattice[i] = rand()
  const out = new Float32Array(size * size)
  const s = (t) => t * t * (3 - 2 * t)
  for (let y = 0; y < size; y++) {
    const fy = (y / size) * cells
    const y0 = Math.floor(fy)
    const ty = s(fy - y0)
    const y1 = (y0 + 1) % cells
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * cells
      const x0 = Math.floor(fx)
      const tx = s(fx - x0)
      const x1 = (x0 + 1) % cells
      const a = lattice[y0 * cells + x0]
      const b = lattice[y0 * cells + x1]
      const c = lattice[y1 * cells + x0]
      const d = lattice[y1 * cells + x1]
      out[y * size + x] = a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty
    }
  }
  return out
}

export function fbm(size, baseCells, octaves, seed) {
  const rand = makeRng(seed)
  const out = new Float32Array(size * size)
  let amp = 0.5
  let total = 0
  for (let o = 0; o < octaves; o++) {
    const layer = periodicNoise(size, baseCells << o, rand)
    for (let i = 0; i < out.length; i++) out[i] += layer[i] * amp
    total += amp
    amp *= 0.5
  }
  for (let i = 0; i < out.length; i++) out[i] /= total
  return out
}

// Colour canvas: base hex modulated per pixel by a 0..1 field.
function tintCanvas(field, size, dark, light) {
  const c = canvas(size)
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(size, size)
  const a = hexRgb(dark)
  const b = hexRgb(light)
  for (let i = 0; i < field.length; i++) {
    const t = field[i]
    img.data[i * 4] = a[0] + (b[0] - a[0]) * t
    img.data[i * 4 + 1] = a[1] + (b[1] - a[1]) * t
    img.data[i * 4 + 2] = a[2] + (b[2] - a[2]) * t
    img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  return c
}

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

// --- Painters: neutral (near white) detail, tinted by vertex colours ------------------------------
export function paintGrain(size = 256) {
  const n = fbm(size, 4, 4, 11)
  const rand = makeRng(5)
  const field = new Float32Array(size * size)
  const knots = Array.from({ length: 3 }, () => [rand() * size, rand() * size, 10 + rand() * 14])
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = y * size + x
      let warp = n[i] * 9
      for (const [kx, ky, kr] of knots) {
        const dx = Math.min(Math.abs(x - kx), size - Math.abs(x - kx)) / 4
        const dy = Math.min(Math.abs(y - ky), size - Math.abs(y - ky))
        warp += 2.4 * Math.exp(-(dx * dx + dy * dy) / (kr * kr))
      }
      const line = Math.sin((y / size) * Math.PI * 2 * 9 + warp * 1.6) * 0.5 + 0.5
      field[i] = 0.42 + 0.4 * line + 0.35 * (n[i] - 0.5)
    }
  return tintCanvas(field, size, '#b48f78', '#fffaf2')
}

export function paintFabric(size = 128) {
  const n = fbm(size, 8, 3, 21)
  const f = new Float32Array(size * size)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) f[y * size + x] = 0.55 + 0.22 * ((x >> 1) % 2 === (y >> 1) % 2 ? 1 : 0) + 0.3 * (n[y * size + x] - 0.5)
  return tintCanvas(f, size, '#a8a8a8', '#ffffff')
}

export function paintPlaster(size = 256) {
  const f = fbm(size, 3, 5, 31)
  for (let i = 0; i < f.length; i++) f[i] = 0.35 + f[i] * 0.75
  return tintCanvas(f, size, '#dcd8d2', '#ffffff')
}

function mix(a, b, t) {
  const x = hexRgb(a)
  const y = hexRgb(b)
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`
}

function speckle(ctx, size, amount, seed) {
  const img = ctx.getImageData(0, 0, size, size)
  const rand = makeRng(seed)
  for (let i = 0; i < img.data.length; i += 4) {
    const k = 1 + (rand() - 0.5) * amount
    img.data[i] *= k
    img.data[i + 1] *= k
    img.data[i + 2] *= k
  }
  ctx.putImageData(img, 0, 0)
}

// Floors. type: carpet | tiles | planks | marble | checker | grass | metal | concrete.
export function paintFloor(type, a, b, size = 512) {
  const c = canvas(size)
  const ctx = c.getContext('2d')
  const rand = makeRng(77)
  ctx.fillStyle = a
  ctx.fillRect(0, 0, size, size)
  const blotch = (n, alpha) => {
    for (let i = 0; i < n; i++) {
      const x = rand() * size
      const y = rand() * size
      const r = 20 + rand() * 90
      for (const ox of [-size, 0, size])
        for (const oy of [-size, 0, size]) {
          if (x + ox + r < 0 || x + ox - r > size || y + oy + r < 0 || y + oy - r > size) continue
          const g = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r)
          g.addColorStop(0, b)
          g.addColorStop(1, 'transparent')
          ctx.globalAlpha = alpha
          ctx.fillStyle = g
          ctx.fillRect(0, 0, size, size)
        }
    }
    ctx.globalAlpha = 1
  }
  if (type === 'carpet') {
    blotch(26, 0.22)
    speckle(ctx, size, 0.3, 4)
  } else if (type === 'concrete') {
    blotch(30, 0.25)
    speckle(ctx, size, 0.1, 6)
  } else if (type === 'grass') {
    blotch(20, 0.3)
    for (let i = 0; i < 9000; i++) {
      ctx.strokeStyle = mix(a, i % 3 ? b : '#ffffff', 0.15 + rand() * 0.4)
      ctx.lineWidth = 1.2
      const x = rand() * size
      const y = rand() * size
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + (rand() - 0.5) * 5, y - 4 - rand() * 6)
      ctx.stroke()
    }
  } else if (type === 'planks') {
    const rows = 8
    const h = size / rows
    for (let r = 0; r < rows; r++) {
      let x = -rand() * size * 0.5
      while (x < size) {
        const w = size * (0.4 + rand() * 0.35)
        ctx.fillStyle = mix(a, b, rand() * 0.75)
        ctx.fillRect(x, r * h, w, h)
        ctx.globalAlpha = 0.13
        ctx.strokeStyle = '#000000'
        ctx.lineWidth = 1
        for (let k = 0; k < 7; k++) {
          const y = r * h + rand() * h
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.bezierCurveTo(x + w * 0.3, y + rand() * 5, x + w * 0.6, y - rand() * 5, x + w, y)
          ctx.stroke()
        }
        ctx.globalAlpha = 1
        ctx.fillStyle = 'rgba(0,0,0,.42)'
        ctx.fillRect(x, r * h, 2.5, h)
        x += w
      }
      ctx.fillStyle = 'rgba(0,0,0,.42)'
      ctx.fillRect(0, r * h, size, 2.5)
      ctx.fillStyle = 'rgba(255,255,255,.12)'
      ctx.fillRect(0, r * h + 2.5, size, 2)
    }
  } else {
    const n = type === 'marble' ? 2 : 4
    const s = size / n
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const alt = (x + y) % 2
        ctx.fillStyle = type === 'checker' ? (alt ? a : b) : mix(a, b, type === 'marble' ? alt * 0.35 : rand() * 0.45)
        ctx.fillRect(x * s, y * s, s, s)
        if (type === 'marble') {
          ctx.save()
          ctx.beginPath()
          ctx.rect(x * s, y * s, s, s)
          ctx.clip()
          for (let k = 0; k < 6; k++) {
            ctx.strokeStyle = mix(b, '#ffffff', rand() * 0.4)
            ctx.globalAlpha = 0.25 + rand() * 0.3
            ctx.lineWidth = 0.8 + rand() * 2.4
            ctx.beginPath()
            let px = x * s + rand() * s
            let py = y * s + rand() * s
            ctx.moveTo(px, py)
            for (let j = 0; j < 6; j++) ctx.lineTo((px += (rand() - 0.4) * 60), (py += (rand() - 0.4) * 60))
            ctx.stroke()
          }
          ctx.restore()
        }
        if (type === 'metal') {
          ctx.fillStyle = 'rgba(255,255,255,.2)'
          for (const [dx, dy] of [[0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9]]) {
            ctx.beginPath()
            ctx.arc((x + dx) * s, (y + dy) * s, 4, 0, 7)
            ctx.fill()
          }
        }
        ctx.strokeStyle = type === 'marble' || type === 'checker' ? 'rgba(0,0,0,.16)' : 'rgba(0,0,0,.3)'
        ctx.lineWidth = type === 'marble' ? 2 : 4
        ctx.strokeRect(x * s, y * s, s, s)
      }
    speckle(ctx, size, 0.05, 8)
  }
  return c
}

export function paintSoftDot(size = 64) {
  const c = canvas(size)
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,.55)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return c
}

// A cartoon puff: a few overlapping soft lobes with a lighter crown, drawn once and tinted.
export function paintPuff(size = 128) {
  const c = canvas(size)
  const ctx = c.getContext('2d')
  for (const [x, y, r, a] of [[0.5, 0.54, 0.4, 0.85], [0.3, 0.58, 0.25, 0.7], [0.7, 0.58, 0.26, 0.7], [0.42, 0.34, 0.24, 0.7], [0.62, 0.36, 0.22, 0.7]]) {
    const g = ctx.createRadialGradient(x * size, y * size, 0, x * size, y * size, r * size)
    g.addColorStop(0, `rgba(255,255,255,${a})`)
    g.addColorStop(0.55, `rgba(240,240,240,${a * 0.75})`)
    g.addColorStop(1, 'rgba(230,230,230,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
  }
  return c
}
