// Particles (one instanced draw call for clouds and confetti together), camera shake and FOV punch.
import { CanvasTexture, Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, SRGBColorSpace, Vector3 } from 'three'
import { paintPuff } from './textures.js'

const MAX = 90
const VERT = `
attribute vec4 aPos; // xyz + size
attribute vec4 aCol; // rgb + alpha
attribute vec2 aRot; // rotation, shape (0 puff, 1 paper)
varying vec2 vUv; varying vec4 vCol; varying float vShape;
void main() {
  vUv = uv; vCol = aCol; vShape = aRot.y;
  float c = cos(aRot.x), s = sin(aRot.x);
  vec2 p = position.xy;
  if (aRot.y > .5) p.y *= .35 + .65 * abs(sin(aRot.x * 2.3)); // paper tumbles
  p = mat2(c, s, -s, c) * p * aPos.w;
  vec4 mv = viewMatrix * vec4(aPos.xyz, 1.);
  mv.xy += p;
  gl_Position = projectionMatrix * mv;
}`
const FRAG = `
uniform sampler2D map;
varying vec2 vUv; varying vec4 vCol; varying float vShape;
void main() {
  vec4 t = vShape > .5 ? vec4(1.) : texture2D(map, vUv);
  vec4 c = vec4(vCol.rgb * t.rgb, vCol.a * t.a);
  if (c.a < .012) discard;
  gl_FragColor = c;
  #include <colorspace_fragment>
}`

const RAINBOW = ['#ff5a5a', '#ffb43a', '#fff05a', '#6be86b', '#5ac8ff', '#c08aff'].map((c) => new Color(c))
const tmp = new Color()

export class Fx {
  constructor(scene) {
    const g = new InstancedBufferGeometry()
    const q = new PlaneGeometry(1, 1)
    g.index = q.index
    g.setAttribute('position', q.attributes.position)
    g.setAttribute('uv', q.attributes.uv)
    const attr = (n) => {
      const a = new InstancedBufferAttribute(new Float32Array(MAX * n), n)
      a.setUsage(DynamicDrawUsage)
      return a
    }
    g.setAttribute('aPos', (this.pos = attr(4)))
    g.setAttribute('aCol', (this.col = attr(4)))
    g.setAttribute('aRot', (this.rot = attr(2)))
    const map = new CanvasTexture(paintPuff())
    map.colorSpace = SRGBColorSpace
    this.mesh = new Mesh(g, new ShaderMaterial({ uniforms: { map: { value: map } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false }))
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 10
    scene.add(this.mesh)
    this.list = Array.from({ length: MAX }, () => ({ life: 0 }))
    this.density = 1
    this.shake = 0
    this.shakeScale = 1
    this.punch = 0
    this.roll = 0
    this.t = 0
    this.offset = new Vector3()
  }

  spawn(o) {
    let p = null
    for (const x of this.list) if (x.life <= 0) {
      p = x
      break
    }
    if (!p) return
    Object.assign(p, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 0.3, grow: 0.4, life: 1.5, a: 0.5, drag: 1.4, g: 0, rot: Math.random() * 6, spin: 0.5, shape: 0, r: 1, gr: 1, b: 1 }, o)
    p.max = p.life
  }

  // A soft cloud. n is scaled by the graphics preset; few and large beats many and small on phones.
  cloud(at, { n = 5, size = 0.45, color = '#8fd14a', rainbow = false, speed = 0.5, dir = null, alpha = 0.5, life = 1.7 } = {}) {
    n = Math.max(1, Math.round(n * this.density))
    for (let i = 0; i < n; i++) {
      tmp.copy(rainbow ? RAINBOW[Math.floor(Math.random() * RAINBOW.length)] : tmp.set(color))
      const k = 0.85 + Math.random() * 0.25
      const a = Math.random() * 6.28
      const s = speed * (0.4 + Math.random() * 0.8)
      this.spawn({
        x: at.x + Math.cos(a) * size * 0.3, y: at.y + (Math.random() - 0.4) * size * 0.4, z: at.z + Math.sin(a) * size * 0.3,
        vx: Math.cos(a) * s + (dir?.x ?? 0), vy: 0.12 + Math.random() * 0.35 * speed + (dir?.y ?? 0), vz: Math.sin(a) * s + (dir?.z ?? 0),
        size: size * (0.7 + Math.random() * 0.6), grow: size * 0.75, life: life * (0.7 + Math.random() * 0.6), a: alpha, r: tmp.r * k, gr: tmp.g * k, b: tmp.b * k,
      })
    }
  }

  confetti(at, n = 26, spread = 1.6) {
    n = Math.round(n * (0.5 + this.density * 0.5))
    for (let i = 0; i < n; i++) {
      tmp.copy(RAINBOW[i % RAINBOW.length])
      const a = Math.random() * 6.28
      this.spawn({ x: at.x, y: at.y, z: at.z, vx: Math.cos(a) * Math.random() * spread, vy: 1.4 + Math.random() * 1.8, vz: Math.sin(a) * Math.random() * spread, size: 0.045 + Math.random() * 0.03, grow: 0, life: 1.6 + Math.random(), a: 1, drag: 1.1, g: -3.4, spin: 6 + Math.random() * 6, shape: 1, r: tmp.r, gr: tmp.g, b: tmp.b })
    }
  }

  // Event weather: a few slow flakes around the camera.
  weather(kind, at, dt) {
    this.wt = (this.wt ?? 0) - dt * this.density
    if (this.wt > 0) return
    this.wt = 0.16
    const W = { snow: ['#ffffff', -0.35, 0], rain: ['#9ac8ff', -5, 1], leaves: ['#e08a3a', -0.6, 1], confetti: [null, -0.8, 1], petals: ['#ffb8d0', -0.4, 1], embers: ['#ff8a3a', 0.35, 0] }[kind]
    if (!W) return
    tmp.copy(W[0] ? tmp.set(W[0]) : RAINBOW[Math.floor(Math.random() * 6)])
    this.spawn({ x: at.x + (Math.random() - 0.5) * 6, y: W[1] > 0 ? 0.1 : at.y + 1.6, z: at.z - 1 - Math.random() * 4.5, vx: (Math.random() - 0.5) * 0.4, vy: W[1], size: W[2] ? 0.05 : 0.06, grow: 0, life: kind === 'rain' ? 0.6 : 4, a: 0.8, drag: 0.02, spin: 2, shape: W[2], r: tmp.r, gr: tmp.g, b: tmp.b })
  }

  bump(shake, punch = 0) {
    this.shake = Math.min(1.4, this.shake + shake)
    this.punch = Math.min(12, this.punch + punch)
  }

  clear() {
    for (const p of this.list) p.life = 0
    this.shake = this.punch = 0
  }

  update(dt) {
    this.t += dt
    this.shake = Math.max(0, this.shake - dt * (1.1 + this.shake * 2.2))
    this.punch *= Math.exp(-dt * 6)
    const s = this.shake * this.shake * this.shakeScale
    const t = this.t * 31
    this.offset.set((Math.sin(t * 1.1) + Math.sin(t * 2.3)) * 0.014 * s, (Math.sin(t * 1.7 + 2) + Math.sin(t * 2.9)) * 0.014 * s, 0)
    this.roll = Math.sin(t * 1.4 + 1) * 0.022 * s
    let n = 0
    const P = this.pos.array
    const C = this.col.array
    const Ro = this.rot.array
    for (const p of this.list) {
      if (p.life <= 0) continue
      p.life -= dt
      const d = Math.exp(-p.drag * dt)
      p.vx *= d
      p.vz *= d
      p.vy = p.vy * d + p.g * dt
      p.x += p.vx * dt
      p.y = Math.max(0.03, p.y + p.vy * dt)
      p.z += p.vz * dt
      p.size += p.grow * dt * d
      p.rot += p.spin * dt
      const k = Math.max(0, p.life / p.max)
      P[n * 4] = p.x
      P[n * 4 + 1] = p.y
      P[n * 4 + 2] = p.z
      P[n * 4 + 3] = p.size
      C[n * 4] = p.r
      C[n * 4 + 1] = p.gr
      C[n * 4 + 2] = p.b
      C[n * 4 + 3] = p.shape ? Math.min(1, k * 4) : p.a * Math.min(1, (1 - k) * 8) * k ** 0.8
      Ro[n * 2] = p.rot
      Ro[n * 2 + 1] = p.shape
      n++
    }
    this.mesh.geometry.instanceCount = n
    this.mesh.visible = n > 0
    if (n) this.pos.needsUpdate = this.col.needsUpdate = this.rot.needsUpdate = true
  }
}
