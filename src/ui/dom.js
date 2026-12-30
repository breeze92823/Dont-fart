import { icon } from './icons.js'
export const h = (html) => {
  const t = document.createElement('template')
  t.innerHTML = html.trim()
  return t.content.firstElementChild
}
const UNITS = ['', 'K', 'M', 'B', 'T']
export function fmt(n) {
  n = Math.floor(n)
  if (n < 10000) return n.toLocaleString('en-US')
  let i = 0
  while (n >= 1000 && i < UNITS.length - 1) {
    n /= 1000
    i++
  }
  return `${n >= 100 ? Math.floor(n) : n.toFixed(1).replace(/\.0$/, '')}${UNITS[i]}`
}
export const clockText = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
export const price = (n) => `${icon('coin')}<span>${fmt(n)}</span>`
