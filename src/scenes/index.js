// Scene files are loaded one at a time: the current one, plus the next in the background.
const files = import.meta.glob(['./*.js', '!./index.js', '!./base.js'])
const loaded = new Map()
export function loadScene(id) {
  if (!loaded.has(id)) {
    const f = files[`./${id}.js`]
    const p = f ? f().then((m) => m.default) : Promise.reject(new Error(`no scene ${id}`))
    p.catch(() => loaded.delete(id))
    loaded.set(id, p)
  }
  return loaded.get(id)
}
export const hasScene = (id) => !!files[`./${id}.js`]
