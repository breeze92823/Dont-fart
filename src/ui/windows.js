// Menus and windows. Each window scrolls inside itself and always shows its close button.
import { CHAPTER_LEVEL, COSMETICS, DAILY, ENDLESS_FROM, ITEMS, UPGRADES, itemPrice, upgradeCost } from '../shared/balance.js'
import { chapterNow, clearedCount, dailyCoins, frontier, levelOf, lockOf, totalStars } from '../shared/profile.js'
import { SCENES } from '../shared/scenes.js'
import { clockText, esc, fmt, h, price } from './dom.js'
import { icon } from './icons.js'

export const EMOJI = { exam: '📝', dinner: '🍝', elevator: '🛗', movie: '🍿', wedding: '💒', interview: '💼', awards: '🏆', library: '📚', dentist: '🦷', airplane: '✈️', yoga: '🧘', museum: '🗿', court: '⚖️', salon: '💇', bus: '🚌', board: '📊', opera: '🎭', chess: '♟️', retreat: '🛕', news: '📺', tea: '👑', submarine: '🌊', space: '🚀', heist: '💰', haunted: '👻', golf: '⛳', doctor: '🩺', photo: '📸', guard: '💂', summit: '🕊️' }
const CHAPTERS = ['Awkward Beginnings', 'Please Be Quiet', 'Out and About', 'High Culture', 'Dangerous Places', 'World Famous']
const COLORS = ['#ffb347,#ff7a2e', '#7ad0ff,#2f86ff', '#8df08a,#26b46a', '#e0a0ff,#8a4ae0', '#8fa0c8,#3a4a80', '#ffe04a,#f0a010']
const starRow = (n) => `<span class="st">${[1, 2, 3].map((i) => icon(i <= n ? 'star' : 'staroff')).join('')}</span>`
const purse = (p) => `<div class="purse">${icon('coin')}${fmt(p.coins)}</div>`

const VIDEO_ICON = { 'spray-pack': 'spray', 'double-coins': 'coin', 'gadget-box': 'gadget', 'rainbow-cloud': 'gas' }
// One video item: picture, name, what it gives, and a button with the progress. Names and texts
// come from Bloxity's config, so they are escaped.
export function videoCard(item, n, { owned = false, wait = 0 } = {}) {
  const label = owned ? 'YOURS' : wait ? `NEXT VIDEO IN ${clockText(wait)}` : `${n}/${item.videos}`
  return `<div class="card ${owned ? 'own' : ''}">${item.best ? '<i class="besttag ol">BEST</i>' : ''}${icon(VIDEO_ICON[item.id] ?? 'gift', 'pic')}<h4>${esc(item.name)}</h4><div class="pips"><i style="transform:scaleX(${owned ? 1 : n / item.videos})"></i></div><p>${esc(item.description ?? '')}</p><button class="btn ${owned || wait ? 'grey' : 'pink'}" data-do="watch" data-id="${esc(item.id)}" ${owned || wait ? 'disabled' : ''}>${owned || wait ? '' : icon('video')}<span>${label}</span></button></div>`
}

export class Windows {
  // game: { profile, act(msg), play(n, mode), sound(id), ... }
  constructor(root, game) {
    this.root = root
    this.game = game
    this.el = null
    this.kind = null
    this.mode = 'normal'
    this.tab = 'upgrades'
  }

  open(kind, html, { cls = '', closable = true, onClose, head, title, color } = {}) {
    const scroll = this.kind === kind ? this.el?.querySelector('.body')?.scrollTop : 0
    const again = this.kind === kind
    this.el?.remove()
    this.kind = kind
    this.onClose = onClose
    this.closable = closable
    this.el = h(`<div class="veil"><div class="win ${cls}">${title ? `<header style="${color ? `--h:linear-gradient(135deg,${color})` : ''}">${head ? icon(head, 'head') : ''}<h2 class="ol">${title}</h2>${this.game.profile && kind !== 'offline' ? purse(this.game.profile) : ''}${closable ? `<button class="x" data-x aria-label="Close">${icon('close')}</button>` : ''}</header>` : ''}${html}</div></div>`)
    if (again) (this.el.style.animation = 'none', this.el.firstElementChild.style.animation = 'none')
    else this.game.sound('open')
    this.el.addEventListener('click', (e) => {
      if (e.target.closest('[data-x]') || (closable && e.target === this.el)) return this.close()
      const b = e.target.closest('[data-do]')
      if (b && !b.disabled) this.click(b.dataset, b)
    })
    this.root.append(this.el)
    if (scroll) this.el.querySelector('.body').scrollTop = scroll
    this.game.onWindow?.(kind)
    return this.el
  }

  close(silent) {
    if (!this.el) return
    this.el.remove()
    this.el = null
    this.kind = null
    if (!silent) this.game.sound('close')
    const f = this.onClose
    this.onClose = null
    f?.()
    this.game.onWindow?.(null)
  }

  // Repaints the open window after the profile changed.
  refresh() {
    if (this.kind === 'shop') this.shop()
    else if (this.kind === 'scenes') this.scenes()
    else if (this.kind === 'daily') this.daily()
    else if (this.kind === 'videos') this.videos()
  }

  click(d, b) {
    const g = this.game
    if (d.do === 'tab') (g.sound('tick'), (this.tab = d.id), this.shop())
    else if (d.do === 'mode') (g.sound('tick'), (this.mode = d.id), this.scenes())
    else if (d.do === 'play') g.play(Number(d.n), d.m)
    else if (d.do === 'locked') (g.sound('deny'), g.toast(d.why))
    else if (d.do === 'act') g.act(JSON.parse(d.msg), b)
    else g.command(d.do, d.id)
  }

  // --- Scene select -----------------------------------------------------------------------------------
  scenes() {
    const p = this.game.profile
    const m = this.mode
    const mi = { normal: 0, hard: 1, nightmare: 2 }[m]
    const front = frontier(p)
    const chapters = CHAPTERS.map((name, c) => {
      const list = SCENES.slice(c * 5, c * 5 + 5)
      const got = list.reduce((a, s) => a + Math.max(0, p.stars[s.id]?.[mi] ?? 0), 0)
      return `<div class="chap"><h3>${c + 1}. ${name}<span>${icon('star')} ${got}/15</span></h3><div class="scenes">${list.map((s) => {
        const lock = lockOf(p, s.n, m)
        const stars = p.stars[s.id]?.[mi] ?? -1
        const why = lock && (lock.level ? `Reach Fart Level ${lock.level} with upgrades. You are level ${levelOf(p.up)}.` : lock.stars ? `You need ${lock.stars} stars. You have ${totalStars(p)}.` : `First clear ${lock.after}.`)
        return `<button class="scene ${lock ? 'locked' : ''} ${m === 'normal' && s.n === front ? 'cur' : ''}" style="--bg:linear-gradient(${COLORS[c]})" data-do="${lock ? 'locked' : 'play'}" data-n="${s.n}" data-m="${m}" data-why="${why ?? ''}"><b class="no ol">${s.n}</b><span class="em">${EMOJI[s.id]}</span><span class="ol">${s.short}</span>${starRow(Math.max(0, stars))}${lock ? `<span class="lk">${icon('lock')}</span>` : ''}</button>`
      }).join('')}</div></div>`
    })
    const tab = (id, label, c) => `<button class="btn ${c} ${m === id ? 'sel' : ''}" data-do="mode" data-id="${id}"><span>${label}</span></button>`
    this.open('scenes', `<div class="tabs">${tab('normal', 'Normal', 'lime')}${tab('hard', 'Hard', 'gold')}${tab('nightmare', 'Nightmare', 'red')}</div><div class="body"><div class="chapters">${chapters.join('')}</div></div>`, { title: 'Scenes', head: 'play' })
  }

  // --- Shop: upgrades, items, collections -------------------------------------------------------------------
  shop(tab) {
    if (tab) this.tab = tab
    const p = this.game.profile
    const t = this.tab
    const buy = (msg, cost, label) => `<button class="btn ${p.coins >= cost ? 'lime' : 'grey'}" data-do="act" data-msg='${JSON.stringify(msg)}'>${label ?? price(cost)}</button>`
    let cards = ''
    if (t === 'upgrades') cards = Object.entries(UPGRADES).map(([id, u]) => {
      const l = p.up[id]
      const pct = (x) => `+${Math.round(x * u.per * 100)}%`
      return `<div class="card">${icon(u.icon, 'pic')}<h4>${u.name}</h4><div class="pips"><i style="transform:scaleX(${l / u.max})"></i></div><p>${u.text}<br><b>${pct(l)}${l < u.max ? ` &rarr; ${pct(l + 1)}` : ''}</b></p>${l >= u.max ? '<button class="btn grey" disabled><span>MAX</span></button>' : buy({ do: 'upgrade', id }, upgradeCost(id, l))}</div>`
    }).join('')
    else if (t === 'items') cards = Object.entries(ITEMS).map(([id, it]) => `<div class="card">${icon(id, 'pic')}<h4>${it.name} <span style="color:#2f86ff">x${p.inv[id]}</span></h4><p>${it.text}</p>${buy({ do: 'item', id }, itemPrice(id, chapterNow(p)))}</div>`).join('')
    else cards = COSMETICS[t].map((c) => {
      const own = p.own[t].includes(c.id)
      const eq = p.eq[t] === c.id
      const pic = t === 'cloud' ? `<div class="swatch" style="background:${c.rainbow ? 'conic-gradient(#ff5a5a,#ffb43a,#fff05a,#6be86b,#5ac8ff,#c08aff,#ff5a5a)' : c.color}"></div>` : `<span style="font-size:44px;line-height:1.1">${DESK_ART[t]?.[c.id] ?? '💨'}</span>`
      const msg = { do: 'cosmetic', kind: t, id: c.id }
      return `<div class="card ${eq ? 'eq' : own ? 'own' : ''}">${pic}<h4>${c.name}</h4>${t === 'sound' ? `<button class="btn blue" data-do="listen" data-id="${c.id}">${icon('sound')}</button>` : ''}${eq ? '<button class="btn grey" disabled><span>USED</span></button>' : own ? buy(msg, 0, '<span>USE</span>') : buy(msg, c.price)}</div>`
    }).join('')
    const tabs = [['upgrades', 'Upgrades', 'lime'], ['items', 'Items', 'blue'], ['sound', 'Sounds', 'gold'], ['cloud', 'Clouds', 'pink'], ['desk', 'Desk', 'gold'], ['pose', 'Poses', 'pink']]
    const goal = t === 'upgrades' && nextGate(p)
    if (goal) cards = `<div class="goal">${icon('gas')} Fart Level ${levelOf(p.up)}/${goal.level} opens ${goal.name}</div>${cards}`
    this.open('shop', `<div class="tabs">${tabs.map(([id, n, c]) => `<button class="btn ${c} ${t === id ? 'sel' : ''}" data-do="tab" data-id="${id}"><span>${n}</span></button>`).join('')}</div><div class="body"><div class="grid">${cards}</div></div>`, { title: 'Shop', head: 'shop', color: '#ffe04a,#ff8a1a' })
  }

  // --- Free stuff for watched videos --------------------------------------------------------------------
  videos() {
    const v = this.game.videos
    this.videoWait = v.wait
    this.open('videos', `<div class="body"><div class="grid">${v.items.map((i) => videoCard(i, v.progress(i), { owned: v.owned(i), wait: v.wait })).join('')}</div></div>`, { title: 'Free stuff', head: 'video', color: '#ff8ae0,#a01aff' })
  }

  // --- Rewards ----------------------------------------------------------------------------------------------------
  daily() {
    const p = this.game.profile
    const d = p.daily
    const days = DAILY.hours.map((_, i) => {
      const got = d.claimed.includes(i)
      const can = i < d.day && !got
      const items = Object.entries(DAILY.items[i]).map(([k, n]) => `${icon(k)}`).join('')
      return `<div class="day ${got ? 'got' : can ? 'can' : ''}"><b>DAY ${i + 1}</b>${icon('coin')}<span>${fmt(dailyCoins(p, i))}</span><span style="display:flex;font-size:20px">${items}</span>${got ? '<span>✔</span>' : can ? `<button class="btn lime" data-do="act" data-msg='{"do":"daily","day":${i}}'><span>GET</span></button>` : ''}</div>`
    })
    this.open('daily', `<div class="body"><div class="days">${days.join('')}</div><p style="font:600 14px Fredoka;text-align:center;margin:12px 0 0">A new day opens every day. Missed days are not lost.</p></div>`, { title: 'Daily rewards', head: 'calendar', color: '#ff9aa8,#f0244e' })
  }

  offline() {
    const p = this.game.profile
    const hours = p.offlineHours
    this.open('offline', `<div class="body" style="display:grid;justify-items:center;gap:12px;text-align:center"><p style="font:600 17px Fredoka;margin:0">${hours >= 48 ? 'Welcome back! We missed your smell.' : 'You kept farting in your sleep!'}<br>Away for ${hours >= 1 ? `${Math.floor(hours)} h` : `${Math.floor(hours * 60)} min`}</p><div class="gain">${icon('coin')}<b class="ol">+${fmt(p.offline)}</b></div><button class="btn lime pulse" style="font-size:26px" data-do="collect"><span>COLLECT</span></button></div>`, { title: hours >= 48 ? 'Welcome back!' : 'While you were away', head: 'moon', color: '#8ab4ff,#5a3ae0', closable: false, cls: 'results' })
  }

  // --- Results ------------------------------------------------------------------------------------------------------------
  results(r) {
    const s = SCENES[SCENES.findIndex((x) => x.id === r.scene)]
    const endless = r.mode === 'endless'
    const title = r.win ? 'YOU HELD IT!' : endless ? (r.best ? 'NEW RECORD!' : 'BUSTED!') : 'BUSTED!'
    const stat = (i, v) => `<div class="stat">${icon(i)}<span>${v}</span></div>`
    const modeName = r.mode === 'normal' ? '' : ` &bull; ${r.mode.toUpperCase()}`
    let line = ''
    if (r.unlocked) line = `<div class="unlock">NEW LEVEL UNLOCKED: ${r.unlocked.toUpperCase()}!</div>`
    else if (r.gate?.stars) line = `<div class="unlock">NEXT CHAPTER: ${totalStars(this.game.profile)}/${r.gate.stars} STARS</div>`
    else if (r.gate?.level) line = `<div class="unlock">NEXT: FART LEVEL ${levelOf(this.game.profile.up)}/${r.gate.level}. UPGRADE IN THE SHOP!</div>`
    else if (r.win && r.stars < 3) line = `<div class="unlock dim">${r.peak >= 50 ? 'Keep suspicion under 50% for 2 stars' : r.peak >= 25 ? 'Keep suspicion under 25% for 3 stars' : `Earn ${fmt(r.target)} fart points for 3 stars (${fmt(r.raw)})`}</div>`
    const el = this.open('results', `
      <div class="banner ol">${icon(r.win || r.best ? 'trophy' : 'skull')}${title}</div>
      ${r.best && r.win ? '<div class="newbest ol">NEW BEST!</div>' : ''}
      <div class="body">
        <div class="sub ol">${endless ? `ENDLESS &bull; ${s.short}` : `LEVEL ${s.n} &bull; ${s.short}${modeName}`}</div>
        ${endless ? `<div class="gain" style="color:#fff">${icon('clock')}<b class="ol">${clockText(r.time)}</b></div>` : `<div class="stars">${[1, 2, 3].map((i) => icon(i <= r.stars ? 'star' : 'staroff', i <= r.stars ? `s${i}` : '')).join('')}</div>`}
        <div class="stats">${stat('clock', `${r.time}s`)}${stat('gas', r.farts)}${stat('warn', r.warnings)}${stat('lens', `${r.peak}%`)}</div>
        ${line}
        <div class="gain">${icon('coin')}<b class="ol" data-gain>+0</b>${r.first ? '<small class="ol">FIRST CLEAR x2</small>' : r.boost > 1 ? '<small class="ol">BOOST x2</small>' : ''}</div>
        <div class="acts"><button class="btn gold" data-do="home" aria-label="Menu">${icon('house')}</button><button class="btn blue grow" data-do="retry">${icon('retry')}<span>RETRY</span></button>${r.next ? `<button class="btn lime grow pulse" data-do="next">${icon('next')}<span>NEXT LEVEL (${r.next})</span></button>` : r.gate?.level ? `<button class="btn lime grow pulse" data-do="upgrade">${icon('up')}<span>UPGRADE</span></button>` : `<button class="btn lime grow" data-do="scenes">${icon('play')}<span>SCENES</span></button>`}</div>
        ${clearedCount(this.game.profile) >= ENDLESS_FROM && !endless ? `<button class="btn pink" style="width:74%" data-do="endless"><span>TRY ENDLESS MODE</span></button>` : ''}
      </div>`, { cls: `results ${r.win || r.best ? '' : 'lost'}`, closable: false })
    return el
  }

  caught({ revive, coins }) {
    return this.open('caught', `<div class="body"><div style="font-size:64px;line-height:1">🫣</div><p>Everybody knows it was you.<br>You keep part of your coins: ${fmt(coins)}</p>
      ${revive ? `<button class="btn pink pulse" style="font-size:20px" data-do="revive">${icon('video')}<span>TALK YOUR WAY OUT</span></button>` : ''}
      <button class="btn blue" style="font-size:20px;min-width:220px" data-do="giveup" disabled data-wait>${icon('retry')}<span>ACCEPT FATE</span></button></div>`, { title: 'CAUGHT!', head: 'alert', color: '#ff7ab8,#ff1038', closable: false, cls: 'results caught' })
  }
}

const DESK_ART = {
  sound: { classic: '💨', squeaker: '🐭', tuba: '🎺', duck: '🦆', swamp: '🐸', motor: '🏍️', robot: '🤖', opera: '🎤' },
  desk: { none: '🚫', duckie: '🐤', cactus: '🌵', beans: '🥫', globe: '🔮', trophy: '🏆', ufo: '🛸', crown: '👑' },
  pose: { cheer: '🙌', flex: '💪', wave: '👋', dab: '😎', robot: '🤖', fan: '🪭', zen: '🧘', king: '🥇' },
}
// The next thing a higher Fart Level opens.
function nextGate(p) {
  for (const [mode, label] of [['normal', ''], ['hard', ' (Hard)'], ['nightmare', ' (Nightmare)']]) for (let n = 1; n <= 30; n += 5) {
    const level = CHAPTER_LEVEL[mode][(n - 1) / 5]
    if (levelOf(p.up) < level) return { level, name: `${CHAPTERS[(n - 1) / 5]}${label}` }
  }
  return null
}
export const menuHtml = (p, giftReady, videos) => {
  const claim = p.daily.day - p.daily.claimed.length
  const n = frontier(p)
  return `<div id="menu"><div class="logo">DON'T<em>FART!</em></div>
    <div class="stat2">${purse(p)}<div class="purse" style="color:#fff">${icon('star')}${totalStars(p)}/270</div><div class="purse" style="color:#c8ff2a">${icon('gas')}LEVEL ${levelOf(p.up)}</div>${p.boost > 0 ? `<div class="purse">${icon('coin')}x2: ${Math.ceil(p.boost / 60)} MIN</div>` : ''}</div>
    <button class="btn lime pulse playbtn" data-m="play">${icon('play')}<span>PLAY ${n}: ${SCENES[n - 1].short.replace(/^THE /, '')}</span></button>
    <div class="rowb">
      <button class="btn blue" data-m="scenes">${icon('desk')}<span>SCENES</span></button>
      <button class="btn gold" data-m="shop">${icon('shop')}<span>SHOP</span></button>
      <button class="btn red" data-m="daily">${icon('calendar')}<span>DAILY</span>${claim ? `<i class="dot" style="font-style:normal">${claim}</i>` : ''}</button>
      ${videos ? `<button class="btn pink" data-m="videos">${icon('video')}<span>FREE</span></button>` : ''}
      ${giftReady ? `<button class="btn gold pulse" data-m="gift">${icon('gift')}<span>GIFT</span></button>` : ''}
      ${clearedCount(p) >= ENDLESS_FROM ? `<button class="btn pink" data-m="endless">${icon('endless')}<span>ENDLESS</span></button>` : ''}
    </div></div>`
}
