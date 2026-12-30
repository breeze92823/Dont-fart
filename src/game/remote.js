// Another real player in their seat: the full Bloxity look (platform character kit first, our own
// loader as the fallback), seated poses, fart and win animations, and platform emotes on the upper
// body only. Offers the small Person interface the scenes use (act, lookAt, update).
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { PLAYER_DIMS, RIG_HEIGHT } from '../config.js'
import { buildDefaultCharacter, loadBaseCharacter } from '../avatar/character.js'
import { applyProportions, attachEquippedAccessories } from '../avatar/loader.js'
import { PlayerRig, PoseBuffer } from '../avatar/rig.js'
import { deskItem } from '../engine/deskitems.js'
import { disposeTree } from '../engine/kit.js'
import { POSES } from '../engine/people.js'

// Our pose names -> the Bloxity rig's bones.
const MAP = { hips: 'Rig1', chest: 'Spine1', head: 'Neck1', armL: 'ArmL1', foreL: 'ArmL2', armR: 'ArmR1', foreR: 'ArmR2', thighL: 'LegL1', shinL: 'LegL2', thighR: 'LegR1', shinR: 'LegR2' }
const SEAT = ['thighL', 'thighR', 'shinL', 'shinR']
const UPPER = /^(Spine|Neck|Arm)/
const VICTORY = { cheer: 'cheer', flex: 'flex', wave: 'wave', dab: 'dab', robot: 'hold', fan: 'nose', zen: 'om', king: 'cheer' }
const rad = Math.PI / 180
const Q = new THREE.Quaternion()
const Q2 = new THREE.Quaternion()
const E = new THREE.Euler()

let emotes = null
async function emoteClip(id, apiUrl) {
  emotes ??= fetch(`${apiUrl}/v1/avatar/emotes`).then((r) => r.json()).then((l) => new Map((Array.isArray(l) ? l : l.emotes ?? l.items ?? []).map((e) => [String(e.id), e.clip]))).catch(() => new Map())
  return (await emotes).get(String(id))
}
export const preloadEmotes = (apiUrl) => void emoteClip('', apiUrl)

function sample(keys, t, out) {
  let i = 0
  while (i < keys.length - 1 && keys[i + 1][0] <= t) i++
  const a = keys[i]
  const b = keys[Math.min(i + 1, keys.length - 1)]
  let s = b[0] > a[0] ? Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))) : 0
  s = s * s * (3 - 2 * s)
  return out.set((a[1] + (b[1] - a[1]) * s) * rad, (a[2] + (b[2] - a[2]) * s) * rad, (a[3] + (b[3] - a[3]) * s) * rad, 'XYZ')
}

export class RemoteAvatar {
  // platform: { character, characterFor(equipped), apiUrl } (all optional)
  constructor(info, platform = {}) {
    this.platform = platform
    this.root = new THREE.Group()
    this.body = new THREE.Group()
    this.root.add(this.body)
    this.target = new PoseBuffer()
    this.now = new PoseBuffer()
    this.sit = true
    this.actT = 0
    this.pose = 'lap'
    this.t = Math.random() * 9
    this.clip = null
    this.gen = 0
    this.yaw = 0
    this.wantYaw = 0
    this.motion = ''
    this.wear(buildDefaultCharacter())
    this.setLook(info.look)
  }

  get headY() {
    return this.sit ? 1.42 : 1.8
  }

  wear(model) {
    if (this.model) (this.handle?.dispose?.(), (this.handle = null), disposeTree(this.model))
    this.model = model
    this.body.add(model)
    this.rig = new PlayerRig(model)
    // Emote clips also turn the shoulder pivots, which our own poses never touch.
    this.clipBones = [...this.rig.bindings, ...['ArmL_Offset', 'ArmR_Offset'].map((n) => model.nodes?.[n]).filter(Boolean).map((bone) => ({ bone, rest: bone.quaternion.clone() }))]
    this.clipW = 0
    this.drop()
  }
  drop() {
    // Hips at seat height: the rig's hip joint is 2.4 of 6.4 units up.
    const hip = (2.4 / RIG_HEIGHT) * PLAYER_DIMS.height
    this.body.position.y = this.sit ? 0.54 - hip : 0
  }

  async setLook(look) {
    const mine = ++this.gen
    try {
      const custom = look?.equipped?.characterId && (await this.platform.characterFor?.(look.equipped).catch(() => null))
      let model
      if (custom?.glbUrl) {
        const g = await new GLTFLoader().loadAsync(custom.glbUrl)
        model = cloneSkeleton(g.scene)
        model.nodes = {}
        model.traverse((o) => {
          if (o.name) model.nodes[o.name] = o
          if (o.isMesh) (o.castShadow = true), (o.frustumCulled = false)
        })
        model.scale.setScalar(PLAYER_DIMS.height / RIG_HEIGHT)
      } else model = await loadBaseCharacter()
      if (mine !== this.gen || this.dead) return disposeTree(model)
      if (custom) return this.wear(model)
      const kit = this.platform.character
      if (look?.key && kit?.canDress?.(look.key)) {
        const handle = await kit.dress({ THREE, GLTFLoader, root: model, outfitKey: look.key }).catch(() => null)
        if (mine !== this.gen || this.dead) return handle?.dispose()
        if (handle) {
          this.wear(model)
          this.handle = handle
          return
        }
      }
      await attachEquippedAccessories(model, look?.equipped)
      if (mine !== this.gen || this.dead) return disposeTree(model)
      applyProportions(model, look?.proportions)
      this.wear(model)
    } catch (err) {
      console.warn('[avatar] look failed, keeping the default body', err)
    }
  }

  setCosmetics(eq) {
    this.eq = eq
    if (this.deskId === eq?.desk) return
    this.deskId = eq?.desk
    if (this.desk) disposeTree(this.desk)
    this.desk = eq?.desk ? deskItem(eq.desk) : null
    if (this.desk) (this.root.add(this.desk), this.placeDesk())
  }
  setSeat(seat) {
    this.seat = seat
    this.sit = !seat?.standing
    this.drop()
    this.placeDesk()
    this.pose = this.sit ? (seat?.table ? 'sit' : 'lap') : 'stand'
  }
  placeDesk() {
    if (!this.desk) return
    this.desk.visible = !!this.seat?.table
    this.desk.position.set(0.34, this.seat?.table ?? 0, (this.seat?.reach ?? 0.62) + 0.12) // local +Z is forward
  }

  act(name, dur = 1.5, { motion = '' } = {}) {
    if (name === 'push') (this.clip = null)
    this.actPose = name === 'victory' ? VICTORY[this.eq?.pose] ?? 'cheer' : name === 'push' ? 'lean' : POSES[name] ? name : null
    this.actT = dur
    this.motion = name === 'victory' ? 'bounce' : name === 'push' ? 'tremble' : motion
  }
  lookAt(v) {
    const a = Math.atan2(v.x - this.root.position.x, v.z - this.root.position.z) - this.root.rotation.y
    this.wantYaw = Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(a), Math.cos(a))))
    this.yawT = 2
  }
  async emote(id) {
    const clip = await emoteClip(id, this.platform.apiUrl)
    if (clip?.tracks && !this.dead) (this.clip = this.lastClip = clip), (this.clipT = 0)
  }

  update(dt) {
    this.t += dt
    const t = this.t
    if (this.actT > 0) this.actT -= dt
    if (this.yawT > 0 && (this.yawT -= dt) <= 0) this.wantYaw = 0
    this.yaw += (this.wantYaw - this.yaw) * (1 - Math.exp(-7 * dt))
    const p = this.target
    p.reset()
    const def = POSES[this.actT > 0 && this.actPose ? this.actPose : this.pose]
    for (const k in def) if (MAP[k]) p.set(MAP[k], ...def[k])
    if (this.sit) for (const k of SEAT) p.set(MAP[k], ...POSES.sit[k])
    const br = Math.sin(t * 1.9)
    p.add('Spine1', br * 0.018, 0, Math.sin(t * 0.7) * 0.012)
    p.add('Neck1', -br * 0.012, this.yaw + Math.sin(t * 0.43) * 0.12)
    if (this.actT > 0 && this.motion === 'bounce') p.add('Spine1', Math.sin(t * 12) * 0.06, 0, Math.sin(t * 6) * 0.08)
    if (this.actT > 0 && this.motion === 'tremble') p.add('Spine1', Math.sin(t * 44) * 0.02)
    this.now.lerpBetween(this.now, p, 1 - Math.exp(-10 * dt))
    this.rig.applyPose(this.now)
    this.playClip(dt)
  }

  // Bloxity clip: degree deltas over the bind pose. Seated players move the upper body only. Upper
  // bones the clip does not mention return to the bind pose, or our seated arms would bend it.
  playClip(dt) {
    const c = this.clip
    if (c) {
      this.clipT += dt
      if (this.clipT > (c.loop ? Math.max(c.len * 2, 4) : c.len)) this.clip = null
    }
    this.clipW = Math.max(0, Math.min(1, this.clipW + (this.clip ? dt : -dt) / 0.12))
    if (!this.lastClip || (!this.clipW && !this.clip)) {
      if (this.clipOn) for (const b of this.clipBones) if (/_Offset$/.test(b.bone.name)) b.bone.quaternion.copy(b.rest)
      this.clipOn = false
      return
    }
    this.clipOn = true
    const { len = 2, loop, tracks } = this.lastClip
    const time = loop ? this.clipT % len : Math.min(this.clipT, len)
    for (const b of this.clipBones) {
      const upper = UPPER.test(b.bone.name)
      const keys = tracks[b.bone.name]
      if (this.sit ? !upper : !upper && !keys?.length) continue
      Q.copy(b.rest)
      if (keys?.length) Q.multiply(Q2.setFromEuler(sample(keys, time, E)))
      if (/_Offset$/.test(b.bone.name)) b.bone.quaternion.copy(b.rest)
      b.bone.quaternion.slerp(Q, this.clipW)
    }
  }

  dispose() {
    this.dead = true
    this.gen++
    this.handle?.dispose?.()
    disposeTree(this.root)
  }
}
