// The prop kit: modelled, bevelled, vertex-coloured pieces merged into one mesh per material, so a
// whole room costs under a dozen draw calls. Colours, soft bottom-to-top shading and contact shadows
// are baked at build time: that is where the "baked light" look comes from, on every device.
import {
  BoxGeometry, BufferAttribute, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DoubleSide, Euler, Group, LatheGeometry, Matrix4,
  Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, RepeatWrapping, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { paintFabric, paintGrain, paintPlaster } from './textures.js'

// --- Shared materials (kept for the whole session) -----------------------------------------------
const wrap = (canvas, srgb = true) => {
  const t = new CanvasTexture(canvas)
  t.wrapS = t.wrapT = RepeatWrapping
  t.anisotropy = 4
  if (srgb) t.colorSpace = SRGBColorSpace
  return t
}
let mats = null
export function materials() {
  if (mats) return mats
  const std = (o) => new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, ...o })
  // Big dull surfaces use the cheap Lambert model (half the cost per pixel on phones and laptops);
  // only things that should shine pay for real reflections.
  const lam = (o) => new MeshLambertMaterial({ vertexColors: true, ...o })
  mats = {
    matte: lam(),
    gloss: std({ roughness: 0.28 }),
    metal: std({ roughness: 0.34, metalness: 0.75 }),
    wood: lam({ map: wrap(paintGrain()) }),
    fabric: lam({ map: wrap(paintFabric()) }),
    plaster: lam({ map: wrap(paintPlaster()) }),
    glass: std({ roughness: 0.08, transparent: true, opacity: 0.32, depthWrite: false }),
    water: std({ roughness: 0.05, transparent: true, opacity: 0.6 }),
    glow: new MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  }
  for (const k in mats) {
    mats[k].name = k
    mats[k].userData.shared = true
  }
  return mats
}
const TEXTURED = { wood: 0.9, fabric: 0.35, plaster: 2.4 } // metres one texture tile covers

const col = new Color()
const m4 = new Matrix4()
const q = new Quaternion()
const eu = new Euler()
const v = new Vector3()
const ONE = new Vector3(1, 1, 1)

const cache = new Map()
const cached = (key, make) => {
  let g = cache.get(key)
  if (!g) {
    g = make()
    if (g.index) g = g.toNonIndexed()
    cache.set(key, g)
  }
  return g
}

export class Kit {
  constructor() {
    this.stack = [new Matrix4()]
    this.buckets = new Map() // material name -> geometries
    this.shadows = [] // { x, z, w, d, a } footprints for the floor's shade map
    this.group = new Group()
    this.parts = {}
    this.owned = [] // textures and materials to dispose with the scene
    this.shade = 0.24 // how much darker the foot of a piece is than its top
  }

  get m() {
    return this.stack[this.stack.length - 1]
  }

  // Runs fn with everything placed relative to (x, y, z) turned by ry (and scaled by s).
  at(x, y, z, ry, fn, s = 1) {
    const local = new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(0, ry || 0, 0)), new Vector3(s, s, s))
    this.stack.push(this.m.clone().multiply(local))
    fn(this)
    this.stack.pop()
    return this
  }

  // A movable piece: its own Group (same materials), returned and kept in parts[name].
  part(name, x, y, z, fn, { ry = 0, shadow = true } = {}) {
    const k = new Kit()
    k.shade = this.shade
    k.owned = this.owned
    fn(k)
    const g = k.build({ cast: shadow })
    this.m.decompose(g.position, g.quaternion, v)
    g.position.add(new Vector3(x, y, z).applyMatrix4(new Matrix4().extractRotation(this.m)))
    g.quaternion.multiply(new Quaternion().setFromEuler(new Euler(0, ry, 0)))
    g.scale.copy(v)
    g.userData.home = { p: g.position.clone(), r: g.rotation.clone() }
    this.group.add(g)
    if (name) this.parts[name] = g
    return g
  }

  add(src, color, o = {}) {
    const mat = o.m || 'matte'
    const g = src.index ? src.toNonIndexed() : src.clone()
    eu.set(o.rx || 0, o.ry || 0, o.rz || 0)
    m4.compose(v.set(o.x || 0, o.y || 0, o.z || 0), q.setFromEuler(eu), o.s ? new Vector3(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s])) : ONE)
    m4.premultiply(this.m)
    g.applyMatrix4(m4)
    const pos = g.attributes.position
    const nor = g.attributes.normal
    const n = pos.count
    g.computeBoundingBox()
    const bb = g.boundingBox
    const h = Math.max(1e-3, bb.max.y - bb.min.y)
    // Colour with a soft darkening toward the foot and on faces that look down.
    const colors = new Float32Array(n * 3)
    col.set(color)
    const flat = mat === 'glow' || o.flat
    const shade = o.shade ?? this.shade
    for (let i = 0; i < n; i++) {
      let k = 1
      if (!flat) {
        k = 1 - shade * (1 - (pos.getY(i) - bb.min.y) / h) * Math.min(1, h * 2.2)
        const ny = nor.getY(i)
        if (ny < -0.5) k *= 0.72
        else if (ny > 0.6) k *= 1.04
      }
      if (o.glow) k *= o.glow
      colors[i * 3] = col.r * k
      colors[i * 3 + 1] = col.g * k
      colors[i * 3 + 2] = col.b * k
    }
    g.setAttribute('color', new BufferAttribute(colors, 3))
    if (!o.keepUv) {
      const tile = TEXTURED[mat]
      const uv = new Float32Array(n * 2)
      if (tile) {
        for (let i = 0; i < n; i++) {
          const ax = Math.abs(nor.getX(i))
          const ay = Math.abs(nor.getY(i))
          const az = Math.abs(nor.getZ(i))
          const [a, b] = ay >= ax && ay >= az ? [pos.getX(i), pos.getZ(i)] : ax >= az ? [pos.getZ(i), pos.getY(i)] : [pos.getX(i), pos.getY(i)]
          uv[i * 2] = (o.grain ? b : a) / tile
          uv[i * 2 + 1] = (o.grain ? a : b) / tile
        }
      }
      g.setAttribute('uv', new BufferAttribute(uv, 2))
    }
    // Contact shadow on the floor.
    if (!o.noShadow && bb.min.y < 0.95 && bb.max.y > 0.03 && mat !== 'glass' && mat !== 'glow') {
      this.shadows.push({ x: (bb.min.x + bb.max.x) / 2, z: (bb.min.z + bb.max.z) / 2, w: bb.max.x - bb.min.x, d: bb.max.z - bb.min.z, a: 0.62 * (1 - Math.max(0, bb.min.y) / 1.05), y: bb.min.y })
    }
    let list = this.buckets.get(mat)
    if (!list) this.buckets.set(mat, (list = []))
    list.push(g)
    return this
  }

  // --- Shapes. Positions are the CENTRE of the piece, except `o.up` = standing on y ---------------
  box(w, h, d, color, o = {}) {
    const r = Math.min(o.r ?? Math.min(0.018, Math.min(w, h, d) * 0.22), Math.min(w, h, d) * 0.49)
    const g = r > 0.0015 ? cached(`b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, o.seg ?? 1, r)) : cached(`f${w},${h},${d}`, () => new BoxGeometry(w, h, d))
    return this.add(g, color, o.up ? { ...o, y: (o.y || 0) + h / 2 } : o)
  }
  cyl(rt, rb, h, color, o = {}) {
    const g = cached(`c${rt},${rb},${h},${o.seg ?? 16},${!!o.open}`, () => new CylinderGeometry(rt, rb, h, o.seg ?? 16, 1, !!o.open))
    return this.add(g, color, o.up ? { ...o, y: (o.y || 0) + h / 2 } : o)
  }
  cone(r, h, color, o = {}) {
    return this.add(cached(`k${r},${h},${o.seg ?? 16}`, () => new ConeGeometry(r, h, o.seg ?? 16)), color, o.up ? { ...o, y: (o.y || 0) + h / 2 } : o)
  }
  ball(r, color, o = {}) {
    return this.add(cached(`s${r},${o.seg ?? 14},${o.cut ?? 1}`, () => new SphereGeometry(r, o.seg ?? 14, Math.ceil((o.seg ?? 14) * 0.7), 0, Math.PI * 2, 0, Math.PI * (o.cut ?? 1))), color, o)
  }
  ring(r, tube, color, o = {}) {
    return this.add(cached(`t${r},${tube},${o.seg ?? 20},${o.arc ?? 7}`, () => new TorusGeometry(r, tube, 6, o.seg ?? 20, o.arc ?? Math.PI * 2)), color, o)
  }
  // Turned shape (vase, glass, bell): points are [radius, height] pairs.
  lathe(points, color, o = {}) {
    return this.add(cached(`l${points.join(';')},${o.seg ?? 18}`, () => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), o.seg ?? 18)), color, o)
  }
  plane(w, h, color, o = {}) {
    return this.add(cached(`p${w},${h}`, () => new PlaneGeometry(w, h)), color, { flat: true, noShadow: true, ...o })
  }

  // A flat picture (poster, screen, sign) painted on a canvas; its own draw call. Returns the mesh;
  // mesh.userData.redraw(fn) repaints it.
  picture(w, h, paint, o = {}) {
    const px = o.px ?? 128
    const c = document.createElement('canvas')
    c.width = Math.max(16, Math.round(w * px))
    c.height = Math.max(16, Math.round(h * px))
    const ctx = c.getContext('2d')
    paint(ctx, c.width, c.height)
    const tex = new CanvasTexture(c)
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = 4
    const opts = { map: tex, transparent: !!o.transparent, side: o.double ? DoubleSide : undefined }
    if (opts.side === undefined) delete opts.side
    const mat = o.lit ? new MeshStandardMaterial({ ...opts, roughness: 0.9 }) : new MeshBasicMaterial({ ...opts, toneMapped: false })
    if (o.tint) mat.color.set(o.tint)
    this.owned.push(tex, mat)
    const mesh = new Mesh(new PlaneGeometry(w, h), mat)
    this.m.decompose(mesh.position, mesh.quaternion, mesh.scale)
    mesh.position.copy(v.set(o.x || 0, o.y || 0, o.z || 0).applyMatrix4(this.m))
    mesh.quaternion.multiply(q.setFromEuler(eu.set(o.rx || 0, o.ry || 0, o.rz || 0)))
    mesh.userData.redraw = (fn) => {
      fn(ctx, c.width, c.height)
      tex.needsUpdate = true
    }
    this.group.add(mesh)
    if (o.name) this.parts[o.name] = mesh
    return mesh
  }

  mergeBuckets() {
    const out = []
    for (const [name, list] of this.buckets) {
      const g = mergeGeometries(list)
      for (const x of list) x.dispose()
      out.push([name, g])
    }
    this.buckets.clear()
    return out
  }

  build({ cast = true } = {}) {
    const M = materials()
    for (const [name, geo] of this.mergeBuckets()) {
      const mesh = new Mesh(geo, M[name])
      mesh.castShadow = cast && name !== 'glass' && name !== 'glow' && name !== 'water'
      mesh.receiveShadow = name !== 'glow'
      if (name === 'glass' || name === 'water') mesh.renderOrder = 2
      this.group.add(mesh)
    }
    return this.group
  }
}

// Frees everything a scene owns. Shared kit materials and cached shapes stay.
export function disposeTree(root) {
  root.traverse((o) => {
    if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose()
    if (o.skeleton) o.skeleton.dispose()
    const list = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
    for (const m of list) {
      if (m.userData.shared) continue
      if (m.map && !m.map.userData.shared) m.map.dispose()
      m.dispose()
    }
    if (o.isInstancedMesh) o.dispose()
  })
  root.removeFromParent()
}
