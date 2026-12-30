// Ties everything together: which screen is up, the running round, the camera, and what every rule
// event looks, sounds and feels like.
import { Vector3 } from 'three'
import { CAMERA, COARSE_POINTER } from '../config.js'
import * as audio from '../engine/audio.js'
import { deskItem } from '../engine/deskitems.js'
import { Hands } from '../engine/hands.js'
import { disposeTree } from '../engine/kit.js'
import { SceneView } from '../scenes/base.js'
import { loadScene } from '../scenes/index.js'
import { COSMETICS, itemPrice } from '../shared/balance.js'
import { chapterNow, frontier, lockOf } from '../shared/profile.js'
import { sceneAt, SCENES } from '../shared/scenes.js'
import { Hud } from '../ui/hud.js'
import { h } from '../ui/dom.js'
import { EMOJI, Windows, menuHtml } from '../ui/windows.js'
import { installInput } from './input.js'
import { Predict } from './predict.js'
import { Tutorial } from './tutorial.js'
import { Videos } from './videos.js'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const UI_SOUNDS = ['tick', 'press', 'open', 'close', 'deny', 'coin', 'coins', 'buy', 'levelup', 'star', 'perfect', 'close_call', 'combo', 'count', 'go', 'win', 'lose', 'caught', 'spotted', 'tell', 'turnback', 'heart', 'spray', 'chew', 'throw', 'gasp', 'bodyfall', 'squeak', 'party', 'nuke', 'pop', 'rumbletum']
const pick = (l) => l[Math.floor(Math.random() * l.length)]
const tmp = new Vector3()

export class Game {
  // platform: Bloxity hooks (see bloxity.js); all optional.
  constructor({ stage, session, platform = {} }) {
    this.stage = stage
    this.session = session
    this.platform = platform
    this.root = document.getElementById('ui')
    this.camera = stage.camera
    this.profile = null
    this.round = null // Predict or Tutorial
    this.view = null
    this.screen = 'boot'
    this.sens = 1
    this.look = { yaw: 0, pitch: -0.06, ty: 0, tp: -0.06 }
    this.t = 0
    this.guests = new Map() // id -> { info, avatar }
    this.paused = false
    this.knobs = {}
    this.profileReady = new Promise((r) => (this.onProfile = r))

    this.hud = new Hud(this.root, {
      camera: this.camera,
      onItem: (id) => this.item(id),
      onTroll: (id) => this.session.send('troll', { id }),
      onGift: () => this.gift(),
    })
    this.win = new Windows(this.root, this)
    this.videos = new Videos(this, platform.videos)
    this.hands = new Hands()
    stage.scene.add(this.hands.root)
    this.input = installInput(stage.renderer.domElement, {
      fart: (on) => this.fart(on),
      look: {
        set: (x, y) => {
          this.look.ty = -x * CAMERA.mouseYaw * clamp(this.sens, 0.4, 1.6)
          this.look.tp = -0.06 - y * CAMERA.mousePitch
        },
        drag: (dx, dy) => {
          this.look.ty = clamp(this.look.ty + dx * this.sens, -CAMERA.yaw, CAMERA.yaw)
          this.look.tp = clamp(this.look.tp + dy * this.sens, -CAMERA.pitchDown, CAMERA.pitchUp)
        },
      },
      key: (n) => (n === 5 ? this.screen === 'round' && this.hud.press('troll') : this.item(['spray', 'gum', 'shoe', 'nuke'][n - 1])),
      escape: () => (this.win.el && this.win.closable ? this.win.close() : this.platform.showMenu?.()),
    })
    this.input.bindButton(this.hud.$.fart)
    document.addEventListener('visibilitychange', () => this.hold())
    this.listen()
  }

  sound(id, o) {
    audio.play(id, o)
  }

  // --- Server messages ---------------------------------------------------------------------------------
  listen() {
    const s = this.session
    s.on('profile', (p) => {
      const first = !this.profile
      this.profile = p
      this.profileAt = performance.now()
      this.giftLeft = p.gift.left
      this.applyLooks()
      this.hud.items(p.inv, itemPrice('nuke', chapterNow(p)))
      this.hud.quest(p.questView)
      this.win.refresh()
      if (this.screen === 'menu') this.drawMenu()
      if (first) this.onProfile?.()
    })
    s.on('acted', (r) => this.acted(r))
    s.on('inst', (i) => this.startRound(i))
    s.on('seg', (x) => this.round?.seg?.(x))
    s.on('me', (m) => this.round?.sync?.(m))
    s.on('seat', (p) => this.guestIn(p))
    s.on('gone', ({ id }) => this.guestOut(id))
    s.on('pfart', (m) => m.from !== this.myId && this.remoteFart(m))
    s.on('item', (m) => this.itemUsed(m))
    s.on('nuke', (m) => this.nuked(m))
    s.on('troll', (m) => this.trolled(m))
    s.on('emote', (m) => this.guests.get(m.from)?.avatar?.emote?.(m.id))
    s.on('caught', () => this.caught())
    s.on('pcaught', ({ from }) => {
      const g = this.guests.get(from)
      if (g) (g.avatar?.act?.('shocked', 4), this.hud.pop(`${g.info.name} got caught!`, '#ff8a9a', undefined, window.innerHeight * 0.3))
    })
    s.on('revive', ({ from }) => from === this.myId && this.revived())
    s.on('result', (r) => this.finished(r))
    s.on('quest', (q) => {
      this.hud.quest({ n: 1, need: 1 }, q)
      this.sound('levelup')
      this.hud.coinsFly(5, window.innerWidth - 140, 130)
      clearTimeout(this.questT)
      this.questT = setTimeout(() => this.profile && this.hud.quest(this.profile.questView), 2600)
    })
    s.on('questn', ({ n }) => {
      this.profile.questView.n = n
      this.hud.quest(this.profile.questView)
    })
    s.on('denied', (d) => {
      this.sound('deny')
      const why = d.reason === 'empty' ? 'None left! Buy more in the shop.' : d.reason === 'coins' ? 'Not enough coins!' : d.reason === 'cooldown' ? `Ready in ${Math.ceil(d.left)} s` : d.reason === 'locked' ? 'Still locked!' : 'Not now!'
      this.toast(why)
      if (d.reason === 'locked') this.toMenu()
    })
    s.on('notice', (n) => this.toast(n.text))
    s.on('knobs', (k) => this.setKnobs(k))
    s.on('videoOk', (d) => this.videos.counted(d))
    s.on('videoNo', () => this.videos.refused())
    s.on('reviveNo', (d) => {
      if (d?.owed) return this.toast('Saved! Your next revive is free.')
      this.win.el?.classList.remove('hide')
      this.toast('That video did not count. Try again!')
    })
  }

  // --- Connection and platform -----------------------------------------------------------------------
  hello(h) {
    this.videos.fromServer = h.video ?? null
    this.videos.refresh()
    this.holding = false // a new connection starts unheld
    setTimeout(() => this.hold())
    this.setKnobs(h)
    if (this.rejoined && this.screen !== 'boot') this.toMenu() // a fresh room: the old round is gone
  }
  // From local practice to the real server: its profile counts from now on.
  switched(old) {
    if (old?.tut && !this.profile.tut) this.act({ do: 'tut' })
    this.toMenu()
    this.toast('Connected! Your progress is saved from now on.')
    if (this.profile.offline > 0) this.win.offline()
  }
  netState(st) {
    if (this.session.practice) return
    if (st === 'lost') this.lostEl ??= this.root.appendChild(h('<div class="toast" style="top:auto;bottom:34%">Reconnecting...</div>'))
    else if (st !== 'retry') (this.lostEl?.remove(), (this.lostEl = null))
    if (st === 'lost') this.rejoined = true
    if (st === 'back' || st === 'new') this.rejoined = false
    if (st === 'offline') {
      this.toast('No connection. Playing offline: nothing is saved.')
      this.session.goLocal('You', structuredClone(this.profile))
      this.toMenu()
    } else if (st === 'kicked') this.root.append(h('<div class="veil" style="z-index:50"><div class="win results"><header style="--h:linear-gradient(135deg,#8ab4ff,#5a3ae0)"><h2 class="ol">Playing elsewhere</h2></header><div class="body"><p style="font:600 17px Fredoka;text-align:center">This account is open in another window.</p><button class="btn lime" onclick="location.reload()"><span>PLAY HERE</span></button></div></div></div>'))
  }
  setKnobs(k) {
    this.knobs = k.values ?? {}
    this.stage.setKnobs(this.knobs)
  }
  setPaused(on) {
    this.paused = on
    if (on) this.input.release()
    this.hold()
  }
  videoDone(name, given, n, need) {
    const y = window.innerHeight * 0.3
    if (!given) return this.sound('coin'), this.toast(`${name}: ${n}/${need} videos`)
    this.sound('levelup')
    this.hud.pop('YOURS!', '#ffd23c', undefined, y, 1.6)
    this.stage.fx.confetti(this.front(1.6), 26)
    this.toast(`You got: ${name}!`)
  }
  // Tells the server to keep me safe while an ad covers the game or the tab is hidden.
  hold() {
    const on = this.paused || document.hidden
    if (on === this.holding) return
    this.holding = on
    this.session.send('hold', { on })
  }
  emote(id) {
    if (this.screen === 'round' || this.screen === 'results') this.session.send('emote', { id })
  }
  // Chat bubbles over the heads of the players in my instance.
  chat(m, text, seconds) {
    if (m.isLocalPlayer) return
    const id = String(m.userId).replace(/^legion_/, '')
    for (const g of this.guests.values()) if (g.avatar && g.info.uid === id) this.hud.bubble(g.avatar, text, seconds)
  }

  get myId() {
    return this.session.net?.id ?? 'me'
  }

  acted(r) {
    if (!r.ok) {
      if (r.do !== 'tut') (this.sound('deny'), this.toast(r.reason === 'coins' ? 'Not enough coins!' : r.reason === 'max' ? 'Already at the maximum!' : 'Not yet!'))
      return
    }
    const x = window.innerWidth / 2
    const y = window.innerHeight / 2
    if (r.do === 'upgrade') (this.sound('levelup'), this.hud.pop(`LEVEL ${r.level}!`, '#9dff5a', x, y, 1.6), this.hud.flash(0.25))
    else if (r.do === 'item') (this.sound('buy'), this.hud.pop('+1', '#7ad0ff', x, y, 1.5))
    else if (r.do === 'cosmetic') (this.sound(r.bought ? 'levelup' : 'press'), r.bought && (this.hud.pop('NEW!', '#ffd23c', x, y, 1.8), this.stage.fx.confetti(this.front(1.6), 26)))
    else if (r.do === 'gift' || r.do === 'daily' || r.do === 'offline') {
      this.sound('coins')
      this.hud.pop(`+${Math.round(r.coins).toLocaleString('en-US')}`, '#ffd23c', x, y, 2)
      this.hud.coinsFly(12, x, y, this.purseEl())
      if (r.item) this.toast(`Gift: coins and a ${r.item}!`)
      this.stage.fx.confetti(this.front(1.6), 24)
      if (r.do === 'gift') this.sound('party')
    }
  }
  purseEl() {
    return this.root.querySelector('.veil .purse') ?? this.root.querySelector('#menu .purse') ?? this.hud.$.coins
  }

  // --- Screens ----------------------------------------------------------------------------------------------
  async boot() {
    audio.preload(UI_SOUNDS)
    const p = this.profile
    if (!p.tut) {
      await this.showScene('exam', 0)
      this.startTutorial()
    } else {
      await this.showScene(SCENES[frontier(p) - 1].id, 0)
      this.toMenu()
      if (p.offline > 0) this.win.offline()
      else if (p.daily.day > p.daily.claimed.length) this.win.daily()
    }
    this.afterBoot?.()
  }

  startTutorial() {
    this.screen = 'round'
    this.platform.screen?.('gameplay')
    this.platform.gameplay?.(true)
    this.menu(false)
    this.hud.show(true)
    this.hud.under('')
    audio.setMusic(this.view.data.mood)
    this.round = new Tutorial({
      root: this.root, hud: this.hud, view: this.view, camera: this.camera, touch: () => this.input.state.touch, bindButton: (el) => this.input.bindButton(el),
      onEvent: (t, d) => this.event(t, d ?? {}),
    }, () => {
      this.round = null
      this.session.send('act', { do: 'tut' })
      this.play(1, 'normal')
    })
  }

  toMenu() {
    this.videos.closePopup()
    this.death = null
    this.platform.deathHide?.()
    this.asked = (this.asked ?? 0) + 1
    this.pendingInst = null
    this.session.send('quit')
    this.round?.destroy?.()
    this.round = null
    this.endFart()
    this.screen = 'menu'
    this.live?.fade()
    audio.setHush(1)
    audio.setMusic('menu')
    this.hud.show(false)
    this.win.close(true)
    this.hands.set('hide', 999)
    this.platform.gameplay?.(false)
    this.platform.screen?.('menu')
    this.drawMenu()
  }
  menu(on) {
    this.menuEl?.remove()
    this.menuEl = null
    if (!on) return
    this.menuEl = h(menuHtml(this.profile, this.giftReady(), (this.shownVideos = this.videos.items.length > 0)))
    this.menuEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-m]')
      if (!b) return
      this.sound('press', { gain: 0.6 })
      const m = b.dataset.m
      if (m === 'play') this.play(frontier(this.profile), 'normal')
      else if (m === 'gift') this.gift()
      else if (m === 'videos') this.videos.open()
      else if (m === 'endless') this.play(frontier(this.profile), 'endless')
      else this.win[m]()
    })
    this.root.insertBefore(this.menuEl, this.win.el?.parentNode === this.root ? this.win.el : null)
  }
  drawMenu() {
    this.menu(true)
  }

  play(n, mode = 'normal') {
    const lock = lockOf(this.profile, n, mode)
    if (lock) return this.toast('Still locked!')
    this.sound('press', { gain: 0.6 })
    this.videos.closePopup()
    this.win.close(true)
    this.last = { n, mode }
    // The room may still be loading: ask for the round only when it can be shown.
    this.loading = sceneAt(n).id
    const ask = (this.asked = (this.asked ?? 0) + 1)
    this.showScene(this.loading, this.view?.mySeat ?? 0).then(() => ask === this.asked && this.session.send('play', { scene: n, mode }))
  }

  act(msg) {
    this.session.send('act', msg)
  }
  gift() {
    if (this.giftReady()) this.act({ do: 'gift' })
    else this.toast('Your next gift is on its way!')
  }
  giftReady() {
    return this.profile && this.giftLeft - (performance.now() - this.profileAt) / 1000 <= 0
  }

  command(cmd, id) {
    if (cmd === 'watch') this.videos.watch(id)
    else if (cmd === 'home') this.toMenu()
    else if (cmd === 'retry') this.play(this.last.n, this.last.mode)
    else if (cmd === 'next') this.play(this.nextN, 'normal')
    else if (cmd === 'scenes') (this.toMenu(), this.win.scenes())
    else if (cmd === 'upgrade') (this.toMenu(), this.win.shop('upgrades'))
    else if (cmd === 'endless') this.play(this.last?.n ?? 1, 'endless')
    else if (cmd === 'collect') (this.act({ do: 'offline' }), setTimeout(() => (this.win.close(), this.profile.daily.day > this.profile.daily.claimed.length && this.win.daily()), 750))
    else if (cmd === 'giveup') this.giveUp()
    else if (cmd === 'revive') this.tryRevive()
    else if (cmd === 'listen') {
      const c = COSMETICS.sound.find((x) => x.id === id)
      if (c) this.listenTo(c)
    }
  }
  listenTo(style) {
    audio.preloadFarts(style)
    let tries = 0
    const go = () => {
      const f = audio.startFart(style, {})
      if (f) (setTimeout(() => f.loud(), 140), setTimeout(() => f.stop(0), 900))
      else if (tries++ < 15) setTimeout(go, 150)
    }
    setTimeout(go, 250)
  }

  toast(text) {
    this.toastEl?.remove()
    this.toastEl = h('<div class="toast"></div>')
    this.toastEl.textContent = text
    this.root.append(this.toastEl)
    const el = this.toastEl
    setTimeout(() => el.remove(), 2000)
  }

  onWindow(kind) {
    if (this.screen === 'menu') this.platform.screen?.(kind ? 'panel' : 'menu')
  }

  // --- Scenes -------------------------------------------------------------------------------------------------------
  async showScene(id, seat = 0) {
    if (this.view?.def.id === id) return this.view
    const token = (this.sceneToken = (this.sceneToken ?? 0) + 1)
    const def = await loadScene(id)
    if (token !== this.sceneToken) return this.view
    for (const g of this.guests.values()) g.avatar?.root.removeFromParent()
    this.live?.stop()
    this.view?.dispose()
    this.stage.fx.clear()
    this.view = new SceneView(def, this.stage, { bubble: (p, text, s) => this.bubble(p, text, s), sound: (sid, p) => this.sound(sid, { pan: this.panOf(p.root.position), gain: 0.6 }) })
    this.takeSeat(seat)
    audio.trim(UI_SOUNDS)
    audio.preload(this.view.data.covers.map((c) => c.sfx))
    audio.setAmbience(def.amb ?? 'room')
    // Shaders compile while the loading text is still up, not on the first frame of the round.
    this.updateCamera(0, true)
    await this.stage.renderer.compileAsync?.(this.stage.scene, this.camera).catch(() => {})
    return this.view
  }

  takeSeat(i) {
    const s = this.view.sitAt(i)
    this.seat = s
    this.hands.root.position.set(s.x, s.y ?? 0, s.z)
    this.hands.root.rotation.y = s.yaw ?? 0
    this.hands.place({ ...s, eye: s.eye ?? 1.2 })
    this.placeDesk()
    this.look.yaw = 0
  }

  applyLooks() {
    const eq = this.profile.eq
    this.fartStyle = COSMETICS.sound.find((c) => c.id === eq.sound)
    this.cloud = COSMETICS.cloud.find((c) => c.id === eq.cloud)
    audio.preloadFarts(COSMETICS.sound[0])
    audio.preloadFarts(this.fartStyle)
    if (this.deskId !== eq.desk) {
      this.deskId = eq.desk
      this.placeDesk()
    }
  }
  placeDesk() {
    if (this.desk) disposeTree(this.desk)
    this.desk = this.deskId ? deskItem(this.deskId) : null
    if (!this.desk || !this.seat) return
    this.hands.root.add(this.desk)
    this.desk.position.set(-0.34, this.seat.table ?? -9, -(this.seat.reach ?? 0.62) - 0.12)
    if (this.seat.table == null) this.desk.visible = false
  }

  preloadNext(n) {
    const s = SCENES[n]
    if (s) loadScene(s.id).catch(() => {})
  }

  // --- The round ----------------------------------------------------------------------------------------------------------
  async startRound(inst) {
    const data = sceneAt(inst.scene)
    this.pendingInst = inst.key
    await this.showScene(data.id, inst.seat)
    if (this.pendingInst !== inst.key) return
    this.takeSeat(inst.seat)
    this.round?.destroy?.()
    this.round = new Predict(inst, this.profile.up, (t, d) => this.event(t, d))
    this.nextN = null
    this.last = { n: inst.scene, mode: inst.mode }
    this.screen = 'round'
    this.win.close(true)
    this.menu(false)
    this.hud.show(true)
    this.hud.under('')
    this.hud.closeTrolls()
    this.hands.set('idle')
    this.countAt = Math.ceil(-inst.t) + 1
    this.view.fainted = false
    this.view.onSeg({ type: 'danger', who: 0 })
    audio.setHush(1)
    audio.setMusic(data.mood)
    this.shownNext = false
    this.shownAlmost = false
    this.saidLetOut = 0
    for (const id of [...this.guests.keys()]) if (!inst.players.some((p) => p.id === id)) this.guestOut(id)
    for (const p of inst.players) if (p.id !== this.myId) this.guestIn(p)
    this.platform.newRun?.()
    this.platform.gameplay?.(true)
    this.platform.screen?.('gameplay')
    this.preloadNext(inst.scene)
  }

  fart(on) {
    if (this.screen !== 'round' || !this.round || this.paused || (on && this.win.el)) return
    this.round.want(on)
    if (!this.round.tutorial) this.session.send('fart', { on })
  }
  item(id) {
    if (this.screen !== 'round' || !this.round || this.paused || this.win.el) return
    if (this.round.tutorial) return this.round.item(id)
    this.session.send('item', { id })
  }

  // What a rule event feels like. Everything here answers in the same frame.
  event(type, d) {
    const { fx } = this.stage
    const r = this.round
    const p = r?.p
    if (type === 'seg') return this.segment(d)
    if (type === 'fart') {
      this.voice = audio.startFart(this.fartStyle, { blow: d.blow })
      this.puffT = 0
      this.fartN = 0
      fx.bump(d.blow ? 0.85 : 0.16, d.blow ? 5 : 1)
      this.cloudBurst(d.blow ? 1 : 0.2)
      if (d.blow) {
        this.hud.big('BLOWOUT!', { color: '#ff9a3a', size: 1.3 })
        this.vibrate([80, 40, 160])
        this.hud.flash(0.3, '#b8ff5a')
      } else this.vibrate(18)
    } else if (type === 'loud') {
      this.voice?.loud()
      fx.bump(0.4, 3)
      this.vibrate(45)
    } else if (type === 'fartEnd') {
      this.endFart(d.pct)
      fx.bump(Math.min(0.7, d.pct / 90), Math.min(6, d.pct / 12))
      this.cloudBurst(Math.min(1, d.pct / 70))
      if (d.pct > 25) this.hands.set('relief', 0.8)
      if (d.quietUi) return
      const n = Math.max(1, Math.round(d.coins))
      const y = window.innerHeight * 0.62
      if (d.coins >= 0.5) {
        this.hud.pop(`+${n}`, d.hidden ? '#ffd23c' : '#ffb0a0', undefined, y, d.pct > 40 ? 1.5 : 1)
        this.hud.coinsFly(clamp(Math.round(d.pct / 9) + 1, 1, 10), undefined, y + 30, undefined, () => this.sound('coin', { gain: 0.35, rate: 1 + Math.random() * 0.25 }))
      }
      if (d.perfect) (this.hud.big('PERFECT!', { color: '#ffe04a', size: 1.35 }), this.sound('perfect'), this.hud.flash(0.28, '#ffe98a'), fx.confetti(this.front(1.3), 16))
      else if (d.close) (this.hud.big('CLOSE CALL!', { color: '#7ad8ff', size: 1.15 }), this.sound('close_call'))
      if (d.combo >= 2 && d.combo !== this.comboSaid) this.sound('combo', { rate: 1 + Math.min(10, d.combo) * 0.07, gain: 0.7 })
      this.comboSaid = d.combo
      this.view?.react({ at: this.view.seatPos(this.view.mySeat), loud: d.loud, pct: d.pct, hidden: d.hidden, local: true, blow: d.blow })
      if (!d.hidden && d.expo > 4) (this.sound('spotted', { gain: 0.7 }), this.vibrate(60), this.hud.pop('SEEN!', '#ff5a72', undefined, y - 60, 1.2))
    } else if (type === 'warning') {
      this.sound('spotted', { gain: 0.8, rate: 0.8 })
      this.hud.pop('SUSPICIOUS...', '#ff7ab8', undefined, window.innerHeight * 0.4, 1.2)
    } else if (type === 'sensor') (this.sound('alarm', { gain: 0.9 }), this.hud.big('SENSOR TRIPPED!', { color: '#ff5a5a' }))
    else if (type === 'spotted') (this.sound('spotted'), fx.bump(0.3, -2), audio.duck(0.15, 1.4))
    else if (type === 'item') this.itemUsed({ from: this.myId, item: d.item })
    else if (type === 'cough') (this.live = audio.playEvent('cough', { gain: 0.5 }), setTimeout(() => this.live?.fade(0.5), 3200))
    if (p) this.lastGas = p.gas
  }
  endFart(pct = 0) {
    this.voice?.stop(pct)
    this.voice = null
  }
  vibrate(p) {
    try {
      if (this.stage.fx.shakeScale > 0) navigator.vibrate?.(p)
    } catch {
      // Not allowed yet.
    }
  }

  // A puff rising from the seat into view; big ones tint the whole screen for a moment.
  cloudBurst(power) {
    const c = this.cloud ?? { color: '#8fd14a' }
    const s = this.seat
    if (!s) return
    const yaw = s.yaw ?? 0
    const at = tmp.set(s.x - Math.sin(yaw) * 0.62, (s.y ?? 0) + (s.standing ? 0.7 : 0.62), s.z - Math.cos(yaw) * 0.62).clone()
    this.stage.fx.cloud(at, { n: 1 + power * 6, size: (0.24 + power * 0.42) * (this.knobs.cloudSize ?? 1), color: c.color, rainbow: c.rainbow, speed: 0.5 + power, alpha: 0.42, life: 1.4 + power })
    this.hud.haze(0.1 + power * 0.42, c.rainbow ? '#ff9af0' : c.color)
  }
  front(d = 1.4) {
    this.camera.getWorldDirection(tmp)
    return tmp.multiplyScalar(d).add(this.camera.position).clone().setY(this.camera.position.y + 0.15)
  }
  panOf(v) {
    tmp.copy(v).project(this.camera)
    return clamp(tmp.z > 1 ? -tmp.x : tmp.x, -1, 1) * 0.7
  }

  segment(s) {
    const data = this.view.data
    const ev = data.covers.find((c) => c.id === s.ev)
    this.view.onSeg(s)
    const hud = this.hud
    if (s.type === 'tell') {
      this.live?.fade(0.2)
      this.live = null
      this.sound('tell', { gain: 0.55 })
      if (ev?.sfx) {
        this.live = audio.playEvent(ev.sfx, { gain: ev.kind === 'loud' ? 0.42 : 0.17, attack: 0.3 })
        this.liveId = ev.id
      }
    } else if (s.type === 'cover') {
      if (this.liveId !== ev?.id || !this.live) {
        this.live?.fade(0.2)
        this.live = ev?.sfx ? audio.playEvent(ev.sfx, { gain: 0.3 }) : null
        this.liveId = ev?.id
      }
      this.live?.gain?.(ev.kind === 'loud' ? 0.8 : 0.3)
      if (ev.kind === 'loud') audio.duck(0.25, 1.6)
      hud.big(ev.say, { color: ev.kind === 'loud' ? '#7dff6a' : '#d9f4ff', ms: 1300, size: ev.kind === 'loud' ? 1 : 0.8 })
      if (ev.kind === 'loud') this.stage.fx.bump(0.18, 0)
    } else if (s.type === 'warn') {
      this.sound('turnback', { gain: 0.7 })
      this.live?.fade(s.dur ?? 0.8)
      this.live = null
    } else {
      this.live?.fade(0.12)
      this.live = null
      if (s.trap) (this.sound('spotted', { gain: 0.6 }), hud.big(data.trap.say, { color: '#ff6a7e', ms: 1500 }))
      else if (this.round.p.farting) this.sound('spotted', { gain: 0.6 })
    }
    const quiet = s.type === 'trap' && ['silence', 'still', 'inspect'].includes(data.trap.type)
    audio.setHush(quiet ? 0.08 : 1)
  }

  itemUsed({ from, item }) {
    const mine = from === this.myId
    const g = this.guests.get(from)
    const hud = this.hud
    if (item === 'spray') {
      this.sound('spray')
      const at = mine ? this.front(0.9) : (g?.avatar?.root.position.clone().setY(1) ?? this.front())
      this.stage.fx.cloud(at, { n: 6, size: 0.4, color: '#dff6ff', speed: 1.1, alpha: 0.5, life: 1 })
      if (mine) (this.hands.showItem('spray'), this.hands.set('spray', 0.9), hud.big('PSSSHT! FRESH!', { color: '#5ce08a' }), (hud.hazeV = 0))
      this.view?.fresh()
    } else if (item === 'gum' && mine) (this.sound('chew'), this.hands.showItem('gum'), this.hands.set('gum', 0.8), hud.big('MMM, MINTY!', { color: '#7dffc8' }))
    else if (item === 'shoe') {
      this.sound('throw')
      if (mine) (this.hands.showItem('shoe'), this.hands.set('throw', 0.45), hud.big('IT WAS THEM!', { color: '#ffb04a' }))
      setTimeout(() => {
        const v = this.view?.decoy()
        if (v) (this.stage.fx.cloud(v.root.position.clone().setY(0.6), { n: 4, size: 0.4, color: '#b8e04a' }), this.sound('gasp', { gain: 0.6 }))
      }, 350)
    }
  }
  nuked(m) {
    if (this.round?.t !== undefined) this.round.nukeUntil = m.until
    const mine = m.from === this.myId
    if (mine) (this.hands.showItem('nuke'), this.hands.set('nuke', 1.1), this.hud.cooldown('nuke', 60))
    if (this.round?.p) (this.round.p.coins += m.bonus * (this.round.p.k?.value ?? 1), mine && (this.round.p.gas = Math.max(0, this.round.p.gas - 60)))
    this.sound('nuke', { vary: false })
    audio.duck(0.05, 3)
    this.stage.fx.bump(1.4, 12)
    this.vibrate([200, 60, 300])
    this.hud.flash(0.9, '#e8ffb0')
    this.hud.haze(0.75, '#9af01f')
    this.hud.big(mine ? 'NUKE!!!' : `${this.guests.get(m.from)?.info.name ?? 'Somebody'} NUKED THE ROOM!`, { color: '#c8ff3a', size: mine ? 1.7 : 1, ms: 1900 })
    this.hud.coinsFly(10)
    const c = this.view.watcher.root.position
    for (let i = 0; i < 3; i++) setTimeout(() => this.stage.fx.cloud(tmp.set(c.x + (i - 1) * 2, 0.6, c.z + 1.6).clone(), { n: 6, size: 1.3, color: '#9af01f', speed: 1.8, life: 2.6, alpha: 0.45 }), i * 160)
    for (const p of this.view.people) if (p.root.visible) (p.act('shocked', 2.6, { face: 'shock' }), (p.hop = 1))
  }
  trolled({ from, id, seat }) {
    const name = from === this.myId ? 'You' : (this.guests.get(from)?.info.name ?? 'Somebody')
    if (from === this.myId) this.hud.cooldown('troll', 9)
    const at = this.view.seatPos(seat >= 0 ? seat : this.view.mySeat)
    const pan = this.panOf(at)
    if (id === 'squeak') this.sound('squeak', { pan })
    else if (id === 'fake') {
      const v = audio.startFart(pick(COSMETICS.sound), { gain: 0.8, pan }) ?? audio.startFart(COSMETICS.sound[0], { gain: 0.8, pan })
      if (v) (setTimeout(() => v.loud(), 160), setTimeout(() => v.stop(0), 800))
      this.stage.fx.cloud(at, { n: 3, size: 0.35, color: '#ffb0e0' })
    } else (this.sound('party', { pan }), this.stage.fx.confetti(at.setY(at.y + 0.9), 34))
    this.hud.pop(id === 'squeak' ? `${name}: *SQUEAK*` : id === 'fake' ? `${name}: fake fart!` : `${name}: SURPRISE!`, '#ff9af0', undefined, window.innerHeight * 0.36)
  }

  // --- Other players ----------------------------------------------------------------------------------------------------------
  guestIn(info) {
    if (info.id === this.myId || !this.view) return
    let g = this.guests.get(info.id)
    if (!g) this.guests.set(info.id, (g = { info }))
    const lookChanged = JSON.stringify(g.info.look) !== JSON.stringify(info.look)
    g.info = info
    if (!g.avatar && this.makeAvatar) g.avatar = this.makeAvatar(info)
    else if (lookChanged) g.avatar?.setLook?.(info.look)
    g.avatar?.setCosmetics?.(info.eq)
    g.avatar?.setSeat?.(this.view.def.seats[info.seat])
    this.view.occupy(info.seat, g.avatar ?? null)
    this.hud.tag(info.seat, g.avatar, info.name)
    if (this.screen === 'round' && !g.greeted) ((g.greeted = true), this.platform.playerJoined?.(info.name), this.hud.pop(`${info.name} sat down`, '#9ad8ff', undefined, window.innerHeight * 0.34))
  }
  guestOut(id) {
    const g = this.guests.get(id)
    if (!g) return
    this.guests.delete(id)
    this.hud.tag(g.info.seat, null)
    if (this.view?.guests[g.info.seat] === g.avatar) this.view.occupy(g.info.seat, null)
    g.avatar?.dispose?.()
  }
  remoteFart(m) {
    const g = this.guests.get(m.from)
    if (!g || !this.view) return
    const at = this.view.seatPos(g.info.seat)
    const eq = g.info.eq ?? {}
    if (m.k === 'fart') {
      g.voice?.stop()
      const style = COSMETICS.sound.find((c) => c.id === eq.sound) ?? COSMETICS.sound[0]
      audio.preloadFarts(style)
      g.voice = audio.startFart(style, { gain: 0.6, pan: this.panOf(at), blow: m.blow })
      g.avatar?.act?.('push', 0.5)
    } else if (m.k === 'loud') g.voice?.loud()
    else {
      g.voice?.stop(m.pct)
      g.voice = null
      const c = COSMETICS.cloud.find((x) => x.id === eq.cloud) ?? COSMETICS.cloud[0]
      this.stage.fx.cloud(at, { n: 2 + m.pct / 20, size: 0.3 + m.pct / 300, color: c.color, rainbow: c.rainbow })
      this.view.react({ at, loud: m.pct > 12, pct: m.pct, hidden: true })
    }
  }
  bubble(p, text, s) {
    const clean = text.replace(/^\p{Extended_Pictographic}\uFE0F?\s*$/u, '')
    this.hud.bubble(p, text, s, p === this.view?.watcher)
    if (clean) audio.babble(p.voice ?? 1, this.panOf(p.root.position), clamp(Math.round(clean.length / 5), 2, 6))
  }

  // --- Endings --------------------------------------------------------------------------------------------------------------------
  async caught() {
    if (!this.round || this.round.tutorial) return
    this.round.over = true
    this.endFart()
    this.round.p.sus = 100
    this.sound('caught', { vary: false })
    audio.duck(0.05, 2.4)
    this.live?.fade()
    this.stage.fx.bump(1.1, -8)
    this.vibrate([120, 60, 240])
    this.hud.flash(0.7, '#ff5a6a')
    this.hud.big('CAUGHT!', { color: '#ff3a5a', size: 2, ms: 1500 })
    const v = this.view
    v.watcher?.act('point', 3, { face: 'angry' })
    v.watcher?.lookAt(v.eye)
    v.say(v.watcher, ['🫵 IT WAS YOU!', '😡 I KNEW IT!'], 2.2)
    for (const p of v.crowd) if (p.root.visible) (p.act(Math.random() < 0.5 ? 'point' : null, 3, { face: pick(['laugh', 'shock', 'sniff']), motion: 'laugh' }), p.lookAt(v.eye))
    this.platform.gameplay?.(false)
    const key = this.pendingInst
    const death = this.platform.death?.()
    const revive = await (this.platform.canRevive?.() ?? false)
    setTimeout(() => {
      if (this.pendingInst !== key || this.screen !== 'round') return
      this.screen = 'caught'
      const el = this.win.caught({ revive, coins: Math.round(this.round.p.coins * 0.4) })
      const b = el.querySelector('[data-wait]')
      const label = b.querySelector('span')
      this.death = death
      if (!death) b.disabled = false
      else death.onCountdown((n) => {
        b.disabled = n > 0
        label.textContent = n > 0 ? `ACCEPT FATE (${n})` : 'ACCEPT FATE'
      })
    }, 1500)
  }
  giveUp() {
    if (this.death && !this.death.respawn()) return
    this.death = null
    this.win.close(true)
    this.session.send('giveup')
  }
  async tryRevive() {
    const el = this.win.el
    const ok = await this.platform.revive?.({ hide: () => el?.classList.add('hide'), show: () => el?.classList.remove('hide') })
    if (ok) return // the server answers with `revive`
    el?.classList.remove('hide')
    this.toast('No video right now, try again later')
  }
  revived() {
    this.death = null
    this.platform.deathHide?.()
    this.win.close(true)
    this.screen = 'round'
    if (this.round) (this.round.over = false, (this.round.p.sus = 35), (this.round.p.gas = Math.min(30, this.round.p.gas)), (this.round.p.shoeT = 4))
    this.view.setWatching()
    this.hud.big('NEVER MIND, IT WAS THE CHAIR!', { color: '#7dff6a' })
    this.sound('levelup')
    this.platform.gameplay?.(true)
    this.platform.screen?.('gameplay')
  }

  finished(r) {
    this.endFart()
    this.live?.fade()
    this.live = null
    audio.setHush(1)
    if (this.round) this.round.over = true
    this.nextN = r.next
    this.platform.gameplay?.(false)
    const key = this.pendingInst
    const good = r.win || (r.mode === 'endless' && r.best)
    if (r.win) {
      this.hands.set('cheer', 3)
      this.stage.fx.confetti(this.front(1.5), 40)
      this.sound('win', { vary: false })
      for (const p of this.view.crowd) if (p.root.visible) p.act(pick(['cheer', 'clap']), 4, { face: 'happy', motion: 'bounce' })
      for (const g of this.guests.values()) g.avatar?.act('victory', 4)
    } else this.sound('lose', { vary: false })
    audio.duck(0.1, 2.2)
    setTimeout(() => {
      if (this.pendingInst !== key) return
      this.screen = 'results'
      this.hud.show(false)
      // The offer card needs a free spot: no banner there.
      this.platform.screen?.('results', this.videos.items.length ? [this.stage.portrait ? 'bottom-center' : 'middle-right'] : undefined)
      const el = this.win.results(r)
      for (let i = 0; i < r.stars; i++) setTimeout(() => this.win.el === el && this.sound('star', { rate: 1 + i * 0.12, vary: false }), 420 + i * 350)
      // Coins count up while they fly in.
      const n = el.querySelector('[data-gain]')
      const t0 = performance.now() + 500
      const step = () => {
        if (!n.isConnected) return
        const k = clamp((performance.now() - t0) / 900, 0, 1)
        n.textContent = `+${Math.round(r.coins * (1 - (1 - k) ** 3)).toLocaleString('en-US')}`
        if (k < 1) requestAnimationFrame(step)
      }
      step()
      setTimeout(() => this.win.el === el && (this.sound('coins'), this.hud.coinsFly(10, window.innerWidth / 2, window.innerHeight * 0.35, n)), 520)
      if (r.unlocked) setTimeout(() => this.win.el === el && this.sound('levelup'), 1500)
      if (good) setTimeout(() => this.win.el === el && this.stage.fx.confetti(this.front(1.2), 30), 1100)
      audio.setMusic('menu')
      if (r.win) setTimeout(() => this.videos.offer(el), 2600)
    }, r.win ? 1400 : 350)
  }

  // --- Frame ------------------------------------------------------------------------------------------------------------------------------
  updateCamera(dt, snap) {
    const s = this.seat
    if (!s) return
    const L = this.look
    const inRound = this.screen !== 'menu' && this.screen !== 'boot'
    let ty = clamp(L.ty, -CAMERA.yaw, CAMERA.yaw)
    let tp = clamp(L.tp, -CAMERA.pitchDown, CAMERA.pitchUp)
    if (!inRound) {
      ty = Math.sin(this.t * 0.21) * 0.32
      tp = -0.05 + Math.sin(this.t * 0.17) * 0.04
    }
    const k = snap ? 1 : 1 - Math.exp(-CAMERA.ease * dt * (inRound ? 1 : 0.2))
    L.yaw += (ty - L.yaw) * k
    L.pitch += (tp - L.pitch) * k
    const fx = this.stage.fx
    const p = this.round?.p
    const g = p ? (p.gas / p.max) * 100 : 0
    const tremble = (Math.max(0, g - 72) / 28) ** 2 * 0.0035 * fx.shakeScale
    const c = this.camera
    c.rotation.order = 'YXZ'
    c.rotation.set(L.pitch + Math.sin(this.t * 1.7) * CAMERA.bob, (s.yaw ?? 0) + L.yaw + Math.sin(this.t * 41) * tremble, fx.roll + Math.sin(this.t * 0.9) * 0.003)
    c.position.set(s.x + fx.offset.x, (s.y ?? 0) + (s.eye ?? 1.2) + fx.offset.y + Math.sin(this.t * 1.8) * 0.006 + Math.sin(this.t * 37) * tremble, s.z)
    c.updateMatrixWorld()
  }

  update(dt) {
    if (this.paused) return
    this.t += dt
    this.session.tick(dt)
    const r = this.round
    const hud = this.hud
    if (r && this.screen === 'round') {
      // 3, 2, 1, GO!
      if (r.t < 0 && !r.tutorial) {
        const n = Math.ceil(-r.t)
        if (n < this.countAt && n >= 1 && n <= 3) {
          this.countAt = n
          hud.count(String(n))
          this.sound('count')
        }
      }
      const before = r.t
      r.tick(dt)
      if (before < 0 && r.t >= 0 && !r.tutorial) (hud.count('GO!'), this.sound('go'))
      const p = r.p
      const gas = Math.min(100, (p.gas / p.max) * 100)
      if (p.farting) {
        this.puffT -= dt
        if (this.puffT <= 0) {
          this.puffT = 0.17
          this.cloudBurst(0.12 + p.loudness * 0.16)
        }
        this.stage.fx.shake = Math.max(this.stage.fx.shake, 0.16 + p.loudness * 0.34)
      }
      hud.update(dt, { left: r.left, endless: r.mode === 'endless', light: r.light, gas, sus: p.sus, coins: p.coins, combo: p.combo, gumT: p.gumT, shoeT: p.shoeT })
      // Heartbeat and stomach growl as the belly fills.
      if (gas > 80) {
        this.heartT = (this.heartT ?? 0) - dt
        if (this.heartT <= 0) (this.sound('heart', { gain: 0.7 }), (this.heartT = 0.95 - ((gas - 80) / 20) * 0.4))
      }
      if (gas > 82 && r.light === 'green' && !p.farting && this.t - this.saidLetOut > 5 && !r.tutorial) {
        this.saidLetOut = this.t
        hud.pop('LET IT OUT!', '#ffa52a', undefined, window.innerHeight * 0.4, 1.3)
      }
      if (!r.tutorial && r.mode === 'normal') this.teasers(r)
    }
    if (this.profile) {
      hud.gift(this.giftLeft - (performance.now() - this.profileAt) / 1000)
      if (this.screen === 'menu' && this.giftReady() !== !!this.shownGift) ((this.shownGift = this.giftReady()), this.drawMenu())
      if (this.screen === 'menu' && this.videos.items.length > 0 !== this.shownVideos) this.drawMenu()
      if (this.win.kind === 'videos' && this.videos.wait !== this.win.videoWait) this.win.videos()
    }
    this.updateCamera(dt)
    this.view?.update(dt, this.camera)
    const p = r?.p
    this.hands.update(dt, p ? (p.gas / p.max) * 100 : 0, !!p?.farting, p?.loudness ?? 0)
    this.stage.fx.update(dt)
    hud.frame(dt)
  }

  teasers(r) {
    const n = r.scene.n
    const next = SCENES[n]
    if (!next) return
    const cleared = (this.profile.stars[r.scene.id]?.[0] ?? -1) >= 1
    if (!this.shownNext && r.t > 1.5 && r.t < 8) ((this.shownNext = true), this.hud.next(next.short), (this.nextT = r.t))
    if (this.nextT && r.t > this.nextT + 6) ((this.nextT = 0), this.hud.under(''))
    if (!this.shownAlmost && !cleared && r.left < 9 && r.t > 5) ((this.shownAlmost = true), this.hud.almost(next.short, EMOJI[next.id]), (this.almostT = r.t))
    if (this.almostT && r.t > this.almostT + 5) ((this.almostT = 0), this.hud.under(''))
  }
}
export { COARSE_POINTER }
