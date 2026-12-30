// Development helpers on window.__game. Never part of a production build.
import { gasPct } from './shared/round.js'
import { SCENES } from './shared/scenes.js'

export function install(ctx) {
  const { game, stage, session } = ctx
  let auto = false
  let down = false
  let stopAt = 0
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const step = game.update.bind(game)
  let speed = 1
  const press = (v) => v !== down && ((down = v), game.fart(v))
  const think = () => {
    const r = game.round
    if (!r || r.tutorial || game.screen !== 'round') return press(false)
    const seg = r.ctx.seg
    const g = gasPct(r.p)
    if (seg?.type === 'cover' && r.ctx.cover === 2) press(g > (down ? 3 : 15))
    else if (seg?.type === 'cover') (down ? game.t > stopAt && press(false) : g > 20 && ((stopAt = game.t + 0.12), press(true)))
    else press(false)
  }
  game.update = (dt) => {
    for (let i = 0; i < speed; i++) {
      if (auto) think()
      step(dt)
    }
  }
  const draw = stage.render.bind(stage)
  const api = {
    ...ctx,
    // Skips drawing (tests on a busy machine); quiet(false) draws again.
    quiet(on = true) {
      stage.render = on ? () => {} : draw
    },
    // Runs the game n times faster (local game only), so a whole round can be checked in seconds.
    fast(n = 4) {
      speed = n
    },
    // Plays by itself: taps when nobody looks, lets loose under noise.
    autoplay(on = true) {
      auto = on
      if (!on) press(false)
    },
    // Steps the game itself until fn() is true (or max game seconds passed): a round in a blink.
    async until(fn, max = 100) {
      for (let t = 0; t < max; t += 1 / 30) {
        game.update(1 / 30)
        if (fn(game)) return true
        if (Math.round(t * 30) % 60 === 0) await wait(0)
      }
      return false
    },
    skipTutorial() {
      if (game.round?.tutorial) game.round.finish()
    },
    // Opens everything (local game only) and jumps to a scene.
    unlock(coins = 1e6) {
      const pl = session.host?.players.get('me')
      if (!pl) return
      for (const s of SCENES) pl.profile.stars[s.id] = [3, 3, 3]
      pl.profile.coins = coins
      for (const k in pl.profile.up) pl.profile.up[k] = 25
      pl.profile.tut = true
      session.host.sendProfile(pl)
      session.tick(0)
    },
    async goto(n, mode = 'normal') {
      api.unlock(session.host?.players.get('me')?.profile.coins || 1e6)
      game.round?.destroy?.()
      game.play(n, mode)
      while (game.round?.scene?.n !== n) await wait(50)
      return game.view.def.id
    },
    // Forces a phase so a look can be checked: phase('cover', 'cough').
    phase(type, ev = null) {
      const data = game.view.data
      const c = data.covers.find((x) => x.id === ev)
      const s = { i: Math.random(), type, ev, trap: type === 'trap' ? data.trap.id : null, who: 0, cover: c ? (c.kind === 'loud' ? 2 : 1) : 0, t0: 0, dur: 1 }
      session.host && [...session.host.instances.values()].forEach((i) => (i.round.over = true))
      if (game.round) game.round.over = true
      game.segment(s)
      return `${data.id}: ${type} ${ev ?? ''}`
    },
    async measure(seconds = 3) {
      const f = []
      let last = performance.now()
      const end = last + seconds * 1000
      while (performance.now() < end) {
        await new Promise((r) => requestAnimationFrame(r))
        const n = performance.now()
        f.push(n - last)
        last = n
      }
      f.sort((a, b) => a - b)
      return { ...stage.stats(), median: +f[f.length >> 1].toFixed(1), p95: +f[Math.floor(f.length * 0.95)].toFixed(1), frames: f.length }
    },
    // True cost of one frame in ms (CPU submit + GPU), forced by reading a pixel back.
    cost(n = 24) {
      const gl = stage.renderer.getContext()
      const px = new Uint8Array(4)
      const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
      stage.post.render()
      sync()
      const t0 = performance.now()
      let cpu = 0
      for (let i = 0; i < n; i++) {
        const a = performance.now()
        stage.renderer.info.reset()
        stage.post.render()
        cpu += performance.now() - a
        sync()
      }
      return { total: +((performance.now() - t0) / n).toFixed(2), cpu: +(cpu / n).toFixed(2), calls: stage.renderer.info.render.calls, tris: stage.renderer.info.render.triangles, ratio: stage.renderer.getPixelRatio() }
    },
    gpu() {
      const gl = stage.renderer.getContext()
      const e = gl.getExtension('WEBGL_debug_renderer_info')
      return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'
    },
  }
  window.__game = api
}
