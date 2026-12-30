// Boot: Bloxity SDK -> renderer -> game server (or a local game) -> first scene -> loop.
import '@fontsource/montserrat/latin-900.css'
import '@fontsource/fredoka/latin-600.css'
import './ui/style.css'
import * as bloxity from './bloxity.js'
import { initAudio, setMuted, setVolumes, audioStats } from './engine/audio.js'
import { Stage } from './engine/stage.js'
import { Game } from './game/game.js'
import { RemoteAvatar } from './game/remote.js'
import { Session } from './game/session.js'
import { DEV_SERVER } from './config.js'
import { Net } from './net.js'

bloxity.init()
initAudio()

const stage = new Stage(bloxity.settings.graphics_quality)
const session = new Session()
const game = new Game({
  stage,
  session,
  platform: {
    showMenu: bloxity.showMenu,
    screen: bloxity.screen,
    gameplay: bloxity.gameplay,
    newRun: bloxity.newRun,
    playerJoined: bloxity.playerJoined,
    death: bloxity.deathShow,
    deathHide: bloxity.deathHide,
    canRevive: bloxity.canRevive,
    videos: { config: bloxity.videoConfig, ready: bloxity.adsReady, watch: bloxity.watchItem, onBreak: bloxity.onBreak, popupTurn: bloxity.takePopupTurn, popupDismissed: bloxity.popupDismissed },
    // The video ran: the server checks the token, then answers `revive`.
    async revive({ hide, show }) {
      const off = bloxity.onBreak((on) => on && hide())
      const token = await bloxity.watchRevive()
      off()
      if (!token) return show(), false
      session.net ? session.send('revive', { token }) : session.localRevive()
      return true
    },
  },
})
game.makeAvatar = (info) => new RemoteAvatar(info, bloxity.avatarPlatform)
const boot = document.getElementById('boot')

function applySetting(key, value) {
  if (key === 'graphics_quality') stage.quality !== value && stage.setQuality(value)
  else if (key === 'master_volume') setVolumes({ master: value / 100 })
  else if (key === 'music_volume') setVolumes({ music: value / 100 })
  else if (key === 'camera_sensitivity') game.sens = value
  else if (key === 'fullscreen') bloxity.requestFullscreen(value)
  else if (key === 'show_fps') fps.classList.toggle('hide', !value)
}
const fps = document.createElement('div')
fps.id = 'fps'
fps.className = 'hide'
document.body.append(fps)
bloxity.onSetting(applySetting)
for (const key of Object.keys(bloxity.settings)) applySetting(key, bloxity.settings[key])

// The HUD stays out of what Bloxity draws (toolbar and chat, top left).
bloxity.onReservedAreas((areas) => {
  const w = window.innerWidth
  const bar = areas.find((a) => a.id === 'toolbar')
  const chat = areas.find((a) => a.id === 'chat')
  const bottom = bar ? bar.top + bar.height : 0
  const style = document.documentElement.style
  const right = bar ? bar.left + bar.width : 0
  style.setProperty('--top', `${bottom}px`)
  style.setProperty('--timer-top', `${right > w / 2 - 110 ? bottom : 0}px`)
  style.setProperty('--right-top', `${right > w - 330 ? bottom : 0}px`)
  game.hud.topSafe = bottom
  game.chatArea = chat
})

const fontsReady = Promise.race([Promise.all(['900 40px Montserrat', '600 40px Fredoka'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]).catch(() => {})

// Ad breaks: everything stops and falls silent, and carries on by itself afterwards.
bloxity.onBreak((on) => {
  game.setPaused(on)
  setMuted(on)
})
bloxity.onRespawnRequest(() => game.toMenu())
bloxity.onEmote((id) => game.emote(id))
bloxity.onChat((m, text, seconds) => game.chat(m, text, seconds))
const sendLook = () => session.net && session.send('look', bloxity.myLook())
bloxity.onAvatarChanged(sendLook)
bloxity.onProportionsChanged(sendLook)
let uid = null
bloxity.subscribeAuth((s) => {
  const now = s.user?._id ?? ''
  if (uid !== null && now !== uid && session.net) session.send('identify', { token: bloxity.getToken() })
  if (s.ready) uid = now
})

let last = performance.now()
stage.renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000))
  last = now
  if (!game.view) return
  game.update(dt)
  stage.render(dt)
  if (!fps.classList.contains('hide')) fps.textContent = `${Math.round(stage.frames.fps)} fps`
})

await fontsReady
// Signed-in players get their save; wait for the portal's answer (at most a few seconds).
await new Promise((resolve) => {
  const off = bloxity.subscribeAuth((s) => s.ready && setTimeout(() => (off(), resolve())))
})
const online = DEV_SERVER || bloxity.canResolveServer()
if (online) boot.textContent = 'Finding a seat...'
await session.start(online && (async () => {
  const net = new Net(session, { onHello: (h) => game.hello(h), onState: (st) => game.netState(st) })
  net.friends = await Promise.race([bloxity.friendIds(), new Promise((r) => setTimeout(r, 1200, []))])
  return net.connect(120_000)
}), bloxity.displayName(), { canSwitch: () => game.screen === 'menu' || game.screen === 'results', onSwitch: (old) => game.switched(old) })
await game.profileReady
await game.boot()
boot.classList.add('out')
setTimeout(() => boot.remove(), 500)
bloxity.notifyFirstFrame()
window.addEventListener('pagehide', bloxity.teardown)

if (import.meta.env.DEV) (await import('./dev.js')).install({ game, stage, session, audioStats })
