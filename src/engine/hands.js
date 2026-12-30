// The player's own body: square block hands on the table, lap below, item props, and the body
// language of holding it in. Hangs on the seat (not on the head), so looking around feels natural.
import { Group } from 'three'
import { Kit, disposeTree } from './kit.js'
import * as P from './props.js'

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt))
// Hand targets per state: [x, y, z, rx, ry, rz] of the right hand; the left one mirrors it.
const POSE = {
  idle: [0.17, 0, 0, 0, 0.35, 0],
  clench: [0.1, 0.035, 0.05, -0.12, 0.62, 0.1],
  push: [0.24, 0.02, 0.06, 0.12, 0.12, -0.12],
  relief: [0.26, -0.01, -0.05, 0.06, 0.12, 0.2],
  spray: [0.13, 0.17, -0.1, 0.45, 0.15, 0],
  gum: [0.05, 0.2, 0.12, 0.9, 0.5, 0],
  throw: [0.2, 0.26, -0.2, 0.7, 0, 0],
  cheer: [0.27, 0.3, -0.12, 1.15, 0, -0.2],
  hide: [0.3, -0.12, 0.75, 0, 0.3, 0],
  nuke: [0.2, 0.22, -0.08, 0.95, 0, -0.2],
}

export class Hands {
  constructor() {
    this.root = new Group()
    this.build({})
    this.state = 'idle'
    this.stateT = 0
    this.t = 0
    this.cur = [...POSE.idle]
    this.curL = [...POSE.idle]
    this.item = null
    this.items = {}
  }

  build({ skin = '#f0c49a', sleeve = '#3b6fd0', pants = '#39425c' }) {
    if (this.body) disposeTree(this.body)
    this.body = new Group()
    const arm = (s) => {
      const k = new Kit()
      k.shade = 0.12
      k.box(0.105, 0.085, 0.13, skin, { z: -0.02, r: 0.02, seg: 2 })
      k.box(0.035, 0.05, 0.06, skin, { x: -s * 0.062, y: 0.008, z: -0.01, r: 0.012 })
      k.box(0.12, 0.1, 0.05, sleeve, { z: 0.065, r: 0.016, m: 'fabric' })
      k.box(0.11, 0.09, 0.36, sleeve, { z: 0.25, y: -0.012, r: 0.016, m: 'fabric' })
      const g = k.build({ cast: false })
      const o = new Group()
      o.add(g)
      this.body.add(o)
      return o
    }
    this.R = arm(1)
    this.L = arm(-1)
    const lap = new Kit()
    for (const x of [-0.12, 0.12]) {
      lap.box(0.19, 0.17, 0.52, pants, { x, y: 0, z: 0.1, r: 0.03, m: 'fabric' })
      lap.box(0.18, 0.42, 0.17, pants, { x, y: -0.22, z: -0.24, r: 0.03, m: 'fabric' })
    }
    this.lap = lap.build({ cast: false })
    this.body.add(this.lap)
    this.root.add(this.body)
    if (this.anchor) this.place(this.anchor)
  }

  // seat: { table: height of the surface in front or null, reach: distance to the hands, eye }
  place(seat) {
    this.anchor = seat
    this.lap.position.set(0, seat.standing || seat.handY ? -9 : 0.54, -0.08)
    this.baseY = (seat.table ?? (seat.standing ? seat.eye - 0.46 : seat.handY ?? 0.68)) + 0.05
    this.baseZ = -(seat.reach ?? 0.62)
  }

  set(state, time = 0) {
    if (state === this.state && !time) return
    this.state = state
    this.stateT = time
  }

  showItem(id) {
    if (this.item) this.item.visible = false
    this.item = null
    if (!id) return
    if (!this.items[id]) {
      const k = new Kit()
      if (id === 'spray') {
        k.cyl(0.032, 0.032, 0.14, '#2f7fe0', { y: 0.07, m: 'gloss' })
        k.cyl(0.0325, 0.0325, 0.05, '#ffffff', { y: 0.07 })
        k.cyl(0.018, 0.028, 0.03, '#dfe6f0', { y: 0.155, m: 'metal' })
        k.box(0.02, 0.02, 0.03, '#ffffff', { y: 0.175, z: -0.004 })
      } else if (id === 'gum') k.box(0.07, 0.02, 0.045, '#4fd08a', { y: 0.02, m: 'gloss' })
      else if (id === 'shoe') {
        k.box(0.09, 0.05, 0.2, '#ffffff', { y: 0.02 })
        k.box(0.085, 0.06, 0.18, '#e0463c', { y: 0.065, m: 'fabric' })
        k.box(0.085, 0.06, 0.09, '#e0463c', { y: 0.11, z: 0.045, m: 'fabric' })
        for (let i = 0; i < 3; i++) k.box(0.06, 0.008, 0.012, '#ffffff', { y: 0.1, z: -0.05 + i * 0.03 })
      } else if (id === 'nuke') {
        k.box(0.12, 0.06, 0.12, '#33363f', { y: 0.03 })
        k.cyl(0.04, 0.04, 0.03, '#ff3b30', { y: 0.075, m: 'gloss' })
      } else P.candle(k)
      const g = k.build({ cast: false })
      g.position.set(0, 0.04, -0.03)
      this.R.add(g)
      this.items[id] = g
    }
    this.item = this.items[id]
    this.item.visible = true
  }

  // gas 0..100 drives the trembling.
  update(dt, gas, farting, loudness, onEye) {
    this.t += dt
    if (this.stateT > 0 && (this.stateT -= dt) <= 0) {
      this.state = 'idle'
      this.showItem(null)
    }
    let s = this.state
    if (this.stateT <= 0) s = farting ? 'push' : gas > 62 ? 'clench' : 'idle'
    const p = POSE[s] ?? POSE.idle
    const mirrorOnly = s === 'spray' || s === 'gum' || s === 'throw'
    const pl = mirrorOnly ? POSE.idle : p
    const k = s === 'throw' ? 16 : 10
    for (let i = 0; i < 6; i++) {
      this.cur[i] = damp(this.cur[i], p[i], k, dt)
      this.curL[i] = damp(this.curL[i], pl[i], k, dt)
    }
    const tr = (Math.max(0, gas - 60) / 40) ** 2 * 0.007 + (farting ? 0.006 * (0.4 + loudness) : 0)
    const w = Math.sin(this.t * 47) * tr
    const w2 = Math.sin(this.t * 53 + 1) * tr
    const br = Math.sin(this.t * 1.8) * 0.004
    const c = this.cur
    const l = this.curL
    this.R.position.set(c[0] + w, this.baseY + c[1] + br + w2, this.baseZ + c[2])
    this.R.rotation.set(c[3], c[4], c[5], 'YXZ')
    this.L.position.set(-l[0] + w2, this.baseY + l[1] + br - w, this.baseZ + l[2])
    this.L.rotation.set(l[3], -l[4], -l[5], 'YXZ')
    this.lap.position.x = w * 0.8
    onEye?.(tr)
  }
}
