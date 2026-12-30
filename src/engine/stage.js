// The renderer, the one THREE.Scene, graphics presets with automatic step-down, and the frame loop.
import { AmbientLight, Color, DirectionalLight, Fog, HemisphereLight, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PMREMGenerator, PointLight, Scene, SRGBColorSpace, WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { CAMERA, COARSE_POINTER, graphicsPreset } from '../config.js'
import { createPostFx } from './postfx.js'
import { Fx } from './fx.js'

export class Stage {
  constructor(quality) {
    this.preset = graphicsPreset(quality)
    this.renderer = new WebGLRenderer({ antialias: this.preset.antialias, powerPreference: 'high-performance', stencil: false })
    const r = this.renderer
    r.outputColorSpace = SRGBColorSpace
    r.toneMapping = NeutralToneMapping
    r.shadowMap.type = PCFShadowMap
    r.shadowMap.autoUpdate = false // refreshed every second frame, see render()
    r.info.autoReset = false
    r.domElement.id = 'view'
    document.body.prepend(r.domElement)
    this.scene = new Scene()
    this.camera = new PerspectiveCamera(CAMERA.fov, 1, CAMERA.near, CAMERA.far)
    this.scene.add(this.camera)
    const pm = new PMREMGenerator(r)
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture
    pm.dispose()

    this.hemi = new HemisphereLight('#ffffff', '#888888', 1)
    this.amb = new AmbientLight('#ffffff', 0)
    this.sun = new DirectionalLight('#ffffff', 1)
    this.sun.castShadow = true
    this.points = [new PointLight('#ffffff', 0, 8, 1.6), new PointLight('#ffffff', 0, 8, 1.6)]
    this.scene.add(this.hemi, this.amb, this.sun, this.sun.target, ...this.points)
    this.scene.fog = new Fog('#ffffff', 50, 200)

    this.fx = new Fx(this.scene)
    this.post = createPostFx(r, this.scene, this.camera)
    this.drop = 0 // automatic quality steps taken
    this.setQuality(quality)
    this.fovNow = 0
    window.addEventListener('resize', () => this.resize())
    window.visualViewport?.addEventListener('resize', () => this.resize())
    r.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault())
    this.frames = { n: 0, t: 0, fps: 60, slow: 0, ms: 0 }
  }

  setQuality(name) {
    this.quality = name
    const p = (this.preset = graphicsPreset(name))
    const r = this.renderer
    const had = r.shadowMap.enabled
    r.shadowMap.enabled = p.shadows
    this.sun.castShadow = p.shadows
    if (this.sun.shadow.mapSize.x !== p.shadowMap) {
      this.sun.shadow.mapSize.set(p.shadowMap, p.shadowMap)
      this.sun.shadow.map?.dispose()
      this.sun.shadow.map = null
    }
    if (had !== p.shadows) this.scene.traverse((o) => o.material && (o.material.needsUpdate = true))
    this.fx.density = p.particles
    this.fx.shakeScale = p.shake
    this.drop = 0
    this.applyRatio()
    this.post.configure(p)
    this.resize()
  }

  applyRatio() {
    this.renderer.setPixelRatio(Math.max(0.6, Math.min(window.devicePixelRatio || 1, this.preset.dpr) * (1 - this.drop * 0.16)))
  }

  resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    this.renderer.setSize(w, h)
    this.post.setSize(w, h)
    this.camera.aspect = w / h
    this.portrait = h > w
    this.updateFov(true)
  }

  // Portrait screens get a taller field so the room still fits.
  updateFov(force) {
    const a = this.camera.aspect
    const base = a >= 1.3 ? CAMERA.fov : CAMERA.fov + (CAMERA.fovPortrait - CAMERA.fov) * Math.min(1, (1.3 - a) / 0.8)
    const f = base + this.fx.punch
    if (force || Math.abs(f - this.fovNow) > 0.01) {
      this.fovNow = this.camera.fov = f
      this.camera.updateProjectionMatrix()
    }
  }

  // Lighting mood of a scene: see src/scenes/*.js `light`.
  setLight(l = {}) {
    this.light = l
    const tint = this.knobs?.lightTint ?? '#ffffff'
    const k = this.knobs?.lightIntensity ?? 1
    this.hemi.color.set(l.sky ?? '#fff6e6')
    this.hemi.groundColor.set(l.ground ?? '#8a7f78')
    this.hemi.intensity = l.hemi ?? 1.8
    this.amb.color.set(l.ambColor ?? l.sky ?? '#fff6e6')
    this.amb.intensity = l.amb ?? 0.9
    this.sun.color.set(l.sunColor ?? '#fff1d8')
    this.sun.intensity = l.sun ?? 1.8
    this.sun.position.set(...(l.sunPos ?? [2.5, 6, 3]))
    this.sun.target.position.set(...(l.sunAt ?? [0, 0, -1.5]))
    const c = this.sun.shadow.camera
    const s = l.shadow ?? 6
    c.left = c.bottom = -s
    c.right = c.top = s
    c.near = 0.5
    c.far = l.sunFar ?? 22
    c.updateProjectionMatrix()
    this.sun.shadow.bias = -0.0006
    this.sun.shadow.normalBias = 0.025
    this.sun.shadow.intensity = l.shadowDark ?? 0.65
    this.points.forEach((p, i) => {
      const o = l.points?.[i]
      p.intensity = p.userData.base = o?.power ?? 0
      p.visible = !!o
      if (o) {
        p.color.set(o.color)
        p.distance = o.dist ?? 8
        p.position.set(...o.at)
      }
    })
    const t = new Color(tint)
    for (const x of [this.hemi, this.sun, this.amb]) (x.color.multiply(t), (x.intensity *= k))
    this.hemi.groundColor.multiply(t)
    this.scene.environmentIntensity = l.env ?? 0.35
    this.scene.background = new Color(l.bg ?? '#cfe4f2')
    this.scene.fog.color.set(l.fog ?? l.bg ?? '#cfe4f2')
    this.scene.fog.near = l.fogNear ?? 60
    this.scene.fog.far = l.fogFar ?? 200
    this.renderer.toneMappingExposure = this.exposure = l.exposure ?? 1
  }

  // Look knobs of a Bloxity event: light tint, brightness and falling particles.
  setKnobs(k) {
    this.knobs = k
    if (this.light) this.setLight(this.light)
    this.weather = k.weather && k.weather !== 'none' ? k.weather : null
  }

  render(dt) {
    if (this.weather) this.fx.weather(this.weather, this.camera.position, dt)
    this.updateFov()
    this.renderer.info.reset()
    this.tick = (this.tick ?? 0) + 1
    if (this.tick % (this.drop > 1 ? 3 : 2) === 0 || this.tick < 4) this.renderer.shadowMap.needsUpdate = true
    const t0 = performance.now()
    this.post.render()
    const f = this.frames
    f.ms += (performance.now() - t0 - f.ms) * 0.05
    f.n++
    f.t += dt
    if (f.t >= 1) {
      f.fps = f.n / f.t
      f.n = f.t = 0
      // A device that cannot keep up gets fewer pixels, step by step.
      const want = COARSE_POINTER ? 48 : 50
      if (document.hidden || f.fps < 4) f.slow = 0
      else if (f.fps < want) f.slow++
      else f.slow = Math.max(0, f.slow - 0.5)
      if (f.slow >= 3 && this.drop < 3) {
        this.drop++
        f.slow = 0
        this.applyRatio()
        this.resize()
      }
    }
  }

  stats() {
    const i = this.renderer.info
    return { fps: Math.round(this.frames.fps), cpuMs: +this.frames.ms.toFixed(2), calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures, ratio: this.renderer.getPixelRatio(), drop: this.drop }
  }
}
