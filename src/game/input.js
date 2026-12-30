// Keyboard, mouse and touch become three things: fart on/off, look, and hotbar keys.
import { CAMERA } from '../config.js'

export function installInput(canvas, { fart, look, key, escape }) {
  const state = { mouse: false, mx: 0, my: 0, dragX: 0, dragY: 0, touch: matchMedia('(pointer: coarse)').matches }
  const setTouch = (on) => {
    state.touch = on
    document.body.classList.toggle('touch', on)
  }
  setTouch(state.touch)

  const held = new Set()
  const down = (src) => {
    if (!held.size) fart(true)
    held.add(src)
  }
  const up = (src) => {
    if (held.delete(src) && !held.size) fart(false)
  }
  const release = () => {
    if (held.size) fart(false)
    held.clear()
  }

  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.target instanceof HTMLInputElement) return
    if (e.code === 'KeyF' || e.code === 'Space') {
      down(e.code)
      if (e.code === 'Space') e.preventDefault()
    } else if (/^(Digit|Numpad)[1-5]$/.test(e.code)) key(Number(e.code.slice(-1)))
    else if (e.code === 'Escape') escape()
  })
  window.addEventListener('keyup', (e) => up(e.code))
  window.addEventListener('blur', release)
  document.addEventListener('visibilitychange', () => document.hidden && release())

  // Mouse: the view follows the cursor, the left button farts. Touch on the scene: drag to look.
  let drag = null
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      if (state.touch && Math.abs(e.movementX) + Math.abs(e.movementY) > 0) setTouch(false)
      look.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    } else if (drag && e.pointerId === drag.id) {
      look.drag((e.clientX - drag.x) * CAMERA.touchLook, (e.clientY - drag.y) * CAMERA.touchLook)
      drag.x = e.clientX
      drag.y = e.clientY
    }
  }, { passive: true })
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') {
      if (e.button === 0) down('mouse')
      return
    }
    if (!state.touch) setTouch(true)
    drag ??= { id: e.pointerId, x: e.clientX, y: e.clientY }
  })
  const end = (e) => {
    if (e.pointerType === 'mouse') up('mouse')
    if (drag?.id === e.pointerId) drag = null
  }
  window.addEventListener('pointerup', end)
  window.addEventListener('pointercancel', end)
  canvas.addEventListener('contextmenu', (e) => e.preventDefault())
  window.addEventListener('contextmenu', (e) => state.touch && e.preventDefault())

  // The big thumb button (and any element that acts as one, like the tutorial card).
  const bindButton = (el) => {
    let id = null
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      e.preventDefault()
      id = e.pointerId
      try {
        el.setPointerCapture(id)
      } catch {
        // Synthetic pointers cannot be captured.
      }
      el.classList.add('down')
      down('button')
    })
    const off = (e) => {
      if (e.pointerId !== id) return
      id = null
      el.classList.remove('down')
      up('button')
    }
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, off)
  }
  return { state, bindButton, release }
}
