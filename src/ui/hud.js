// The in-round HUD, short-lived texts, speech bubbles, name tags and flying coins. Everything that
// changes every frame is a transform or an opacity; text is only written when it differs.
import { Vector3 } from 'three'
import { ITEMS, TROLLS } from '../shared/balance.js'
import { clockText, fmt, h } from './dom.js'
import { icon } from './icons.js'

const LIGHT_ICON = { green: 'check', yellow: 'warn', red: 'alert' }
const SLOTS = ['spray', 'gum', 'shoe', 'nuke', 'troll']
const v = new Vector3()

export class Hud {
  constructor(root, { camera, onItem, onTroll, onGift }) {
    this.root = root
    this.camera = camera
    this.on = { onItem, onTroll, onGift }
    root.append(
      h('<div id="haze"></div>'), h('<div id="danger"></div>'), h('<div id="flash"></div>'),
      (this.world = h('<div id="world"></div>')),
      (this.el = h(`<div id="hud" class="hide">
        <div class="timer box">${icon('clock')}<b>0:00</b></div>
        <div class="under"></div>
        <div class="right">
          <div class="row"><div class="coins box">${icon('coin')}<b>0</b></div><button class="giftbox box" aria-label="Online gift">${icon('gift')}<b>0:00</b></button></div>
          <div class="quest box"><i></i><span></span><em></em></div>
        </div>
        <div class="bl">
          <div class="keyhint box"><div class="key">F</div><span>TAP = quiet fart &nbsp; HOLD = LOUD fart</span></div>
          <div class="main" style="position:relative"><div class="combo ol"></div>
            <div class="light"><div>${icon('check')}</div></div>
            <div class="bars">
              <div class="bar susbar"><div class="cap">${icon('lens')}</div><div class="track"><i></i><b class="ol">0%</b></div></div>
              <div class="bar gasbar"><div class="cap">${icon('gas')}</div><div class="track"><i></i><b class="ol">0%</b></div></div>
            </div>
          </div>
        </div>
        <div class="hotbar">${SLOTS.map((id, i) => `<button class="slot ${id}" data-id="${id}" aria-label="${ITEMS[id]?.name ?? 'Trolls'}">${icon(id)}<i class="cd"></i><span class="ol">${id === 'troll' ? 'TROLLS' : id.toUpperCase()}</span><em class="key num" style="font-style:normal">${i + 1}</em>${id === 'troll' ? '' : '<em class="cnt ol" style="font-style:normal">0</em>'}</button>`).join('')}</div>
        <button class="fartbtn" aria-label="Fart">${icon('gas')}<small class="ol">HOLD</small><i class="ring"></i></button>
      </div>`)),
      (this.fxl = h('<div id="moments"></div>')),
    )
    const q = (s) => this.el.querySelector(s)
    this.$ = {
      haze: root.querySelector('#haze'), danger: root.querySelector('#danger'), flash: root.querySelector('#flash'),
      timer: q('.timer'), time: q('.timer b'), under: q('.under'), coins: q('.coins'), coinN: q('.coins b'), gift: q('.giftbox'), giftN: q('.giftbox b'),
      quest: q('.quest'), questI: q('.quest i'), questT: q('.quest span'), questR: q('.quest em'), light: q('.light'), lightI: q('.light > div'),
      sus: q('.susbar'), susI: q('.susbar i'), susN: q('.susbar b'), gas: q('.gasbar'), gasI: q('.gasbar i'), gasN: q('.gasbar b'),
      combo: q('.combo'), fart: q('.fartbtn'), hint: q('.keyhint'), hotbar: q('.hotbar'),
    }
    this.last = {}
    this.slots = Object.fromEntries([...this.el.querySelectorAll('.slot')].map((s) => [s.dataset.id, s]))
    for (const id of SLOTS) this.slots[id].addEventListener('click', () => this.press(id))
    this.$.gift.addEventListener('click', () => this.on.onGift())
    // Pools.
    this.bubbles = Array.from({ length: 5 }, () => ({ el: this.world.appendChild(h('<div class="bubble"></div>')), t: 0, p: null }))
    this.tags = Array.from({ length: 3 }, () => ({ el: this.world.appendChild(h('<div class="tag"></div>')), a: null }))
    this.pops = Array.from({ length: 8 }, () => ({ el: this.fxl.appendChild(h('<div class="pop ol"></div>')), t: 0 }))
    this.flies = Array.from({ length: 14 }, () => ({ el: this.fxl.appendChild(h(`<div class="fly">${icon('coin')}</div>`)), t: 1 }))
    this.hazeV = 0
    this.flashV = 0
    for (const k of ['haze', 'danger', 'flash']) this.$[k].style.display = 'none'
    this.cds = {}
  }

  show(on) {
    this.el.classList.toggle('hide', !on)
    if (on) return
    this.hazeV = 0
    for (const k of ['danger', 'haze']) (this.$[k].style.display = 'none', delete this.last[k])
  }
  set(key, value, fn) {
    if (this.last[key] === value) return
    this.last[key] = value
    fn(value)
  }
  press(id) {
    if (id !== 'troll') return this.on.onItem(id)
    if (this.trollMenu) return this.closeTrolls()
    this.trollMenu = h(`<div class="trolls">${TROLLS.list.map((t) => `<button class="btn pink" data-t="${t.id}"><span>${t.name}</span></button>`).join('')}</div>`)
    this.trollMenu.addEventListener('click', (e) => {
      const b = e.target.closest('[data-t]')
      if (b) (e.stopPropagation(), this.on.onTroll(b.dataset.t), this.closeTrolls())
    })
    this.$.hotbar.append(this.trollMenu)
  }
  closeTrolls() {
    this.trollMenu?.remove()
    this.trollMenu = null
  }

  // Per frame. s: { t, left, light, gas, sus, coins, combo, gumT, shoeT, blow }
  update(dt, s) {
    const $ = this.$
    const secs = Math.max(0, Math.ceil(s.left))
    this.set('time', secs, (n) => {
      $.time.textContent = clockText(n)
      $.timer.classList.toggle('end', !s.endless && n <= 10)
      if (n <= 10 && !s.endless) ($.timer.classList.remove('tock'), void $.timer.offsetWidth, $.timer.classList.add('tock'))
    })
    this.set('light', s.light, (l) => {
      $.light.className = `light ${l} beat`
      $.lightI.innerHTML = icon(LIGHT_ICON[l])
      setTimeout(() => $.light.classList.remove('beat'), 250)
    })
    this.set('gasN', Math.round(s.gas), (n) => {
      $.gasN.textContent = `${n}%`
      $.gas.classList.toggle('y', n >= 50 && n < 80)
      $.gas.classList.toggle('r', n >= 80)
    })
    $.gasI.style.transform = `scaleX(${(s.gas / 100).toFixed(3)})`
    this.set('susN', Math.round(s.sus), (n) => ($.susN.textContent = `${n}%`))
    $.susI.style.transform = `scaleX(${(s.sus / 100).toFixed(3)})`
    this.set('coins', Math.round(s.coins), (n) => ($.coinN.textContent = fmt(n)))
    this.set('combo', Math.floor(s.combo), (n) => {
      $.combo.textContent = n >= 2 ? `COMBO x${n}` : ''
      if (n >= 2) ($.combo.style.animation = 'none', void $.combo.offsetWidth, ($.combo.style.animation = 'pop .3s'))
    })
    // Red edges: heartbeat with a full belly, solid when nearly caught.
    const beat = s.gas > 78 ? ((s.gas - 78) / 22) * (0.35 + 0.35 * Math.max(0, Math.sin(performance.now() / 95))) : 0
    const susp = Math.max(0, (s.sus - 45) / 55) * 0.8
    this.set('danger', Math.round(Math.max(beat, susp) * 50) / 50, (n) => (($.danger.style.opacity = n), ($.danger.style.display = n ? '' : 'none')))
    this.hazeV = Math.max(0, this.hazeV - dt * 0.32)
    this.set('haze', Math.round(Math.min(0.62, this.hazeV) * 50) / 50, (n) => (($.haze.style.opacity = n), ($.haze.style.display = n ? '' : 'none')))
    this.set('gum', s.gumT > 0, (n) => this.slots.gum.classList.toggle('on', n))
    this.set('shoe', s.shoeT > 0, (n) => this.slots.shoe.classList.toggle('on', n))
  }

  // Always, also in menus: bubbles, tags, popups, flying coins.
  frame(dt) {
    if (this.flashV > 0) {
      this.flashV = Math.max(0, this.flashV - dt * 3)
      this.$.flash.style.opacity = this.flashV
      this.$.flash.style.display = this.flashV ? '' : 'none'
    }
    for (const b of this.bubbles) {
      if (b.t <= 0) continue
      b.t -= dt
      if (b.t <= 0) {
        b.el.style.opacity = 0
        b.p = null
        continue
      }
      this.pin(b.el, b.p, 0.36, true)
    }
    for (const t of this.tags) if (t.a) this.pin(t.el, t.a, 0.12, false)
    for (const p of this.pops) {
      if (p.t <= 0) continue
      p.t -= dt
      const k = 1 - p.t / p.max
      p.el.style.transform = `translate(-50%, -50%) translate(${p.x}px, ${p.y - k * 58}px) scale(${1 + 0.5 * Math.max(0, 0.18 - k) * 5})`
      p.el.style.opacity = p.t <= 0 ? 0 : Math.min(1, p.t * 3)
    }
    for (const f of this.flies) {
      if (f.t >= 1) continue
      if ((f.wait -= dt) > 0) continue
      f.t = Math.min(1, f.t + dt / 0.55)
      const k = f.t * f.t
      const x = f.x + (f.tx - f.x) * k + Math.sin(f.t * Math.PI) * f.bx
      const y = f.y + (f.ty - f.y) * k + Math.sin(f.t * Math.PI) * f.by
      f.el.style.transform = `translate(${x - 15}px, ${y - 15}px) scale(${1.1 - 0.35 * f.t})`
      f.el.style.opacity = f.t >= 1 ? 0 : 1
      if (f.t >= 1) {
        const c = this.$.coins
        c.classList.remove('bump')
        void c.offsetWidth
        c.classList.add('bump')
        f.done?.()
      }
    }
    for (const id in this.cds) {
      const c = this.cds[id]
      c.t = Math.max(0, c.t - dt)
      this.slots[id].querySelector('.cd').style.transform = `scaleY(${(c.t / c.max).toFixed(3)})`
      if (!c.t) delete this.cds[id]
    }
  }

  // Sticks an element above a person's head; off-screen ones slide along the edge.
  pin(el, p, lift, clampIn) {
    const pos = p.root.position
    v.set(pos.x, pos.y + (p.headY ?? (p.sit ? 1.36 : 1.68)) * (p.root.scale.y || 1) + lift, pos.z).project(this.camera)
    const W = window.innerWidth
    const H = window.innerHeight
    let x = (v.x * 0.5 + 0.5) * W
    let y = (-v.y * 0.5 + 0.5) * H
    const behind = v.z > 1
    if (behind && !clampIn) return void (el.style.opacity = 0)
    if (clampIn) {
      if (behind) (x = W - x, y = H * 0.4)
      const w = el.offsetWidth / 2 + 8
      x = Math.max(w, Math.min(W - w, x))
      y = Math.max(H * (H > W ? 0.32 : H < 500 ? 0.12 : 0.25) + el.offsetHeight, Math.min(H * 0.62, y))
    }
    el.style.opacity = 1
    el.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
  }

  bubble(p, text, seconds, big) {
    let b = this.bubbles.find((x) => x.p === p) ?? this.bubbles.find((x) => x.t <= 0) ?? this.bubbles.reduce((a, x) => (x.t < a.t ? x : a))
    b.p = p
    b.t = seconds
    b.el.textContent = text
    b.el.classList.toggle('watcher', !!big)
    b.el.style.animation = 'none'
    void b.el.offsetWidth
  }
  tag(i, avatar, name) {
    this.tags[i].a = avatar
    this.tags[i].el.textContent = name ?? ''
    if (!avatar) this.tags[i].el.style.opacity = 0
  }

  // One big line at a time, gone in a moment.
  big(text, { color = '#ffffff', ms = 1300, size = 1 } = {}) {
    this.bigEl?.remove()
    const el = (this.bigEl = h(`<div class="big ol${text.length > 34 ? ' wrap' : ''}"></div>`))
    el.textContent = text
    el.style.color = color
    if (size !== 1) el.style.fontSize = `calc(clamp(20px, 4vw, 54px) * ${size})`
    this.fxl.append(el)
    setTimeout(() => el.classList.add('out'), ms)
    setTimeout(() => el.remove(), ms + 320)
  }
  count(text) {
    const el = h(`<div class="count ol ${text === 'GO!' ? 'go' : ''}">${text}</div>`)
    this.fxl.append(el)
    setTimeout(() => el.remove(), 900)
  }
  pop(text, color = '#ffd23c', x = window.innerWidth / 2, y = window.innerHeight * 0.6, size = 1) {
    const p = this.pops.reduce((a, b) => (b.t < a.t ? b : a))
    p.el.textContent = text
    p.el.style.color = color
    p.el.style.fontSize = size === 1 ? '' : `calc(clamp(17px, 2.2vw, 30px) * ${size})`
    p.x = x + (Math.random() - 0.5) * 60
    p.y = y
    p.t = p.max = 1.1
  }
  coinsFly(n, x = window.innerWidth / 2, y = window.innerHeight * 0.72, target = this.$.coins, onEach) {
    const r = target.getBoundingClientRect()
    let i = 0
    for (const f of this.flies) {
      if (i >= n) break
      if (f.t < 1) continue
      Object.assign(f, { t: 0, wait: i * 0.045, x: x + (Math.random() - 0.5) * 90, y: y + (Math.random() - 0.5) * 40, tx: r.left + 24, ty: r.top + r.height / 2, bx: (Math.random() - 0.5) * 240, by: -Math.random() * 130, done: onEach })
      i++
    }
  }
  haze(v2, color) {
    this.hazeV = Math.min(0.75, Math.max(this.hazeV, this.hazeV + v2))
    if (color) this.set('hazeC', color, (c) => this.$.haze.style.setProperty('--haze', c))
  }
  flash(v2 = 0.6, color = '#fff') {
    this.flashV = v2
    this.$.flash.style.background = color
  }

  items(inv, nukePrice) {
    for (const id of ['spray', 'gum', 'shoe', 'nuke']) this.set(`inv${id}`, `${inv[id]}|${id === 'nuke' ? nukePrice : ''}`, () => {
      const c = this.slots[id].querySelector('.cnt')
      const n = inv[id]
      if (id === 'nuke' && !n) c.innerHTML = `${icon('coin')}${fmt(nukePrice)}`
      else c.textContent = n
      this.slots[id].classList.toggle('empty', !n && id !== 'nuke')
    })
  }
  cooldown(id, seconds) {
    this.cds[id] = { t: seconds, max: seconds }
  }
  quest(q, done) {
    const $ = this.$
    $.quest.classList.toggle('done', !!done)
    $.questT.textContent = done ? 'QUEST DONE!' : `${q.name}  ${q.n}/${q.need}`
    $.questR.textContent = `+${fmt(done ? done.coins : q.reward)}`
    $.questI.style.width = `${(q.n / q.need) * 100}%`
  }
  gift(left) {
    this.set('gift', Math.ceil(left), (n) => {
      this.$.giftN.textContent = n > 0 ? clockText(n) : 'OPEN'
      this.$.gift.classList.toggle('ready', n <= 0)
    })
  }
  under(html) {
    this.$.under.innerHTML = html
    this.$.under.style.opacity = html ? 1 : 0
  }
  next(name) {
    this.under(`<div class="nexttag">NEXT: ${name}</div>`)
  }
  almost(name, emoji) {
    this.under(`<div class="almost"><div style="font-size:3em;line-height:1">${emoji}</div><div><small>ALMOST UNLOCKED!</small><b>${name}</b></div></div>`)
  }
}
