// Video items: some things cost watched videos instead of coins. Bloxity plays the video and its
// admins decide what is on and how many videos each item costs; our server checks every video,
// keeps the progress and gives the item. This file only shows it and asks.
import { h } from '../ui/dom.js'
import { icon } from '../ui/icons.js'
import { videoCard } from '../ui/windows.js'

const EVERY = 10_000 // ms, never ask for a popup turn more often

export class Videos {
  // platform: { config(), ready(), watch(id), onBreak(fn), popupTurn(), popupDismissed() }
  constructor(game, platform) {
    this.game = game
    this.platform = platform
    this.config = null
    this.busy = false
    this.waitUntil = 0
    this.askedAt = -Infinity
  }

  // Items on offer now, in Bloxity's order; empty hides the button, the panel and the popup.
  get items() {
    if (!this.game.session.net || !this.platform?.ready() || !this.config || this.config.enabled === false) return []
    return (this.config.items ?? []).filter((i) => i.enabled !== false)
  }
  owned(item) {
    return item.kind === 'permanent' && item.id === 'rainbow-cloud' && this.game.profile.own.cloud.includes('rainbow')
  }
  progress(item) {
    return Math.min(item.videos - 1, this.game.profile.video?.[item.id] ?? 0)
  }
  get wait() {
    return Math.max(0, Math.ceil((this.waitUntil - performance.now()) / 1000))
  }

  async refresh() {
    if (!this.platform) return // also runs before the session is attached: `items` checks that
    this.config = (await this.platform.config()) ?? this.fromServer ?? null
  }
  async open() {
    await this.refresh()
    if (!this.items.length) return this.game.toast('No videos right now, try again later')
    this.game.win.videos()
  }

  // Plays one video for an item. The window closes when the video starts and only comes back when
  // the video did not count.
  async watch(id) {
    if (this.busy || this.wait) return
    this.busy = true
    const { game } = this
    const panel = game.win.kind === 'videos'
    this.closePopup()
    const off = this.platform.onBreak((on) => on && panel && game.win.kind === 'videos' && game.win.close(true))
    const r = await this.platform.watch(id)
    off()
    this.busy = false
    if (r.status === 'completed' && r.rewardToken) {
      if (panel && game.win.kind === 'videos') game.win.close(true)
      this.from = panel
      return game.session.send('video', { id, token: r.rewardToken })
    }
    if (r.status === 'denied' && r.reason === 'cooldown') this.waitUntil = performance.now() + (r.retryAfterMs ?? 30_000)
    else game.toast('No video right now, try again later')
    if (panel) this.back()
  }
  back() {
    if (this.game.screen === 'menu' && this.items.length) this.game.win.videos()
  }

  // The server's answers.
  counted({ id, given, n, need }) {
    const item = this.config?.items?.find((i) => i.id === id)
    this.game.videoDone(item?.name ?? 'Reward', given, n, need)
  }
  refused() {
    this.game.toast('That video did not count. Try again!')
    if (this.from) this.back()
  }

  // The small offer card: only after a won round, only where it covers nothing, only when Bloxity
  // says it is time. `panel` is the results window.
  async offer(panel) {
    if (this.busy || this.wait || performance.now() - this.askedAt < EVERY) return
    await this.refresh()
    if (this.config?.popup?.enabled === false) return
    const open = this.items.filter((i) => !this.owned(i))
    const item = open.find((i) => this.progress(i) > 0) ?? open[0]
    if (!item || !this.calm(panel)) return
    const el = h(`<div class="offer">${videoCard(item, this.progress(item))}<button class="x" data-no aria-label="Close">${icon('close')}</button></div>`)
    el.style.visibility = 'hidden'
    this.game.root.append(el)
    if (!this.place(el, panel)) return el.remove()
    this.askedAt = performance.now()
    if (!(await this.platform.popupTurn()) || !this.calm(panel)) return el.remove()
    el.style.visibility = ''
    this.popup = el
    this.game.sound('pop')
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-no]')) (this.closePopup(), this.platform.popupDismissed())
      else if (e.target.closest('[data-do=watch]')) this.watch(item.id)
    })
    this.popupT = setTimeout(() => this.closePopup(), (this.config.popup?.showSec ?? 8) * 1000)
  }
  calm(panel) {
    return this.game.screen === 'results' && this.game.win.el === panel
  }
  // Beside the window, else below it, else nowhere.
  place(el, panel) {
    const w = panel.querySelector('.win').getBoundingClientRect()
    // Layout size: the card is still popping in, so its drawn size is too small. 22 px of room for
    // the close button and the NEW BEST! badge, which stick out.
    const c = { width: el.offsetWidth, height: el.offsetHeight }
    if (window.innerWidth - w.right >= c.width + 14 + 22) {
      el.style.left = `${w.right + 16}px`
      el.style.top = `${Math.max(8, (window.innerHeight - c.height) / 2)}px`
    } else if (window.innerHeight - w.bottom >= c.height + 24 + 10) {
      el.style.left = `${(window.innerWidth - c.width) / 2}px`
      el.style.top = `${w.bottom + 24}px`
    } else return false
    return true
  }
  closePopup() {
    clearTimeout(this.popupT)
    this.popup?.remove()
    this.popup = null
  }
}
