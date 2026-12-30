// Where the messages go: to the game server when one can be reached, else to a one-player Host that
// runs right here (same rules, same messages). The rest of the client cannot tell the difference.
import { Host } from '../shared/host.js'
import { newProfile } from '../shared/profile.js'

export class Session {
  constructor() {
    this.handlers = new Map()
    this.net = null
    this.host = null
    this.online = false
  }
  on(type, fn) {
    this.handlers.set(type, fn)
    return this
  }
  receive(type, data) {
    const fn = this.handlers.get(type)
    if (fn) fn(data)
  }

  // connect: () => Promise of a net ({ send(type, data) }). A sleeping server can take most of a
  // minute to wake up: after `patience` ms the player starts practising locally and moves over to
  // the server at the next break (canSwitch), when onSwitch is told.
  async start(connect, name, { patience = 6000, canSwitch = () => true, onSwitch = () => {} } = {}) {
    if (!connect) return this.goLocal(name)
    this.held = []
    const net = connect()
    const first = await Promise.race([net.catch(() => null), new Promise((r) => setTimeout(r, patience, 'slow'))])
    if (first && first !== 'slow') return this.attach(first)
    console.info('[session] no game server yet, playing locally')
    this.goLocal(name)
    this.practice = true
    net.then((n) => (this.waiting = n), () => (this.held = null))
    this.canSwitch = canSwitch
    this.onSwitch = onSwitch
  }
  attach(net) {
    const old = this.host?.players.get('me')?.profile ?? null
    this.host = this.waiting = null
    this.practice = false
    this.net = net
    this.online = true
    const held = this.held ?? []
    this.held = null
    for (const [type, data] of held) this.receive(type, data)
    return old
  }
  // Messages from the server; kept back while the player still practises.
  fromNet(type, data) {
    if (this.held) this.held.push([type, data])
    else this.receive(type, data)
  }

  // Progress made without a server lasts as long as the page: it is never trusted later.
  goLocal(name = 'You', profile = newProfile(Date.now())) {
    this.net = null
    this.online = false
    this.queue = []
    this.host = new Host({ send: (_id, type, data) => this.queue.push([type, structuredClone(data)]) })
    this.host.join('me', { name, profile })
    this.tick(0) // deliver the profile right away
  }

  send(type, data) {
    if (this.net) this.net.send(type, data)
    else this.host?.message('me', type, data)
  }
  // Rewarded video results: the server verifies the token; a local game trusts itself.
  localRevive() {
    return this.host?.revive('me')
  }

  tick(dt) {
    if (this.waiting && this.canSwitch()) this.onSwitch(this.attach(this.waiting))
    if (!this.host || this.net) return
    this.acc = (this.acc ?? 0) + Math.min(dt, 0.25)
    while (this.acc >= 0.05) {
      this.acc -= 0.05
      this.host.tick(0.05)
    }
    for (const [type, data] of this.queue.splice(0)) this.receive(type, data)
  }
}
