// The first round is scripted: keep holding -> hold F -> relief -> she turned around -> suspicion ->
// spray. It drives the same HUD and the same scene as a real round, with its own little state.
import { h } from '../ui/dom.js'
import { icon } from '../ui/icons.js'

const seg = (i, type, ev = null, trap = null) => ({ i, type, ev, trap, who: 0, cover: type === 'cover' ? 1 : 0, t0: 0 })

export class Tutorial {
  // game: { hud, view, touch, bindButton, onEvent(type, data), camera }
  constructor(game, done) {
    this.g = game
    this.done = done
    this.p = { gas: 14, max: 100, sus: 0, coins: 0, combo: 0, gumT: 0, shoeT: 0, farting: false, loudness: 0, fartT: 0, smell: 0, want: false }
    this.light = 'green'
    this.left = 35
    this.t = 0
    this.tutorial = true
    this.el = h('<div id="tut"><div class="hole none"></div></div>')
    game.root.append(this.el)
    this.hole = this.el.firstElementChild
    this.step = ''
    this.go('hold')
  }

  want(on) {
    this.p.want = on
  }
  say(text) {
    this.hint?.remove()
    this.hint = text ? h('<div class="hint ol"></div>') : null
    if (text) {
      this.hint.textContent = text
      this.el.append(this.hint)
    }
  }
  // Lights up one element (or a point in the scene) and dims the rest.
  spot(target, point = true) {
    this.target = target
    this.pointer?.remove()
    this.pointer = target && point ? h(`<div class="point">${icon('hand')}</div>`) : null
    if (this.pointer) this.el.append(this.pointer)
    this.place()
  }
  place() {
    const t = this.target
    if (!t) {
      this.hole.className = 'hole none'
      this.hole.style.cssText = this.dim ? 'left:50%;top:-30px;width:0;height:0' : 'display:none'
      return
    }
    const r = t instanceof Element ? t.getBoundingClientRect() : t()
    this.hole.className = 'hole'
    this.hole.style.cssText = `left:${r.left - 8}px;top:${r.top - 8}px;width:${r.width + 16}px;height:${r.height + 16}px`
    if (this.pointer) this.pointer.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top - 12}px`
  }
  watcherRect() {
    const w = this.g.view.watcher.root.position.clone()
    const top = w.clone().setY(1.95).project(this.g.camera)
    const bot = w.clone().setY(0).project(this.g.camera)
    const H = window.innerHeight
    const y0 = (-top.y * 0.5 + 0.5) * H
    const y1 = (-bot.y * 0.5 + 0.5) * H
    const hh = y1 - y0
    return { left: (top.x * 0.5 + 0.5) * window.innerWidth - hh * 0.3, top: y0, width: hh * 0.6, height: hh }
  }

  go(step) {
    this.step = step
    this.st = 0
    const { hud, view } = this.g
    if (step === 'hold') {
      this.dim = false
      view.onSeg(seg(1, 'tell', 'board'))
      view.onSeg(seg(2, 'cover', 'board'))
      this.say('Keep holding...')
      this.spot(null)
    } else if (step === 'rip') {
      this.dim = true
      this.say("Nobody's looking. Let it RIP!")
      const touch = this.g.touch()
      if (touch) this.spot(hud.$.fart)
      else {
        this.card = h('<div class="holdcard"><span class="ol">HOLD</span> <span class="key">F</span><small class="ol">(or hold left click)</small></div>')
        this.el.append(this.card)
        this.g.bindButton(this.card)
        this.spot(null)
      }
    } else if (step === 'relief') {
      this.card?.remove()
      this.dim = false
      this.spot(null)
      this.say('Ahhhh... sweet relief.')
    } else if (step === 'again') this.say('...but it always comes back.')
    else if (step === 'turned') {
      this.light = 'red'
      this.dim = true
      view.onSeg(seg(3, 'danger', null, 'turn'))
      this.g.onEvent('spotted')
      this.say('UH OH! The teacher turned around!')
      this.spot(() => this.watcherRect())
    } else if (step === 'oops') {
      this.p.farting = true
      this.p.loudness = 1
      this.g.onEvent('fart', { loud: true, blow: true })
    } else if (step === 'suspicion') {
      this.p.farting = false
      this.g.onEvent('fartEnd', { loud: true, pct: 22, coins: 0, hidden: false, quietUi: true })
      this.say("SUSPICION! If it fills up... you're CAUGHT!")
      this.spot(hud.$.sus)
    } else if (step === 'spray') {
      this.say(this.g.touch() ? 'Quick! Use your SPRAY!' : 'Quick! Press 1 for your SPRAY!')
      this.spot(hud.slots.spray)
    } else if (step === 'fresh') {
      this.dim = false
      this.spot(null)
      this.say('Phew... smells like roses. Nobody knows a thing.')
      this.light = 'green'
    } else if (step === 'rule') {
      view.onSeg(seg(4, 'cover', 'cough'))
      this.g.onEvent('cough')
      this.say('Quiet taps when nobody looks. LOUD ones when it is noisy!')
    } else if (step === 'end') this.finish()
  }

  item(id) {
    if (this.step !== 'spray' || id !== 'spray') return
    this.p.sus = 0
    this.g.onEvent('item', { item: 'spray' })
    this.go('fresh')
  }

  tick(dt) {
    const p = this.p
    this.t += dt
    this.st += dt
    const s = this.step
    if (s === 'hold') {
      p.gas = Math.min(89, p.gas + dt * 22)
      if (p.gas >= 89) this.go('rip')
    } else if (s === 'rip') {
      if (p.want && !p.farting) {
        p.farting = true
        p.fartT = 0
        this.g.onEvent('fart', { loud: false })
      }
      if (p.farting) {
        p.fartT += dt
        if (p.fartT > 0.22 && !p.loudness) this.g.onEvent('loud')
        p.loudness = p.fartT > 0.22 ? Math.min(1, 0.4 + p.fartT * 0.6) : 0
        p.gas = Math.max(0, p.gas - dt * 48)
        if (!p.want || p.gas <= 0) {
          p.farting = false
          p.loudness = 0
          this.g.onEvent('fartEnd', { loud: true, pct: 45, coins: 0, hidden: true, quietUi: p.gas > 0 })
        }
      }
      if (p.gas <= 0) this.go('relief')
    } else if (s === 'relief' && this.st > 1.9) this.go('again')
    else if (s === 'again') {
      p.gas = Math.min(73, p.gas + dt * 30)
      if (p.gas >= 73) this.go('turned')
    } else if (s === 'turned' && this.st > 2.6) this.go('oops')
    else if (s === 'oops') {
      p.gas = Math.max(51, p.gas - dt * 34)
      p.sus = Math.min(56, p.sus + dt * 95)
      if (this.st > 0.8) this.go('suspicion')
    } else if (s === 'suspicion' && this.st > 3) this.go('spray')
    else if (s === 'fresh' && this.st > 2.8) this.go('rule')
    else if (s === 'rule' && this.st > 3.6) this.go('end')
    if (this.target) this.place()
  }

  finish() {
    this.destroy()
    this.done()
  }
  destroy() {
    this.el.remove()
  }
}
