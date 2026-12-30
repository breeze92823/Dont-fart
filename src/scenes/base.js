// The shared scene framework. A scene file describes its room, cast and what each distraction looks
// like; everything common (turning the watcher, crowd acting, reactions to farts, seats for real
// players, disposal) happens here.
//
// Scene definition:
//   light, amb, seats: 3 x { x, z, yaw?, eye?, table?, reach?, y?, standing? }
//   build(s)            builds the room with s.k (Kit) and the cast with s.watcherIs / s.npc / s.seatNpc
//   watch               { pose, face, yaw? } how the watcher looks when watching
//   events[id]          { w: actor for the watcher, c: actor for the crowd, say, on(s), tick(s, dt, t), off(s) }
//   trap                { w, c, say, on, tick, off }
//   idles               small things the crowd does; lines { sniff, blame, angry, chat }
//   tick(s, dt, t)      always
// actor: { pose, motion, face, yaw (turn away from home), look: [yaw, pitch], n (crowd: how many) }
import { Group, Vector3 } from 'three'
import { Kit, disposeTree } from '../engine/kit.js'
import { buildFloor } from '../engine/room.js'
import { Person, randomLook } from '../engine/people.js'
import { makeRng } from '../shared/rng.js'
import { SCENE_BY_ID } from '../shared/scenes.js'

const LINES = {
  sniff: ['👃 What is that?', '🤢 Ew!', '😷 *cough*', '🙄 Not NOW...', '🤨 Hmm?', '😖 My eyes!'],
  laugh: ['😂', '🤣 Hahaha!', '🤭 Hehe...'],
  blame: ['👉 It was HIM!', '👉 It was HER!', '🙅 Not me!', '😤 Rude!'],
  angry: ['😡 WHO DID THAT?!', '😠 Excuse me?!', '🤬 WHAT WAS THAT?!'],
  hmm: ['🤔 Hm?', '👀 ...?', '🧐 Wait...'],
  roses: ['🤔 ...roses?', '🌹 Mmm, fresh!'],
}
const DEFAULT_IDLES = [{ motion: 'nod', dur: 1.4 }, { look: 0.6, dur: 1.6 }, { look: -0.6, dur: 1.6 }, { pose: 'lean', dur: 4 }, { face: 'sleep', dur: 2.2 }]
const pick = (l) => l[Math.floor(Math.random() * l.length)]

export class SceneView {
  // ui: { bubble(person, text, seconds) }
  constructor(def, stage, ui) {
    this.def = def
    this.data = SCENE_BY_ID[def.id]
    this.stage = stage
    this.ui = ui
    this.rng = makeRng([...def.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 9))
    this.root = new Group()
    this.k = new Kit()
    this.people = []
    this.crowd = []
    this.seatPeople = [null, null, null]
    this.guests = [null, null, null] // real players
    this.watcher = null
    this.second = null
    this.t = 0
    this.idleT = 2
    this.live = null // the event acting right now
    this.liveT = 0
    this.trapOn = false
    this.state = 'danger'
    this.mySeat = 0
    this.eye = new Vector3()
    this.vars = {} // scratch space for the scene file
    def.build(this)
    buildFloor(this.k, { pools: def.pools })
    this.parts = this.k.parts
    this.root.add(this.k.build())
    for (const p of this.people) this.root.add(p.root)
    stage.scene.add(this.root)
    stage.setLight(def.light)
    this.setWatching(true)
  }

  // --- Casting (used by build) -----------------------------------------------------------------------
  person(look, { x = 0, y = 0, z = 0, yaw = 0, ...o } = {}) {
    const p = new Person({ ...look, ...o, seed: look.seed ?? this.rng() })
    p.root.position.set(x, y, z)
    p.root.rotation.y = yaw
    p.homeYaw = yaw
    p.home = new Vector3(x, y, z)
    p.voice = o.voice ?? look.voice ?? 0.8 + this.rng() * 0.7
    this.people.push(p)
    return p
  }
  watcherIs(look, at) {
    return (this.watcher = this.person(look, { ...at, pose: at.pose ?? this.def.watch?.pose }))
  }
  npc(look, at) {
    const p = this.person(look ?? randomLook(this.rng), at)
    this.crowd.push(p)
    return p
  }
  randomNpc(at, o) {
    return this.npc(randomLook(this.rng, o), at)
  }
  // The bot that sits on player seat i while nobody real does.
  seatNpc(i, look, at = {}) {
    const s = this.def.seats[i]
    const p = this.npc({ ...randomLook(this.rng), ...look }, { x: s.x, y: s.y ?? 0, z: s.z, yaw: Math.PI + (s.yaw ?? 0), sit: !s.standing, ...at })
    this.seatPeople[i] = p
    return p
  }

  // --- Seats ------------------------------------------------------------------------------------------------
  sitAt(i) {
    this.mySeat = i
    this.refreshSeats()
    const s = this.def.seats[i]
    this.eye.set(s.x, (s.y ?? 0) + (s.eye ?? 1.2), s.z)
    return s
  }
  // avatar: { root, update(dt) } or null when the seat goes back to its bot.
  occupy(i, avatar) {
    this.guests[i]?.root.removeFromParent()
    this.guests[i] = avatar
    if (avatar) {
      const s = this.def.seats[i]
      avatar.root.position.set(s.x, s.y ?? 0, s.z)
      avatar.root.rotation.y = Math.PI + (s.yaw ?? 0)
      avatar.home = avatar.root.position.clone()
      this.root.add(avatar.root)
    }
    this.refreshSeats()
  }
  refreshSeats() {
    this.seatPeople.forEach((p, i) => p && (p.root.visible = i !== this.mySeat && !this.guests[i]))
  }
  seatPos(i) {
    const s = this.def.seats[i]
    return new Vector3(s.x, (s.y ?? 0) + (s.standing ? 0.95 : 0.55), s.z)
  }

  // --- Acting --------------------------------------------------------------------------------------------------
  actor(p, a, dur = 99) {
    if (!p || !a) return
    p.act(a.pose, dur, { face: a.face, motion: a.motion, speed: a.speed })
    if (a.yaw !== undefined) p.face_(p.homeYaw + a.yaw, a.turnSpeed ?? 6)
    if (a.look) p.look(...a.look)
    if (a.hop) p.hop = 1
  }
  group(a, dur = 99) {
    if (!a) return
    const list = this.crowd.filter((p) => p.root.visible)
    const n = a.n ?? list.length
    list.sort(() => Math.random() - 0.5).slice(0, n).forEach((p) => {
      this.actor(p, a, dur)
      if (a.toWatcher && this.watcher) p.lookAt(this.watcher.root.position.clone().setY(1.5))
    })
  }
  say(p, text, dur = 1.8) {
    if (!p || !text || !p.root.visible) return
    this.ui.bubble(p, Array.isArray(text) ? pick(text) : text, dur)
    p.say?.(Math.min(1.4, dur))
  }

  setWatching(first = false) {
    const w = this.watcher
    if (!w) return
    const a = this.def.watch ?? {}
    w.idle(a.pose ?? 'stand', a.face ?? 'sus')
    w.actT = 0
    w.setPose(a.pose ?? 'stand')
    w.motion = a.motion ?? ''
    w.moodT = 0
    w.setFace(a.face ?? 'sus')
    w.face_(w.homeYaw + (a.yaw ?? 0), first ? 20 : 11)
  }

  endLive() {
    if (!this.live) return
    this.live.off?.(this)
    this.live = null
    for (const p of this.crowd) if (p.actT > 50) p.actT = 0.01
  }

  // Follows the timeline: called once as each segment starts.
  onSeg(seg) {
    const ev = this.def.events[seg.ev]
    const w = this.watcher
    this.state = seg.type
    if (this.trapOn && seg.type !== 'trap') {
      this.trapOn = false
      this.def.trap?.off?.(this)
    }
    if (seg.type === 'tell') {
      if (this.def.tell) this.def.tell(this, seg.ev)
      ev?.tell?.(this)
      // Anticipation: the watcher already glances where the distraction will be.
      if (w && ev?.w) {
        if (ev.w.yaw) w.face_(w.homeYaw + ev.w.yaw * 0.3, 5)
        w.look(ev.w.look?.[0] ?? Math.sign(ev.w.yaw || 1) * 0.6, 0)
        w.face('neutral', 1.5)
      }
    } else if (seg.type === 'cover') {
      this.endLive()
      this.live = ev ?? null
      this.liveT = 0
      if (ev) {
        this.actor(w, ev.w)
        this.group(ev.c)
        ev.on?.(this)
        if (ev.say) this.say(ev.who ? this.vars[ev.who] : w, ev.say, 2.2)
      }
    } else if (seg.type === 'warn') {
      if (w) {
        w.face('hmm' in w ? 'sus' : 'sus', 1.2)
        if (ev?.w?.yaw) w.face_(w.homeYaw + ev.w.yaw * 0.45, 5)
        w.look(0, 0)
        if (Math.random() < 0.6) this.say(w, LINES.hmm, 0.9)
      }
      ev?.warn?.(this)
    } else {
      if (seg.who === 1) {
        // Somebody else looks up while the main watcher stays busy.
        const p = this.second ?? pick(this.crowd.filter((x) => x.root.visible)) ?? null
        if (p) {
          p.act(null, 0.9, { face: 'sus' })
          p.lookAt(this.eye)
          p.glance = 0.95
        }
        return
      }
      this.endLive()
      this.setWatching()
      if (seg.type === 'trap' || seg.trap) {
        const tr = this.def.trap
        if (tr) {
          this.trapOn = seg.type === 'trap'
          this.actor(w, tr.w, seg.type === 'trap' ? 99 : 1.6)
          this.group(tr.c, 2.5)
          if (tr.say) this.say(w, tr.say, 1.8)
          tr.on?.(this)
        }
      }
    }
  }

  // Somebody farted. at: Vector3, loud, pct (0..100 released), hidden: nobody saw it.
  react({ at, loud, pct = 10, hidden, local, blow }) {
    const lines = { ...LINES, ...this.def.lines }
    const near = this.crowd.filter((p) => p.root.visible && p.actT < 50).map((p) => ({ p, d: p.root.position.distanceTo(at) })).filter((x) => x.d < 5).sort((a, b) => a.d - b.d)
    const w = this.watcher
    if (!hidden && (local || blow) && w) {
      w.act(this.def.angryPose ?? 'hipsHands', 1.8, { face: 'angry' })
      if (local) w.lookAt(this.eye)
      this.say(w, lines.angry, 1.8)
    }
    const count = loud ? 3 : Math.random() < 0.5 ? 1 : 0
    near.slice(0, count).forEach(({ p }, i) => setTimeout(() => {
      if (this.dead) return
      const r = Math.random()
      if (pct > 65 && i === 0 && r < 0.45 && !this.fainted) {
        this.fainted = true
        p.act('faint', 3.4, { face: 'faint', speed: 6 })
        this.ui.sound?.('bodyfall', p)
      } else if (loud && r < 0.4) {
        p.act('shocked', 1.1, { face: 'shock' })
        p.hop = 1
        p.lookAt(at)
        this.ui.sound?.('gasp', p)
      } else if (r < 0.75) p.act('nose', 1.9, { face: 'sniff', motion: 'sniff' })
      else p.act(null, 1.6, { face: 'laugh', motion: 'laugh' })
      if (i === 0) this.say(p, r < 0.75 ? lines.sniff : lines.laugh, 1.6)
    }, 260 + i * 240 + Math.random() * 200))
    // Two of them blame each other.
    if (!hidden && near.length > 3 && Math.random() < 0.5) setTimeout(() => !this.dead && this.blame(near[1].p, near[2].p), 900)
  }

  blame(a, b) {
    if (!a || !b) return
    for (const [p, o] of [[a, b], [b, a]]) {
      p.act('point', 1.9, { face: 'angry' })
      p.lookAt(o.root.position.clone().setY(1.5))
    }
    this.say(a, { ...LINES, ...this.def.lines }.blame, 1.7)
  }
  // The shoe: the watcher picks an innocent NPC.
  decoy() {
    const v = this.crowd.filter((p) => p.root.visible)
    const p = pick(v)
    if (!p) return null
    p.act('shrug', 2.6, { face: 'shock' })
    this.say(p, '😱 It wasn\'t me!', 2)
    if (this.watcher) {
      this.watcher.act('point', 2.4, { face: 'angry' })
      this.watcher.lookAt(p.root.position.clone().setY(1.4))
      this.say(this.watcher, '😠 YOU again?!', 2)
    }
    return p
  }
  fresh() {
    if (this.watcher) this.say(this.watcher, LINES.roses, 1.8)
    for (const p of this.crowd) if (p.root.visible && Math.random() < 0.5) p.face('happy', 1.6)
  }

  update(dt, camera) {
    this.t += dt
    this.liveT += dt
    const watching = this.state === 'danger' || this.state === 'trap'
    const w = this.watcher
    if (w && watching && w.actT <= 0) {
      // Scans the room, and always comes back to you.
      const p = this.eye
      w.lookAt(p)
      w.wantYaw += Math.sin(this.t * 1.3) * 0.16
    }
    this.live?.tick?.(this, dt, this.liveT)
    if (this.trapOn) this.def.trap?.tick?.(this, dt, this.t)
    this.def.tick?.(this, dt, this.t)
    if ((this.idleT -= dt) < 0) {
      this.idleT = 1 + Math.random() * 2
      const free = this.crowd.filter((p) => p.root.visible && p.actT <= 0)
      const p = pick(free)
      const a = pick(this.def.idles ?? DEFAULT_IDLES)
      if (p && a) {
        p.act(a.pose, a.dur ?? 2, { face: a.face, motion: a.motion })
        p.look(a.look ?? 0, a.pitch ?? 0)
        p.glance = a.dur ?? 2
        if (a.say && Math.random() < 0.5) this.say(p, a.say, 1.6)
      }
    }
    for (const p of this.people) {
      if (!p.root.visible) continue
      if (p.glance > 0 && (p.glance -= dt) <= 0) p.look(0, 0)
      p.update(dt)
      // Nobody behind the camera is drawn.
      const e = camera.matrixWorld.elements
      const dx = p.root.position.x - e[12]
      const dz = p.root.position.z - e[14]
      p.mesh.visible = -(dx * e[8] + dz * e[10]) > -0.6
    }
    for (const g of this.guests) g?.update(dt)
    const h = this.parts.clockMin
    if (h) {
      h.rotation.z = -this.t * 0.35
      this.parts.clockHour.rotation.z = -1 - this.t * 0.03
    }
  }

  // Raises a part's position/rotation toward a value: s.move('door', { ry: 1 }, 6, dt).
  move(name, to, speed, dt) {
    const p = this.parts[name]
    if (!p) return
    const k = 1 - Math.exp(-speed * dt)
    for (const key in to) {
      const [obj, ax] = key[0] === 'r' ? [p.rotation, key[1]] : [p.position, key]
      const home = key[0] === 'r' ? p.userData.home.r[ax] : p.userData.home.p[ax]
      obj[ax] += (home + to[key] - obj[ax]) * k
    }
  }

  dispose() {
    this.dead = true
    this.guests.forEach((g) => g?.root.removeFromParent()) // avatars belong to the session, not the room
    this.live?.off?.(this)
    this.def.dispose?.(this)
    disposeTree(this.root)
    for (const o of this.k.owned) o.dispose()
  }
}
