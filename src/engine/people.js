// The cast: Bloxity-style block people (cube head, square hands, straight block legs). Each person
// is ONE skinned mesh with vertex colours and a small face atlas = one draw call. Poses are small
// tables of joint angles; everybody breathes, blinks, looks around and reacts.
import { Bone, BufferAttribute, CanvasTexture, Color, Euler, Group, Matrix4, MeshLambertMaterial, Quaternion, Skeleton, SkinnedMesh, SRGBColorSpace, Vector3 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { BoxGeometry, CylinderGeometry, SphereGeometry } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))

// --- Faces ---------------------------------------------------------------------------------------
const CELL = 128
const COLS = 5
const FACES = ['neutral', 'blink', 'happy', 'laugh', 'angry', 'shock', 'sniff', 'sus', 'sleep', 'sing', 'sad', 'faint', 'smirk', 'talk', 'kiss', 'cry', 'focus', 'blank', 'grit', 'dizzy']
const faceIndex = Object.fromEntries(FACES.map((f, i) => [f, i]))
function paintFaces() {
  const rows = Math.ceil(FACES.length / COLS)
  const c = document.createElement('canvas')
  c.width = CELL * COLS
  c.height = CELL * rows
  const g = c.getContext('2d')
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, c.width, c.height)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const INK = '#1c1420'
  FACES.forEach((f, i) => {
    g.save()
    g.translate((i % COLS) * CELL + CELL / 2, Math.floor(i / COLS) * CELL + CELL / 2)
    g.beginPath()
    g.rect(-CELL / 2, -CELL / 2, CELL, CELL)
    g.clip()
    g.strokeStyle = g.fillStyle = INK
    const eye = (x, h = 20, w = 11, y = -8) => {
      g.fillStyle = INK
      g.beginPath()
      g.ellipse(x, y, w / 2, h / 2, 0, 0, 7)
      g.fill()
      if (h > 9) {
        g.fillStyle = '#ffffff'
        g.beginPath()
        g.arc(x + 1.5, y - h * 0.22, 2.6, 0, 7)
        g.fill()
        g.fillStyle = INK
      }
    }
    const arc = (x, y, r, a, b, w = 5) => {
      g.lineWidth = w
      g.beginPath()
      g.arc(x, y, r, a, b)
      g.stroke()
    }
    const line = (x1, y1, x2, y2, w = 5) => {
      g.lineWidth = w
      g.beginPath()
      g.moveTo(x1, y1)
      g.lineTo(x2, y2)
      g.stroke()
    }
    const mouth = (x, y, w, h, fill = '#7a1f2c', tongue = true) => {
      g.fillStyle = fill
      g.beginPath()
      g.ellipse(x, y, w, h, 0, 0, 7)
      g.fill()
      g.lineWidth = 4
      g.stroke()
      if (tongue && h > 7) {
        g.fillStyle = '#ff8f9a'
        g.beginPath()
        g.ellipse(x, y + h * 0.5, w * 0.55, h * 0.36, 0, 0, 7)
        g.fill()
      }
      g.fillStyle = INK
    }
    const blush = () => {
      g.fillStyle = 'rgba(255,120,120,.32)'
      for (const x of [-38, 38]) {
        g.beginPath()
        g.ellipse(x, 12, 10, 6.5, 0, 0, 7)
        g.fill()
      }
      g.fillStyle = INK
    }
    const E = 23
    const PI = Math.PI
    const brows = (d, y = -27) => {
      line(-E - 9, y - d, -E + 9, y + d, 5.5)
      line(E - 9, y + d, E + 9, y - d, 5.5)
    }
    if (f === 'neutral') (eye(-E), eye(E), brows(0, -26), line(-9, 26, 9, 26), blush())
    else if (f === 'blink') (line(-E - 7, -8, -E + 7, -8), line(E - 7, -8, E + 7, -8), brows(0, -25), line(-9, 26, 9, 26), blush())
    else if (f === 'happy') (eye(-E), eye(E), brows(0, -29), arc(0, 16, 15, 0.35, PI - 0.35), blush())
    else if (f === 'laugh') (arc(-E, -4, 9, PI, 0), arc(E, -4, 9, PI, 0), mouth(0, 25, 17, 14), blush())
    else if (f === 'angry') (eye(-E, 16), eye(E, 16), brows(6, -23), arc(0, 37, 13, PI + 0.4, -0.4, 6))
    else if (f === 'shock') (eye(-E, 27, 15), eye(E, 27, 15), brows(-3, -35), mouth(0, 29, 10, 14))
    else if (f === 'sniff') (line(-E - 8, -10, -E + 6, -5), line(E - 6, -5, E + 8, -10), brows(3, -24), arc(-7, 25, 6, PI, 0, 4), arc(7, 25, 6, 0, PI, 4), line(-5, 6, -5, 9, 5), line(5, 6, 5, 9, 5))
    else if (f === 'sus') (eye(-E + 5, 11, 12), eye(E + 5, 11, 12), line(-E - 10, -17, -E + 10, -15, 5.5), line(E - 10, -24, E + 10, -30, 5.5), line(-3, 28, 13, 24))
    else if (f === 'sleep') (arc(-E, -11, 8, 0.3, PI - 0.3), arc(E, -11, 8, 0.3, PI - 0.3), mouth(0, 27, 6, 5, '#7a1f2c', false), blush())
    else if (f === 'sing') (arc(-E, -4, 9, PI, 0), arc(E, -4, 9, PI, 0), brows(-3, -29), mouth(0, 27, 12, 17), blush())
    else if (f === 'sad') (eye(-E, 17), eye(E, 17), brows(-5, -26), arc(0, 38, 13, PI + 0.4, -0.4))
    else if (f === 'faint' || f === 'dizzy') {
      for (const x of [-E, E]) (line(x - 7, -15, x + 7, -1), line(x + 7, -15, x - 7, -1))
      if (f === 'faint') mouth(4, 28, 9, 7)
      else line(-12, 27, 12, 24)
    } else if (f === 'smirk') (eye(-E, 15), eye(E, 15), line(-E - 9, -24, -E + 9, -24, 5.5), line(E - 9, -28, E + 9, -34, 5.5), arc(6, 17, 12, 0.1, PI - 0.9), blush())
    else if (f === 'talk') (eye(-E), eye(E), brows(0, -28), mouth(0, 27, 11, 8), blush())
    else if (f === 'kiss') (arc(-E, -4, 9, PI, 0), arc(E, -4, 9, PI, 0), mouth(0, 27, 5, 6, '#d84a5f', false), blush())
    else if (f === 'cry') {
      ;(arc(-E, -4, 9, PI, 0), arc(E, -4, 9, PI, 0), brows(-6, -26), mouth(0, 30, 15, 10))
      g.fillStyle = '#6cc4ff'
      for (const x of [-E, E]) g.fillRect(x - 4, 2, 8, 34)
    } else if (f === 'focus') (eye(-E, 13), eye(E, 13), brows(2, -22), line(-7, 27, 7, 27))
    else if (f === 'grit') {
      ;(eye(-E, 15), eye(E, 15), brows(5, -24))
      g.fillStyle = '#ffffff'
      g.fillRect(-16, 18, 32, 14)
      g.lineWidth = 4
      g.strokeRect(-16, 18, 32, 14)
      for (const x of [-8, 0, 8]) line(x, 18, x, 32, 2.5)
    }
    g.restore()
  })
  return { canvas: c, rows }
}

let shared = null
function peopleMaterial() {
  if (shared) return shared
  const { canvas, rows } = paintFaces()
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  map.userData.shared = true
  const mat = new MeshLambertMaterial({ vertexColors: true, map })
  mat.userData.shared = true
  return (shared = { mat, rows })
}
const WHITE_UV = [0.5 / COLS, 0.985] // a white texel (top edge of the first cell)

// --- Skeleton -----------------------------------------------------------------------------------------
// [name, parent, x, y, z] in metres, standing, feet at 0, facing +Z.
const LEG = 0.36
const HIP = LEG * 2 + 0.02
const BONES = [
  ['root', null, 0, 0, 0],
  ['hips', 'root', 0, HIP, 0],
  ['chest', 'hips', 0, 0.12, 0],
  ['head', 'chest', 0, 0.42, 0],
  ['armL', 'chest', 0.31, 0.36, 0],
  ['foreL', 'armL', 0, -0.24, 0],
  ['armR', 'chest', -0.31, 0.36, 0],
  ['foreR', 'armR', 0, -0.24, 0],
  ['thighL', 'hips', 0.115, -0.01, 0],
  ['shinL', 'thighL', 0, -LEG, 0],
  ['thighR', 'hips', -0.115, -0.01, 0],
  ['shinR', 'thighR', 0, -LEG, 0],
]
const BI = Object.fromEntries(BONES.map((b, i) => [b[0], i]))
const REST = {} // bone -> model-space position
for (const [n, p, x, y, z] of BONES) REST[n] = p ? [REST[p][0] + x, REST[p][1] + y, REST[p][2] + z] : [x, y, z]
export const SEAT_DROP = HIP - 0.5 // how far a seated person's root sinks for a 0.45 m seat

const geoCache = new Map()
const col = new Color()
const mtx = new Matrix4()
class Body {
  constructor() {
    this.list = []
    this.face = null
  }
  // Piece in the bone's local space (o.x/y/z = its centre).
  put(kind, dims, bone, color, o = {}) {
    const key = `${kind}|${dims}`
    let g = geoCache.get(key)
    if (!g) {
      if (kind === 'box') g = new RoundedBoxGeometry(dims[0], dims[1], dims[2], 1, dims[3] ?? 0.012)
      else if (kind === 'flat') g = new BoxGeometry(...dims)
      else if (kind === 'cyl') g = new CylinderGeometry(dims[0], dims[1], dims[2], dims[3] ?? 12)
      else g = new SphereGeometry(dims[0], dims[1] ?? 10, dims[2] ?? 7, 0, Math.PI * 2, 0, Math.PI * (dims[3] ?? 1))
      if (g.index) g = g.toNonIndexed()
      geoCache.set(key, g)
    }
    g = g.clone()
    const [bx, by, bz] = REST[bone]
    mtx.compose(new Vector3((o.x || 0) + bx, (o.y || 0) + by, (o.z || 0) + bz), new Quaternion().setFromEuler(new Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new Vector3(o.sx || 1, o.sy || 1, o.sz || 1))
    g.applyMatrix4(mtx)
    const n = g.attributes.position.count
    const c = new Float32Array(n * 3)
    const uv = new Float32Array(n * 2)
    const si = new Uint8Array(n * 4)
    const sw = new Float32Array(n * 4)
    g.computeBoundingBox()
    const { min, max } = g.boundingBox
    col.set(color)
    for (let i = 0; i < n; i++) {
      const k = o.flat ? 1 : 0.84 + 0.16 * ((g.attributes.position.getY(i) - min.y) / Math.max(0.001, max.y - min.y))
      c[i * 3] = col.r * k
      c[i * 3 + 1] = col.g * k
      c[i * 3 + 2] = col.b * k
      uv[i * 2] = WHITE_UV[0]
      uv[i * 2 + 1] = WHITE_UV[1]
      si[i * 4] = BI[bone]
      sw[i * 4] = 1
    }
    g.setAttribute('color', new BufferAttribute(c, 3))
    g.setAttribute('uv', new BufferAttribute(uv, 2))
    g.setAttribute('skinIndex', new BufferAttribute(si, 4))
    g.setAttribute('skinWeight', new BufferAttribute(sw, 4))
    this.list.push(g)
    return this
  }
  box(w, h, d, bone, color, o) {
    return this.put('box', [w, h, d, Math.min(o?.r ?? 0.014, Math.min(w, h, d) * 0.45)], bone, color, o)
  }
  cyl(a, b, h, bone, color, o) {
    return this.put('cyl', [a, b, h, o?.seg ?? 12], bone, color, o)
  }
  ball(r, bone, color, o) {
    return this.put('ball', [r, o?.seg ?? 10, 7, o?.cut ?? 1], bone, color, o)
  }
}

const H = 0.4 // head cube
export const HEAD_TOP = 0.02 + H
// Hair and hats sit on the head bone; the head spans y 0.02..0.42, +-0.2 in x and z.
const HAIR = {
  none: () => {},
  short: (b, c) => {
    b.box(H + 0.05, 0.12, H + 0.05, 'head', c, { y: H - 0.02 })
    b.box(H + 0.05, 0.2, 0.12, 'head', c, { y: H - 0.12, z: -0.17 })
    b.box(0.2, 0.06, 0.06, 'head', c, { x: 0.06, y: H - 0.07, z: 0.2 })
  },
  side: (b, c) => {
    b.box(H + 0.06, 0.13, H + 0.06, 'head', c, { y: H - 0.01 })
    b.box(0.26, 0.1, 0.07, 'head', c, { x: -0.07, y: H - 0.08, z: 0.2, rz: 0.12 })
    b.box(H + 0.05, 0.24, 0.12, 'head', c, { y: H - 0.14, z: -0.17 })
    for (const x of [-0.21, 0.21]) b.box(0.04, 0.15, 0.2, 'head', c, { x, y: H - 0.12, z: -0.04 })
  },
  spiky: (b, c) => {
    b.box(H + 0.04, 0.1, H + 0.04, 'head', c, { y: H - 0.02 })
    for (let i = 0; i < 9; i++) b.box(0.11, 0.13, 0.11, 'head', c, { x: ((i % 3) - 1) * 0.13, y: H + 0.05, z: (Math.floor(i / 3) - 1) * 0.13, rx: ((i * 7) % 5) * 0.12 - 0.24, rz: ((i * 3) % 5) * 0.14 - 0.28 })
    b.box(H + 0.04, 0.16, 0.1, 'head', c, { y: H - 0.1, z: -0.17 })
  },
  bob: (b, c) => {
    b.box(H + 0.08, 0.12, H + 0.08, 'head', c, { y: H - 0.01, r: 0.03 })
    b.box(H + 0.08, 0.38, 0.13, 'head', c, { y: 0.21, z: -0.18, r: 0.03 })
    for (const x of [-0.21, 0.21]) b.box(0.07, 0.36, 0.3, 'head', c, { x, y: 0.2, z: -0.06, r: 0.02 })
    b.box(H + 0.05, 0.08, 0.06, 'head', c, { y: H - 0.07, z: 0.2 })
  },
  long: (b, c) => {
    b.box(H + 0.08, 0.12, H + 0.08, 'head', c, { y: H - 0.01, r: 0.03 })
    b.box(H + 0.1, 0.66, 0.14, 'head', c, { y: 0.09, z: -0.19, r: 0.03 })
    for (const x of [-0.22, 0.22]) b.box(0.07, 0.56, 0.26, 'head', c, { x, y: 0.12, z: -0.08, r: 0.02 })
    b.box(0.24, 0.08, 0.06, 'head', c, { x: 0.08, y: H - 0.07, z: 0.2, rz: -0.12 })
  },
  bun: (b, c) => {
    b.box(H + 0.06, 0.12, H + 0.06, 'head', c, { y: H - 0.02, r: 0.03 })
    b.box(H + 0.06, 0.28, 0.12, 'head', c, { y: H - 0.15, z: -0.17, r: 0.03 })
    b.box(0.18, 0.16, 0.18, 'head', c, { y: H + 0.1, z: -0.06, r: 0.05 })
  },
  tails: (b, c) => {
    b.box(H + 0.06, 0.12, H + 0.06, 'head', c, { y: H - 0.02, r: 0.03 })
    b.box(H + 0.06, 0.26, 0.12, 'head', c, { y: H - 0.14, z: -0.17, r: 0.03 })
    for (const x of [-0.29, 0.29]) (b.box(0.05, 0.06, 0.06, 'head', '#ff6a9a', { x: x * 0.86, y: 0.26 }), b.box(0.13, 0.32, 0.13, 'head', c, { x, y: 0.12, r: 0.04 }))
    b.box(H, 0.07, 0.05, 'head', c, { y: H - 0.06, z: 0.2 })
  },
  afro: (b, c) => {
    b.box(0.62, 0.42, 0.56, 'head', c, { y: H + 0.04, z: -0.06, r: 0.12 })
  },
  mohawk: (b, c) => {
    for (let i = 0; i < 5; i++) b.box(0.09, 0.2, 0.1, 'head', c, { y: H + 0.08 - Math.abs(i - 1.5) * 0.02, z: 0.14 - i * 0.085, rx: -0.2 + i * 0.1 })
  },
  balding: (b, c) => {
    for (const x of [-0.21, 0.21]) b.box(0.05, 0.13, 0.28, 'head', c, { x, y: 0.22, z: -0.06 })
    b.box(H + 0.05, 0.14, 0.06, 'head', c, { y: 0.22, z: -0.2 })
  },
  bald: () => {},
}
const HATS = {
  cap: (b, c) => {
    b.box(H + 0.07, 0.14, H + 0.07, 'head', c, { y: H + 0.02, r: 0.04 })
    b.box(0.34, 0.035, 0.2, 'head', c, { y: H - 0.03, z: 0.29 })
  },
  beanie: (b, c) => {
    b.box(H + 0.08, 0.17, H + 0.08, 'head', c, { y: H + 0.02, r: 0.06 })
    b.box(H + 0.1, 0.07, H + 0.1, 'head', '#ffffff', { y: H - 0.06, r: 0.025 })
    b.ball(0.06, 'head', '#ffffff', { y: H + 0.14 })
  },
  top: (b, c) => {
    b.cyl(0.19, 0.18, 0.3, 'head', c, { y: H + 0.16, seg: 18 })
    b.cyl(0.3, 0.3, 0.03, 'head', c, { y: H + 0.01, seg: 18 })
    b.cyl(0.192, 0.186, 0.05, 'head', '#c4202b', { y: H + 0.06, seg: 18 })
  },
  crown: (b, c = '#ffd23c') => {
    b.box(0.34, 0.08, 0.34, 'head', c, { y: H + 0.05 })
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      const m = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)))
      b.box(0.06, 0.11, 0.06, 'head', c, { x: (Math.cos(a) / m) * 0.14, y: H + 0.12, z: (Math.sin(a) / m) * 0.14 })
      b.ball(0.022, 'head', i % 2 ? '#e0364a' : '#4aa0ff', { x: (Math.cos(a) / m) * 0.14, y: H + 0.19, z: (Math.sin(a) / m) * 0.14, seg: 6 })
    }
  },
  police: (b, c) => {
    b.box(H + 0.1, 0.1, H + 0.1, 'head', c, { y: H + 0.07, r: 0.03 })
    b.box(H + 0.05, 0.09, H + 0.05, 'head', '#14161f', { y: H - 0.01 })
    b.box(0.34, 0.03, 0.14, 'head', '#14161f', { y: H - 0.04, z: 0.26 })
    b.box(0.07, 0.07, 0.02, 'head', '#ffd23c', { y: H + 0.05, z: 0.255 })
  },
  captain: (b) => {
    b.box(H + 0.12, 0.1, H + 0.12, 'head', '#ffffff', { y: H + 0.07, r: 0.03 })
    b.box(H + 0.05, 0.09, H + 0.05, 'head', '#1d2b4a', { y: H - 0.01 })
    b.box(0.34, 0.03, 0.14, 'head', '#14161f', { y: H - 0.04, z: 0.26 })
    b.box(0.1, 0.06, 0.02, 'head', '#ffd23c', { y: H, z: 0.235 })
  },
  wig: (b) => {
    b.box(H + 0.1, 0.14, H + 0.08, 'head', '#f3f0e6', { y: H - 0.01, r: 0.04 })
    b.box(H + 0.1, 0.4, 0.14, 'head', '#f3f0e6', { y: 0.2, z: -0.18, r: 0.04 })
    for (const x of [-0.25, 0.25]) for (let i = 0; i < 4; i++) b.cyl(0.055, 0.055, 0.2, 'head', '#ece8da', { x, y: 0.3 - i * 0.1, z: 0, rx: Math.PI / 2, seg: 8 })
  },
  bearskin: (b) => {
    b.box(H + 0.1, 0.46, H + 0.1, 'head', '#16161c', { y: H + 0.18, r: 0.09 })
    b.box(H + 0.02, 0.03, 0.02, 'head', '#d9b45a', { y: 0.05, z: 0.21 })
  },
  chef: (b) => {
    b.cyl(0.19, 0.19, 0.12, 'head', '#ffffff', { y: H + 0.05 })
    b.box(0.46, 0.18, 0.46, 'head', '#ffffff', { y: H + 0.17, r: 0.08 })
  },
  helmet: (b, c = '#ffffff') => {
    b.box(H + 0.14, 0.2, H + 0.14, 'head', c, { y: H - 0.02, r: 0.06 })
    b.box(H + 0.14, 0.32, 0.14, 'head', c, { y: 0.2, z: -0.2, r: 0.05 })
    for (const x of [-0.25, 0.25]) b.box(0.07, 0.3, 0.3, 'head', c, { x, y: 0.2, z: -0.05, r: 0.03 })
  },
  headset: (b, c = '#20222a') => {
    b.box(0.05, 0.05, 0.46, 'head', c, { y: H + 0.06, z: 0, ry: Math.PI / 2 })
    for (const x of [-0.23, 0.23]) b.box(0.06, 0.15, 0.13, 'head', c, { x, y: 0.22 })
    b.box(0.025, 0.025, 0.2, 'head', c, { x: 0.22, y: 0.13, z: 0.13, ry: -0.3 })
  },
  bow: (b, c = '#ff5a8a') => {
    b.box(0.05, 0.06, 0.05, 'head', c, { x: 0.12, y: H + 0.05 })
    for (const s of [-1, 1]) b.box(0.1, 0.1, 0.05, 'head', c, { x: 0.12 + s * 0.08, y: H + 0.05, rz: s * 0.3 })
  },
  veil: (b) => {
    b.box(H + 0.12, 0.05, 0.2, 'head', '#ffffff', { y: H + 0.02 })
    b.box(H + 0.14, 0.7, 0.05, 'head', '#f7f4ff', { y: 0.12, z: -0.27, r: 0.02 })
    for (let i = 0; i < 5; i++) b.ball(0.04, 'head', i % 2 ? '#ffd1e0' : '#ffffff', { x: (i - 2) * 0.09, y: H + 0.05, z: 0.1, seg: 6 })
  },
  hood: (b, c) => {
    b.box(H + 0.12, 0.12, H + 0.12, 'head', c, { y: H + 0.01, r: 0.05 })
    b.box(H + 0.12, 0.44, 0.12, 'head', c, { y: 0.2, z: -0.2, r: 0.04 })
    for (const x of [-0.24, 0.24]) b.box(0.07, 0.42, 0.38, 'head', c, { x, y: 0.2, z: -0.02, r: 0.03 })
  },
  mask: (b, c = '#20222a') => {
    b.box(H + 0.02, 0.11, 0.02, 'head', c, { y: 0.26, z: 0.193 })
  },
  sun: (b, c = '#f2e2b0') => {
    b.cyl(0.2, 0.22, 0.13, 'head', c, { y: H + 0.04, seg: 14 })
    b.cyl(0.4, 0.4, 0.025, 'head', c, { y: H - 0.01, seg: 20 })
    b.cyl(0.222, 0.224, 0.04, 'head', '#e0364a', { y: H + 0.01, seg: 14 })
  },
}

export function buildPersonGeometry(o) {
  const b = new Body()
  const skin = o.skin ?? '#f0c49a'
  const shirt = o.shirt ?? '#3f7fd8'
  const pants = o.pants ?? '#3a4256'
  const shoes = o.shoes ?? '#22242c'
  const sleeve = o.sleeve ?? shirt
  // Torso.
  b.box(0.4, 0.16, 0.24, 'hips', pants, { y: 0.05 })
  b.box(0.44, 0.44, 0.26, 'chest', shirt, { y: 0.18, r: 0.02 })
  b.box(0.18, 0.05, 0.18, 'chest', skin, { y: 0.41 })
  if (o.dress) {
    b.box(0.5, 0.2, 0.34, 'hips', shirt, { y: -0.03, r: 0.03 })
    for (const s of ['L', 'R']) b.box(0.24, 0.32, 0.3, `thigh${s}`, shirt, { y: -0.12, r: 0.03 })
    if (o.gown) for (const s of ['L', 'R']) b.box(0.27, 0.36, 0.34, `shin${s}`, shirt, { y: -0.13, r: 0.03 })
  }
  if (o.robe) for (const s of ['L', 'R']) (b.box(0.235, 0.37, 0.28, `thigh${s}`, shirt, { y: -0.17, r: 0.02 }), b.box(0.24, 0.3, 0.29, `shin${s}`, shirt, { y: -0.12, r: 0.02 }))
  if (o.jacket) {
    for (const x of [-0.15, 0.15]) b.box(0.16, 0.45, 0.28, 'chest', o.jacket, { x, y: 0.18, r: 0.02 })
    b.box(0.46, 0.45, 0.14, 'chest', o.jacket, { y: 0.18, z: -0.07, r: 0.02 })
    for (const s of [-1, 1]) b.box(0.05, 0.22, 0.02, 'chest', o.lapel ?? o.jacket, { x: s * 0.075, y: 0.28, z: 0.145, rz: s * 0.28 })
  }
  if (o.vest) b.box(0.45, 0.38, 0.27, 'chest', o.vest, { y: 0.14, r: 0.02 })
  if (o.tie) (b.box(0.07, 0.05, 0.02, 'chest', o.tie, { y: 0.36, z: 0.15 }), b.box(0.055, 0.24, 0.016, 'chest', o.tie, { y: 0.22, z: 0.15 }))
  if (o.bowtie) (b.box(0.03, 0.035, 0.03, 'chest', o.bowtie, { y: 0.37, z: 0.145 }), b.box(0.05, 0.055, 0.02, 'chest', o.bowtie, { x: 0.035, y: 0.37, z: 0.145 }), b.box(0.05, 0.055, 0.02, 'chest', o.bowtie, { x: -0.035, y: 0.37, z: 0.145 }))
  if (o.apron) b.box(0.34, 0.5, 0.02, 'chest', o.apron, { y: 0.1, z: 0.142 })
  if (o.stripe) for (let i = 0; i < 3; i++) b.box(0.446, 0.05, 0.266, 'chest', o.stripe, { y: 0.06 + i * 0.13, r: 0.01 })
  if (o.badge) b.box(0.06, 0.06, 0.02, 'chest', o.badge, { x: 0.12, y: 0.28, z: 0.145 })
  if (o.belt) b.box(0.45, 0.06, 0.28, 'chest', o.belt, { y: -0.02 })
  if (o.sash) b.box(0.1, 0.58, 0.28, 'chest', o.sash, { y: 0.17, rz: 0.75, sy: 0.92 })
  if (o.collar) b.box(0.34, 0.05, 0.27, 'chest', o.collar, { y: 0.39 })
  if (o.pack) b.box(0.4, 0.5, 0.2, 'chest', o.pack, { y: 0.18, z: -0.23, r: 0.05 })
  if (o.wings) for (const s of [-1, 1]) b.box(0.26, 0.4, 0.03, 'chest', o.wings, { x: s * 0.2, y: 0.26, z: -0.17, rz: s * 0.4 })
  // Arms: upper arm, forearm, square hand of the same width.
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    b.box(0.15, 0.27, 0.17, `arm${s}`, sleeve, { x: sx * 0.005, y: -0.1 })
    b.box(0.142, 0.17, 0.162, `fore${s}`, o.short ? skin : sleeve, { y: -0.05 })
    b.box(0.142, 0.12, 0.162, `fore${s}`, o.gloves ?? skin, { y: -0.18 })
    if (!o.short) b.box(0.152, 0.03, 0.172, `fore${s}`, o.cuff ?? sleeve, { y: -0.12 })
    b.box(0.19, LEG, 0.21, `thigh${s}`, o.shorts ? skin : pants, { y: -LEG / 2 })
    if (o.shorts) b.box(0.2, 0.22, 0.22, `thigh${s}`, pants, { y: -0.1 })
    b.box(0.186, LEG - 0.08, 0.206, `shin${s}`, o.shorts || o.dress ? skin : pants, { y: -(LEG - 0.08) / 2 })
    b.box(0.196, 0.1, 0.27, `shin${s}`, shoes, { y: -LEG + 0.03, z: 0.03 })
  }
  // Head.
  b.box(H, H, H, 'head', skin, { y: 0.02 + H / 2, r: 0.022, flat: true })
  if (o.hat && HATS[o.hat]) HATS[o.hat](b, o.hatColor)
  if (!['wig', 'helmet', 'hood', 'bearskin'].includes(o.hat)) {
    const style = o.hat && !['headset', 'bow', 'veil', 'crown', 'mask'].includes(o.hat) ? (['long', 'bob', 'tails', 'bun'].includes(o.hair) ? o.hair : null) : o.hair ?? 'short'
    if (style) HAIR[style](b, o.hairColor ?? '#3b2618')
  }
  if (o.glasses) {
    for (const x of [-0.075, 0.075]) for (const [w, h2, dx, dy] of [[0.11, 0.014, 0, 0.045], [0.11, 0.014, 0, -0.045], [0.014, 0.1, 0.05, 0], [0.014, 0.1, -0.05, 0]]) b.put('flat', [w, h2, 0.014], 'head', o.glasses, { x: x + dx, y: 0.245 + dy, z: 0.215 })
    b.put('flat', [0.04, 0.014, 0.014], 'head', o.glasses, { y: 0.25, z: 0.215 })
    for (const x of [-0.206, 0.206]) b.put('flat', [0.012, 0.014, 0.2], 'head', o.glasses, { x, y: 0.26, z: 0.12 })
  }
  if (o.shades) (b.box(0.15, 0.08, 0.02, 'head', '#15161d', { x: -0.085, y: 0.25, z: 0.21 }), b.box(0.15, 0.08, 0.02, 'head', '#15161d', { x: 0.085, y: 0.25, z: 0.21 }), b.box(H + 0.02, 0.02, 0.02, 'head', '#15161d', { y: 0.275, z: 0.205 }))
  if (o.moustache) for (const s of [-1, 1]) b.box(0.11, 0.045, 0.03, 'head', o.moustache, { x: s * 0.05, y: 0.165, z: 0.21, rz: s * -0.22 })
  if (o.beard) (b.box(H + 0.03, 0.15, 0.06, 'head', o.beard, { y: 0.07, z: 0.19 }), [-0.2, 0.2].forEach((x) => b.box(0.04, 0.22, 0.24, 'head', o.beard, { x, y: 0.12, z: 0.06 })), b.box(0.26, 0.12, 0.08, 'head', o.beard, { y: -0.02, z: 0.18 }))
  if (o.pearls) for (let i = 0; i < 7; i++) b.ball(0.02, 'chest', '#fffaf0', { x: (i - 3) * 0.045, y: 0.38 - (3 - Math.abs(i - 3)) * 0.014, z: 0.145, seg: 6 })
  if (o.earrings) for (const x of [-0.215, 0.215]) b.ball(0.022, 'head', o.earrings, { x, y: 0.12, seg: 6 })
  if (o.stethoscope) (b.box(0.03, 0.22, 0.02, 'chest', '#20222a', { x: 0.09, y: 0.29, z: 0.147, rz: -0.12 }), b.box(0.03, 0.26, 0.02, 'chest', '#20222a', { x: -0.09, y: 0.27, z: 0.147, rz: 0.12 }), b.cyl(0.035, 0.035, 0.02, 'chest', '#c9ced8', { x: -0.075, y: 0.13, z: 0.155, rx: Math.PI / 2 }))
  o.extra?.(b)
  // The face: a quad just in front of the head, multiplied over the skin colour.
  const body = mergeGeometries(b.list)
  const faceStart = body.attributes.position.count
  const f = new BoxGeometry(H - 0.02, H - 0.02, 0.001).toNonIndexed()
  const quad = f.clone()
  quad.deleteAttribute('uv')
  const keep = 24 // the +Z face of a non-indexed box: vertices 24..29
  const pos = new Float32Array(18)
  const nor = new Float32Array(18)
  const uv = new Float32Array(12)
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 3; j++) {
      pos[i * 3 + j] = f.attributes.position.array[(keep + i) * 3 + j] + (j === 1 ? REST.head[1] + 0.02 + H / 2 : j === 2 ? H / 2 + 0.002 : 0)
      nor[i * 3 + j] = f.attributes.normal.array[(keep + i) * 3 + j]
    }
    uv[i * 2] = f.attributes.uv.array[(keep + i) * 2]
    uv[i * 2 + 1] = f.attributes.uv.array[(keep + i) * 2 + 1]
  }
  col.set(skin)
  const fc = new Float32Array(18)
  const si = new Uint8Array(24)
  const sw = new Float32Array(24)
  for (let i = 0; i < 6; i++) {
    fc.set([col.r, col.g, col.b], i * 3)
    si[i * 4] = BI.head
    sw[i * 4] = 1
  }
  const fg = quad
  fg.setAttribute('position', new BufferAttribute(pos, 3))
  fg.setAttribute('normal', new BufferAttribute(nor, 3))
  fg.setAttribute('color', new BufferAttribute(fc, 3))
  fg.setAttribute('uv', new BufferAttribute(uv.slice(), 2))
  fg.setAttribute('skinIndex', new BufferAttribute(si, 4))
  fg.setAttribute('skinWeight', new BufferAttribute(sw, 4))
  const geo = mergeGeometries([body, fg])
  for (const g of b.list) g.dispose()
  body.dispose()
  return { geo, faceStart, faceUv: uv }
}

// --- Poses: bone -> [x, y, z] radians. +x bends a limb backward, so arms reach forward with -x. ----
const SIT = { thighL: [-1.5, 0, 0.04], thighR: [-1.5, 0, -0.04], shinL: [1.5, 0, 0], shinR: [1.5, 0, 0] }
export const POSES = {
  stand: { armL: [0, 0, 0.07], armR: [0, 0, -0.07] },
  sit: { ...SIT, armL: [-0.55, 0, 0.05], armR: [-0.55, 0, -0.05], foreL: [-0.75, 0, 0], foreR: [-0.75, 0, 0] },
  write: { ...SIT, chest: [0.2, 0, 0], head: [0.32, 0, 0], armL: [-0.75, 0, 0.1], armR: [-0.85, 0.25, 0], foreL: [-0.85, 0.5, 0], foreR: [-0.8, -0.35, 0] },
  lean: { ...SIT, chest: [0.12, 0, 0.12], head: [0.05, 0, 0.18], armL: [-1.1, 0, 0.1], foreL: [-1.75, 0.3, 0], armR: [-0.7, 0, 0], foreR: [-0.9, -0.4, 0] },
  relax: { ...SIT, chest: [-0.12, 0, 0], armL: [-0.2, 0, 0.3], foreL: [-1.2, 0.8, 0], armR: [-0.2, 0, -0.3], foreR: [-1.2, -0.8, 0] },
  lap: { ...SIT, armL: [-0.42, 0, -0.08], armR: [-0.42, 0, 0.08], foreL: [-0.95, 0.35, 0], foreR: [-0.95, -0.35, 0] },
  phone: { armR: [-0.75, 0, 0], foreR: [-1.5, -0.3, 0], armL: [0, 0, 0.08], head: [0.35, 0, 0] },
  call: { armR: [-1.0, 0, -0.35], foreR: [-2.15, 0.2, 0], head: [0, 0.12, -0.16], armL: [-0.1, 0, 0.1] },
  hipsHands: { armL: [0.25, 0, 0.62], foreL: [-0.4, 0, -1.25], armR: [0.25, 0, -0.62], foreR: [-0.4, 0, 1.25] },
  crossed: { armL: [-0.65, 0, 0.05], foreL: [-1.35, 0.95, 0], armR: [-0.6, 0, -0.05], foreR: [-1.35, -0.95, 0] },
  point: { armR: [-1.5, 0, -0.1], foreR: [-0.05, 0, 0], armL: [0.2, 0, 0.5], foreL: [-0.4, 0, -1.1], chest: [0.08, -0.12, 0] },
  board: { armR: [-2.3, 0, -0.25], foreR: [-0.4, 0, 0], armL: [0.05, 0, 0.1], head: [-0.1, 0, 0] },
  clap: { armL: [-1.0, 0, 0], armR: [-1.0, 0, 0], foreL: [-0.75, 0.55, 0], foreR: [-0.75, -0.55, 0] },
  cheer: { armL: [-2.8, 0, 0.35], armR: [-2.8, 0, -0.35], foreL: [-0.2, 0, 0], foreR: [-0.2, 0, 0], head: [-0.15, 0, 0] },
  nose: { armR: [-1.15, 0, 0], foreR: [-2.0, -0.5, 0], head: [-0.05, 0.35, 0.1], armL: [-0.9, 0, 0.25], foreL: [-0.7, 0, 0] },
  shocked: { armL: [-1.25, 0, 0.15], armR: [-1.25, 0, -0.15], foreL: [-1.85, 0.25, 0], foreR: [-1.85, -0.25, 0], chest: [-0.12, 0, 0] },
  coughs: { armR: [-1.05, 0, 0], foreR: [-1.95, -0.35, 0], chest: [0.35, 0, 0], head: [0.25, 0, 0] },
  faint: { chest: [0.55, 0, 0.35], head: [0.6, 0, 0.5], armL: [0.1, 0, 0.15], armR: [0.1, 0, -0.15], foreL: [0, 0, 0], foreR: [0, 0, 0] },
  bow: { chest: [0.75, 0, 0], head: [0.4, 0, 0], armL: [-0.5, 0, 0], armR: [-0.5, 0, 0] },
  read: { armL: [-0.75, 0, 0], armR: [-0.75, 0, 0], foreL: [-1.15, 0.2, 0], foreR: [-1.15, -0.2, 0], head: [0.3, 0, 0] },
  hold: { armL: [-0.95, 0, 0], armR: [-0.95, 0, 0], foreL: [-0.6, 0.3, 0], foreR: [-0.6, -0.3, 0] },
  salute: { armR: [-1.35, 0, -0.75], foreR: [-2.1, 0.3, 0], armL: [0, 0, 0.05], chest: [-0.06, 0, 0] },
  shrug: { armL: [-0.5, 0, 0.35], armR: [-0.5, 0, -0.35], foreL: [-1.2, -0.6, 0], foreR: [-1.2, 0.6, 0], head: [0, 0, 0.18] },
  conduct: { armL: [-1.7, 0, 0.45], armR: [-1.7, 0, -0.45], foreL: [-0.8, 0, 0], foreR: [-0.8, 0, 0] },
  violin: { armL: [-1.45, 0, 0.35], foreL: [-1.1, -0.4, 0], armR: [-1.15, 0, -0.3], foreR: [-1.35, -0.5, 0], head: [0.1, 0.3, 0.25] },
  tea: { armR: [-1.0, 0, 0], foreR: [-1.75, -0.35, 0], armL: [-0.55, 0, 0.05], foreL: [-0.95, 0.4, 0], head: [-0.12, 0, 0] },
  zen: { thighL: [-1.45, 0.75, 0.3], thighR: [-1.45, -0.75, -0.3], shinL: [2.2, 0, 0], shinR: [2.2, 0, 0], armL: [-0.4, 0, 0.35], armR: [-0.4, 0, -0.35], foreL: [-0.55, 0, 0], foreR: [-0.55, 0, 0] },
  om: { thighL: [-1.45, 0.75, 0.3], thighR: [-1.45, -0.75, -0.3], shinL: [2.2, 0, 0], shinR: [2.2, 0, 0], armL: [-1.0, 0, 0], armR: [-1.0, 0, 0], foreL: [-1.3, 0.55, 0], foreR: [-1.3, -0.55, 0] },
  recline: { hips: [-0.55, 0, 0], thighL: [-0.85, 0, 0.04], thighR: [-0.85, 0, -0.04], shinL: [0.35, 0, 0], shinR: [0.35, 0, 0], armL: [-0.2, 0, 0.15], armR: [-0.2, 0, -0.15], foreL: [-0.5, 0, 0], foreR: [-0.5, 0, 0] },
  photo: { armL: [-1.25, 0, 0], armR: [-1.25, 0, 0], foreL: [-1.5, 0.55, 0], foreR: [-1.5, -0.55, 0], head: [0.05, 0, 0] },
  handstand: { root: [Math.PI, 0, 0], armL: [-3.0, 0, 0.1], armR: [-3.0, 0, -0.1] },
  walk: { armL: [0.35, 0, 0.07], armR: [-0.35, 0, -0.07], thighL: [-0.4, 0, 0], thighR: [0.4, 0, 0], shinR: [0.3, 0, 0] },
  wave: { armR: [-2.7, 0, -0.35], foreR: [-0.35, 0, 0], armL: [0, 0, 0.08] },
  flex: { armL: [-0.2, 0, 1.45], armR: [-0.2, 0, -1.45], foreL: [0, 0, 1.6], foreR: [0, 0, -1.6] },
  dab: { armL: [-1.6, 0, 0.9], foreL: [-0.1, 0, 0], armR: [-1.6, 0, 0.7], foreR: [-1.2, 0, 0], head: [0.45, 0.5, 0], chest: [0.1, 0.25, 0] },
  sob: { armL: [-1.2, 0, 0.05], armR: [-1.2, 0, -0.05], foreL: [-1.95, 0.4, 0], foreR: [-1.95, -0.4, 0], chest: [0.35, 0, 0], head: [0.35, 0, 0] },
  peek: { armL: [-1.3, 0, 0], armR: [-1.3, 0, 0], foreL: [-1.95, 0.35, 0], foreR: [-1.95, -0.35, 0], chest: [0.12, 0, 0] },
  binoculars: { armL: [-1.2, 0, 0.1], armR: [-1.2, 0, -0.1], foreL: [-1.85, 0.45, 0], foreR: [-1.85, -0.45, 0], head: [-0.05, 0, 0] },
}

const POSE_BONES = BONES.map((b) => b[0])
const N = POSE_BONES.length
const tmpE = new Euler()

export class Person {
  // o: look (see buildPersonGeometry) + { sit: true, pose, scale, seed }
  constructor(o = {}) {
    const { mat, rows } = peopleMaterial()
    this.rows = rows
    this.look_ = o
    const { geo, faceStart, faceUv } = buildPersonGeometry(o)
    this.faceStart = faceStart
    this.faceUv = faceUv
    this.root = new Group()
    this.bones = []
    this.b = {}
    for (const [n, p, x, y, z] of BONES) {
      const bone = new Bone()
      bone.name = n
      bone.position.set(x, y, z)
      if (p) this.b[p].add(bone)
      this.b[n] = bone
      this.bones.push(bone)
    }
    this.mesh = new SkinnedMesh(geo, mat)
    this.mesh.add(this.b.root)
    this.b.root.updateMatrixWorld(true)
    this.mesh.bind(new Skeleton(this.bones))
    this.mesh.frustumCulled = false
    this.mesh.castShadow = true
    this.mesh.receiveShadow = true
    this.root.add(this.mesh)
    this.root.scale.setScalar(o.scale ?? 1)
    this.sit = !!o.sit
    this.seated = o.seated ?? (this.sit ? 1 : 0)
    this.cur = new Float32Array(N * 3)
    this.tgt = new Float32Array(N * 3)
    this.speed = 9
    this.base = o.pose ?? (this.sit ? 'sit' : 'stand')
    this.t = (o.seed ?? Math.random()) * 50
    this.headYaw = 0
    this.headPitch = 0
    this.wantYaw = 0
    this.wantPitch = 0
    this.expr = ''
    this.mood = o.face ?? 'neutral'
    this.moodT = 0
    this.blink = 2 + Math.random() * 3
    this.actT = 0
    this.motion = ''
    this.hop = 0
    this.turn = null
    this.talking = 0
    this.setPose(this.base)
    this.cur.set(this.tgt)
    this.setFace(this.mood)
    this.update(0.0001)
  }

  setPose(name) {
    const p = typeof name === 'string' ? POSES[name] : name
    this.tgt.fill(0)
    if (this.sit && typeof name === 'string' && !p.thighL) this.write(SIT)
    this.write(p)
  }
  write(p) {
    for (const k in p) this.tgt.set(p[k], BI[k] * 3)
  }

  // The pose it keeps when nothing else is going on.
  idle(name, mood) {
    this.base = name
    if (mood) this.mood = mood
    if (this.actT <= 0) {
      this.setPose(name)
      this.motion = ''
      this.setFace(this.mood)
    }
  }

  // Plays a pose for `dur` seconds with an optional motion and face, then returns to idle.
  // motion: write | nod | shake | clap | cough | sob | laugh | wave | conduct | sing | bounce | sip | type | sniff | tremble
  act(name, dur, { face, motion = '', speed = 9 } = {}) {
    if (name) this.setPose(name)
    this.actT = dur
    this.motion = motion
    this.speed = speed
    if (face) {
      this.setFace(face)
      this.moodT = dur
    }
  }

  face(name, dur = 1.5) {
    this.setFace(name)
    this.moodT = dur
  }

  setFace(name) {
    if (this.expr === name) return
    this.expr = name
    const i = faceIndex[name] ?? 0
    const cx = i % COLS
    const cy = this.rows - 1 - Math.floor(i / COLS)
    const uv = this.mesh.geometry.attributes.uv
    for (let k = 0; k < 6; k++) uv.setXY(this.faceStart + k, (cx + 0.01 + this.faceUv[k * 2] * 0.98) / COLS, (cy + 0.01 + this.faceUv[k * 2 + 1] * 0.98) / this.rows)
    uv.needsUpdate = true
  }

  // Head direction relative to the body, radians.
  look(yaw, pitch = 0) {
    this.wantYaw = Math.max(-1.3, Math.min(1.3, yaw))
    this.wantPitch = Math.max(-0.6, Math.min(0.6, pitch))
  }
  lookAt(v) {
    const dx = v.x - this.root.position.x
    const dz = v.z - this.root.position.z
    let yaw = Math.atan2(dx, dz) - this.root.rotation.y
    yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw))
    this.look(yaw, -Math.atan2(v.y - (this.root.position.y + 1.4), Math.hypot(dx, dz)))
  }
  // Turns the whole body toward a yaw over time.
  face_(yaw, speed = 7) {
    this.turn = yaw
    this.turnSpeed = speed
  }
  say(dur) {
    this.talking = dur
  }

  update(dt) {
    this.t += dt
    const t = this.t
    if (this.actT > 0 && (this.actT -= dt) <= 0) {
      this.setPose(this.base)
      this.motion = ''
      this.speed = 7
    }
    const k = 1 - Math.exp(-this.speed * dt)
    const c = this.cur
    const g = this.tgt
    for (let i = 0; i < c.length; i++) c[i] += (g[i] - c[i]) * k
    this.headYaw = damp(this.headYaw, this.wantYaw, 8, dt)
    this.headPitch = damp(this.headPitch, this.wantPitch, 8, dt)
    if (this.turn !== null) {
      let d = this.turn - this.root.rotation.y
      d = Math.atan2(Math.sin(d), Math.cos(d))
      this.root.rotation.y += d * (1 - Math.exp(-this.turnSpeed * dt))
    }
    // Small procedural life on top of the pose.
    const breath = Math.sin(t * 1.9)
    let cx = breath * 0.018
    let cz = Math.sin(t * 0.7) * 0.012
    let hx = -breath * 0.012
    let hz = 0
    let aL = 0
    let aR = 0
    let fL = 0
    let fR = 0
    let fRy = 0
    let y = 0
    let shakeX = 0
    const m = this.motion
    if (m === 'write') (fRy = Math.sin(t * 13) * 0.12, fR = Math.sin(t * 9) * 0.06)
    else if (m === 'board') (aR = Math.sin(t * 7) * 0.12, fRy = Math.sin(t * 11) * 0.3)
    else if (m === 'type') (fL = Math.sin(t * 19) * 0.07, fR = Math.cos(t * 17) * 0.07)
    else if (m === 'nod') hx += Math.sin(t * 7) * 0.14
    else if (m === 'shake') this.headYaw += Math.sin(t * 9) * 0.09
    else if (m === 'clap') {
      const s = Math.abs(Math.sin(t * 13)) * 0.32
      ;(aL = -s * 0.2, aR = -s * 0.2, fRy = -s, y = s * 0.02)
    } else if (m === 'cough') {
      const s = Math.max(0, Math.sin(t * 8)) ** 3
      ;(cx += s * 0.28, hx += s * 0.22, y = -s * 0.02)
    } else if (m === 'sob') (cx += Math.sin(t * 10) * 0.05, y = Math.sin(t * 10) * 0.008)
    else if (m === 'laugh') (cx += Math.sin(t * 14) * 0.06, hx -= 0.18, y = Math.abs(Math.sin(t * 14)) * 0.015)
    else if (m === 'wave') fR = Math.sin(t * 9) * 0.35
    else if (m === 'conduct') (aL = Math.sin(t * 5) * 0.4, aR = Math.sin(t * 5 + 0.6) * 0.4)
    else if (m === 'sing') (cz += Math.sin(t * 2.4) * 0.08, hx -= 0.12)
    else if (m === 'bounce') (y = Math.abs(Math.sin(t * 6)) * 0.05, cz += Math.sin(t * 6) * 0.07)
    else if (m === 'sip') (fR = Math.sin(t * 2) * 0.1, hx -= 0.1)
    else if (m === 'sniff') (hx += -0.12 + Math.sin(t * 16) * 0.035, this.headYaw += Math.sin(t * 2.2) * 0.012)
    else if (m === 'tremble') shakeX = Math.sin(t * 46) * 0.008
    else if (m === 'bow') (aR = Math.sin(t * 6) * 0.35, fR = Math.cos(t * 6) * 0.25, cz += Math.sin(t * 3) * 0.05)
    else if (m === 'walk') {
      const s = Math.sin(t * 7)
      c[BI.thighL * 3] = -s * 0.55
      c[BI.thighR * 3] = s * 0.55
      c[BI.shinL * 3] = Math.max(0, Math.cos(t * 7)) * 0.7
      c[BI.shinR * 3] = Math.max(0, -Math.cos(t * 7)) * 0.7
      ;(aL = s * 0.45, aR = -s * 0.45, y = Math.abs(Math.cos(t * 7)) * 0.03)
    }
    if (this.hop > 0) {
      this.hop = Math.max(0, this.hop - dt * 3.2)
      y += Math.sin(this.hop * Math.PI) * 0.12
    }
    for (let i = 0; i < N; i++) {
      tmpE.set(c[i * 3], c[i * 3 + 1], c[i * 3 + 2], 'YXZ')
      this.bones[i].quaternion.setFromEuler(tmpE)
    }
    const b = this.b
    b.chest.rotation.x += cx
    b.chest.rotation.z += cz
    b.head.rotation.set(c[BI.head * 3] + this.headPitch + hx, c[BI.head * 3 + 1] + this.headYaw, c[BI.head * 3 + 2] + hz, 'YXZ')
    b.armL.rotation.x += aL
    b.armR.rotation.x += aR
    b.foreL.rotation.x += fL
    b.foreR.rotation.x += fR
    b.foreR.rotation.y += fRy
    b.root.position.set(shakeX, y - this.seated * SEAT_DROP, 0)
    // Face: blinking, talking, moods running out.
    if (this.moodT > 0 && (this.moodT -= dt) <= 0) this.setFace(this.mood)
    if (this.talking > 0) {
      this.talking -= dt
      if (this.moodT <= 0) this.setFace(this.talking > 0 && Math.sin(t * 17) > 0 ? 'talk' : this.mood)
    } else if (this.moodT <= 0 && this.mood === 'neutral') {
      this.blink -= dt
      if (this.blink < 0) (this.setFace('neutral'), (this.blink = 2 + Math.random() * 4))
      else if (this.blink < 0.12) this.setFace('blink')
    }
  }
}

// --- Random but consistent extras ------------------------------------------------------------------------
const SKINS = ['#f3cba4', '#e8b88a', '#c98f62', '#9a6540', '#6f452b', '#ffd9bb']
const HAIRS = ['#2b1b12', '#4a2f1c', '#7a4a24', '#c9973f', '#e6c66a', '#3a3a46', '#a34a24', '#8f8f98']
const SHIRTS = ['#e0463c', '#2f7fd6', '#3fae5a', '#f0a92c', '#8a54c8', '#26b0a6', '#e86a9e', '#f4f1e8', '#4a5878']
const PANTS = ['#36405a', '#5a4636', '#2a2d38', '#6b7386', '#7a3b3b', '#38593f']
export function randomLook(rng, o = {}) {
  const girl = rng() < 0.5
  return {
    skin: rng.pick(SKINS), hairColor: rng.pick(HAIRS), hair: girl ? rng.pick(['bob', 'long', 'bun', 'tails']) : rng.pick(['short', 'side', 'spiky', 'afro']),
    shirt: rng.pick(SHIRTS), pants: rng.pick(PANTS), glasses: rng() < 0.16 ? '#22242c' : undefined, seed: rng(), ...o,
  }
}
