// Client-side tunables that are not game rules (those are in src/shared/balance.js).

// --- Identity: the one place the slug is written -----------------------------------
export const GAME_SLUG = 'dont-fart'
export const GAME_TITLE = "Don't Fart"

// Treats the Bloxity SDK and avatar CDN as unavailable (see .env.example).
export const DEV_MODE = import.meta.env.VITE_DEV_MODE === 'true'
// Dev only: a game server to talk to without the matchmaker (ws://localhost:2567).
export const DEV_SERVER = import.meta.env.DEV ? import.meta.env.VITE_DEV_SERVER || '' : ''

// --- Camera (first person, seated) -----------------------------------------------------
export const CAMERA = {
  fov: 68, // vertical, landscape
  fovPortrait: 82,
  near: 0.05,
  far: 220,
  yaw: 1.15, // rad the seated player can turn each way
  pitchUp: 0.5,
  pitchDown: 0.95,
  mouseYaw: 0.75, // rad at the edge of the screen (desktop: the view follows the cursor)
  mousePitch: 0.38,
  ease: 9, // 1/s
  touchLook: 0.0045, // rad per px dragged
  bob: 0.004,
}

// --- Graphics presets, picked by the Bloxity graphics_quality setting ----------------------
export const GRAPHICS_PRESETS = {
  Low: { shadows: false, shadowMap: 512, antialias: false, dpr: 1, bloom: false, particles: 0.45, shake: 0.6 },
  Medium: { shadows: true, shadowMap: 1024, antialias: true, dpr: 1.25, bloom: false, particles: 0.7, shake: 1 },
  High: { shadows: true, shadowMap: 2048, antialias: true, dpr: 1.5, bloom: false, particles: 1, shake: 1 },
  Ultra: { shadows: true, shadowMap: 4096, antialias: true, dpr: 2, bloom: true, particles: 1, shake: 1 },
}
export const BLOOM = { strength: 0.35, radius: 0.5, threshold: 1.05 }

export const COARSE_POINTER = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
export const REDUCED_MOTION = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
export const DEFAULT_GRAPHICS = COARSE_POINTER ? 'Medium' : 'High'
// Bloxity sends "High" by itself, so any preset is capped on phones and tablets.
export const MOBILE_GRAPHICS_CAP = { dpr: 1.5, shadowMap: 1024, particles: 0.7 }

export function graphicsPreset(name) {
  const p = GRAPHICS_PRESETS[name] ?? GRAPHICS_PRESETS[DEFAULT_GRAPHICS]
  const shake = REDUCED_MOTION ? 0 : p.shake
  if (!COARSE_POINTER) return { ...p, shake }
  const cap = MOBILE_GRAPHICS_CAP
  return { ...p, shake, dpr: Math.min(p.dpr, cap.dpr), shadowMap: Math.min(p.shadowMap, cap.shadowMap), bloom: false, particles: Math.min(p.particles, cap.particles) }
}

// --- Bloxity settings this game listens for (registering makes the control appear) -----------
export const SETTINGS = {
  master_volume: { def: '80', type: 'number', min: 0, max: 100 },
  music_volume: { def: '80', type: 'number', min: 0, max: 100 },
  graphics_quality: { def: DEFAULT_GRAPHICS, type: 'enum', values: ['Low', 'Medium', 'High', 'Ultra'] },
  camera_sensitivity: { def: '1', type: 'number', min: 0.1, max: 5 },
  show_fps: { def: 'false', type: 'bool' },
  fullscreen: { def: 'false', type: 'bool' },
}

// --- The Bloxity base rig (public/avatars/player.glb): feet at the origin, 6.4 units tall -----
export const RIG_HEIGHT = 6.4
export const PLAYER_DIMS = { height: 1.72 }
export const RIG = { armOffsetX: 2, legOffsetX: 0.6, neckOffsetY: 0.6 }
export const PROPORTIONS = {
  height: { def: 1, min: 0.5, max: 1.6 },
  shoulderWidth: { def: 1, min: 0.5, max: 1.5 },
  armLength: { def: 1, min: 0.05, max: 3 },
  legOffsetX: { def: 1, min: -0.7, max: 5 },
  torsoScaleX: { def: 1, min: 0.3, max: 2 },
  neckHeight: { def: 1, min: 0.94, max: 1.2 },
  headScale: { def: 1, min: 0.3, max: 2.6 },
}
export const CHARACTER_COLORS = { skin: '#f2c79a', suit: '#2f6fd0', hair: '#4a2f1c' }
export const MATERIAL_PBR = { PLAYER: { roughness: 0.7, metalness: 0 } }

export function clamp(n, min, max) {
  return n < min ? min : n > max ? max : n
}

// Coerce one raw SDK string against its SETTINGS entry.
export function coerceSetting(key, raw) {
  const spec = SETTINGS[key]
  if (!spec) return raw
  const value = raw === '' || raw == null ? spec.def : raw
  if (spec.type === 'bool') return value === 'true' || value === true
  if (spec.type === 'enum') return spec.values.includes(value) ? value : spec.def
  const n = Number(value)
  return clamp(Number.isFinite(n) ? n : Number(spec.def), spec.min, spec.max)
}
