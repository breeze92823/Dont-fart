// The collectable knick-knack a player keeps in front of them.
import { Kit } from './kit.js'

const MAKE = {
  duckie: (k) => (k.ball(0.045, '#ffd21f', { y: 0.04, s: [1, 0.8, 1.25], m: 'gloss' }), k.ball(0.03, '#ffd21f', { y: 0.09, z: 0.03, m: 'gloss' }), k.box(0.022, 0.012, 0.025, '#ff8a1f', { y: 0.086, z: 0.064 }), [-0.013, 0.013].forEach((x) => k.ball(0.006, '#17131f', { x, y: 0.1, z: 0.054, seg: 6 }))),
  cactus: (k) => (k.cyl(0.035, 0.028, 0.045, '#d9743c', { y: 0.0225 }), k.cyl(0.022, 0.024, 0.1, '#3f9a4a', { y: 0.09, seg: 8 }), k.box(0.02, 0.045, 0.02, '#3f9a4a', { x: 0.036, y: 0.105 }), k.box(0.03, 0.016, 0.018, '#3f9a4a', { x: 0.026, y: 0.085 }), k.ball(0.014, '#ff7ab8', { y: 0.147, seg: 6 })),
  beans: (k) => (k.cyl(0.036, 0.036, 0.1, '#3aa0d8', { y: 0.05, m: 'gloss' }), k.cyl(0.0365, 0.0365, 0.045, '#fff2cc', { y: 0.05 }), k.cyl(0.037, 0.037, 0.006, '#d6dbe4', { y: 0.1, m: 'metal' }), k.ball(0.014, '#c4562a', { y: 0.05, z: 0.034, s: [1.4, 1, 0.4], seg: 8 })),
  globe: (k) => (k.cyl(0.04, 0.046, 0.026, '#8a4a2a', { y: 0.013, m: 'wood' }), k.ball(0.045, '#dff2ff', { y: 0.066, m: 'glass' }), k.cone(0.02, 0.05, '#3f9a4a', { y: 0.06, seg: 8 }), k.cyl(0.034, 0.03, 0.012, '#ffffff', { y: 0.034 })),
  trophy: (k) => (k.box(0.05, 0.025, 0.05, '#33261f', { y: 0.0125 }), k.cyl(0.008, 0.012, 0.03, '#ffc02a', { y: 0.04, m: 'metal' }), k.lathe([[0, 0.05], [0.02, 0.055], [0.034, 0.085], [0.036, 0.11], [0.028, 0.11]], '#ffc02a', { m: 'metal' }), [-1, 1].forEach((s) => k.ring(0.014, 0.004, '#ffc02a', { x: s * 0.042, y: 0.088, m: 'metal', seg: 10 }))),
  ufo: (k) => (k.cyl(0.025, 0.05, 0.02, '#aab4c8', { y: 0.075, m: 'metal' }), k.cyl(0.05, 0.028, 0.014, '#8a94a8', { y: 0.058, m: 'metal' }), k.ball(0.024, '#8affc8', { y: 0.085, m: 'glow', glow: 0.9 }), k.cone(0.035, 0.05, '#c8ffe0', { y: 0.025, m: 'glass' })),
  crown: (k) => (k.cyl(0.048, 0.044, 0.03, '#ffc02a', { y: 0.05, m: 'metal' }), k.box(0.11, 0.035, 0.1, '#a01a3a', { y: 0.0175, r: 0.015, m: 'fabric' }), Array.from({ length: 6 }, (_, i) => (k.cone(0.012, 0.035, '#ffc02a', { x: Math.cos(i * 1.047) * 0.042, y: 0.08, z: Math.sin(i * 1.047) * 0.042, m: 'metal', seg: 6 }), k.ball(0.006, i % 2 ? '#e0364a' : '#4aa0ff', { x: Math.cos(i * 1.047) * 0.042, y: 0.1, z: Math.sin(i * 1.047) * 0.042, seg: 6 })))),
}
export function deskItem(id) {
  if (!MAKE[id]) return null
  const k = new Kit()
  MAKE[id](k)
  const g = k.build({ cast: false })
  g.scale.setScalar(1.25)
  return g
}
