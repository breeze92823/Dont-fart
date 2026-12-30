// The client's own copy of the round: runs the shared rules on what the server has announced so far,
// so every tap answers in the same frame, and slides toward the server's numbers when they arrive.
import { ROOM, roundParams } from '../shared/balance.js'
import { LIGHT, contextAt, createPlayer, endlessD, segAt, stepPlayer } from '../shared/round.js'
import { sceneAt } from '../shared/scenes.js'

export class Predict {
  constructor(inst, up, emit) {
    this.scene = sceneAt(inst.scene)
    this.mode = inst.mode
    this.R = roundParams(inst.scene, inst.mode, inst.mode === 'endless' ? endlessD(Math.max(0, inst.t)) : undefined)
    this.segs = [...inst.segs]
    this.t = inst.t
    this.p = createPlayer('me', up, inst.seat)
    this.nukeUntil = inst.nuke ?? -99
    this.ctx = {}
    this.emit = emit
    this.lastSeg = -1
    this.over = false
    this.paramsAt = 0
    if (inst.me) this.sync(inst.me, true)
  }

  seg(s) {
    if (this.segs.some((x) => x.i === s.i)) return
    this.segs.push(s)
    if (this.segs.length > 10) this.segs.shift()
  }

  want(on) {
    this.p.want = !!on && this.t >= 0 && !this.over
  }

  tick(dt) {
    if (this.over) return
    let left = dt
    while (left > 1e-5) {
      const step = Math.min(left, 1 / 30)
      left -= step
      this.t += step
      if (this.t < 0) continue
      if (this.mode === 'endless' && this.t > this.paramsAt) {
        this.paramsAt = this.t + 5
        this.R = roundParams(this.scene.n, 'endless', endlessD(this.t))
      }
      contextAt(this.ctx, this.segs, this.t, this.scene, this.nukeUntil)
      stepPlayer(this.p, step, this.ctx, this.R, (type, data) => {
        if (type === 'caught') {
          this.p.caught = false // only the server decides that
          this.p.sus = 99.5
        } else this.emit(type, data ?? {})
      })
    }
    const s = segAt(this.segs, this.t)
    if (s && s.i !== this.lastSeg) {
      this.lastSeg = s.i
      this.emit('seg', s)
    }
  }

  get light() {
    if (this.t < this.nukeUntil) return 'green'
    const s = segAt(this.segs, this.t)
    return s ? LIGHT[s.type] : 'red'
  }

  // Server numbers: { t, gas, sus, coins, raw, combo, peak, smell, gum, shoe, f, c }
  sync(m, snap = false) {
    const p = this.p
    if (typeof m.t === 'number') {
      const d = m.t + 0.03 - this.t
      this.t += Math.abs(d) > 0.4 || snap ? d : d * 0.12
    }
    const k = snap ? 1 : p.farting || m.f ? 0.12 : 0.4
    p.gas += (m.gas - p.gas) * (Math.abs(m.gas - p.gas) > 22 ? 0.7 : k)
    p.sus += (m.sus - p.sus) * (Math.abs(m.sus - p.sus) > 20 ? 0.7 : k)
    p.smell += (m.smell - p.smell) * 0.5
    if (!p.farting && !m.f) {
      p.coins = m.coins
      p.raw = m.raw
      p.combo = m.combo
    }
    p.gumT = m.gum
    p.shoeT = m.shoe
    p.peak = Math.max(m.peak, 0)
    if (m.c) this.over = true
  }

  get left() {
    return this.mode === 'endless' ? Math.max(0, this.t) : Math.min(this.R.duration, this.R.duration - this.t)
  }
}
export { ROOM }
