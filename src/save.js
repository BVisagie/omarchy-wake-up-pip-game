import { boardsFor, fresh, stock, parts, angles, hooks, sources, placement } from './boards.js'
export const rules = 1
export const wakeNames = ['tickle', 'light', 'scent', 'breeze', 'cold']
export const blank = (edition = 'classic') => ({
  edition,
  rules,
  phase: 0,
  wins: {},
  work: {},
  inventions: {},
  last: 1,
  music: 0.68,
  effects: 0.82,
  muted: false,
  reduce: false,
})
export function validLayout(b, l, tinker, wins) {
  if (!Array.isArray(l) || l.length < b.set.length || l.length > b.set.length + 12) return false
  const built = fresh(b)
  // Reattaching an existing feather can put its new basket later in the save.
  // Validate attachments last, without changing simulation or drawing order.
  const fixtures = l.slice(0, b.set.length)
  const loose = l.slice(b.set.length)
  const ordered = [
    ...fixtures,
    ...loose.filter((p) => p?.kind !== 'feather'),
    ...loose.filter((p) => p?.kind === 'feather'),
  ]
  for (const [i, p] of ordered.entries()) {
    if (
      !p ||
      typeof p.kind !== 'string' ||
      typeof p.id !== 'string' ||
      !/^[a-z0-9]+$/i.test(p.id) ||
      (!Object.hasOwn(parts, p.kind) && p.kind !== 'orange')
    )
      return false
    if (
      !Number.isFinite(p.x) ||
      !Number.isFinite(p.y) ||
      !Number.isInteger(p.a) ||
      p.a < 0 ||
      p.a >= angles(p).length
    )
      return false
    const base = b.set[i]
    if (base) {
      const expected = { ...base }
      if (base.move) Object.assign(expected, { x: p.x, y: p.y })
      if (base.rotate) expected.a = p.a
      if (
        Object.keys(p).length !== Object.keys(expected).length ||
        Object.keys(expected).some((k) => p[k] !== expected[k])
      )
        return false
      built[i] = p
      if (!base.move) continue
    } else {
      const fields = ['id', 'kind', 'x', 'y', 'a']
      if (p.kind === 'cord') fields.push('from', 'to')
      if (p.kind === 'feather') fields.push('parent')
      if (Object.keys(p).some((k) => !fields.includes(k))) return false
      if (
        built.some((v) => v.id === p.id) ||
        !stock(b, built, tinker, wins).some((v) => v.kind === p.kind && v.count > 0)
      )
        return false
      if (p.kind === 'cord') {
        if (
          !hooks(b).includes(p.to) ||
          !built.some((v) => sources.includes(v.kind) && v.id === p.from) ||
          built.some((v) => v.from === p.from || v.to === p.to) ||
          p.x !== 0 ||
          p.y !== 0
        )
          return false
        built.push(p)
        continue
      }
      built.push(p)
    }
    const pos = placement(
      b,
      built.filter((v) => v !== p),
      p.kind,
      p.x,
      p.y,
      tinker,
      true,
    )
    if (!pos || pos[0] !== p.x || pos[1] !== p.y || pos[2] !== p.parent) return false
  }
  return true
}
// Only the first trial visit may read the regular profile. Validate a copy
// without invoking recovery or making any writes against the regular key.
export function seedTrial(storage, key) {
  if (storage.getItem(key) !== null) return
  const normal = storage.getItem('omarchy-game:wake-up-pip:state')
  const copy = normal === null ? blank() : restore(JSON.parse(normal))
  storage.setItem(key, JSON.stringify({ ...copy, edition: 'trial' }))
}
export function restore(raw, recover = false, edition = 'classic') {
  const levels = boardsFor(edition)
  if (
    !raw ||
    (raw.edition === undefined ? edition === 'challenge' : raw.edition !== edition) ||
    raw.rules !== rules ||
    raw.phase !== 0 ||
    ['wins', 'work', 'inventions'].some((k) => !raw[k] || Object.getPrototypeOf(raw[k]) !== Object.prototype)
  )
    throw Error('Different game version')
  const result = blank(edition)
  for (const k of ['music', 'effects'])
    if (Number.isFinite(raw[k]) && raw[k] >= 0 && raw[k] <= 1) result[k] = raw[k]
  for (const k of ['muted', 'reduce', 'ended']) if (raw[k] !== undefined) result[k] = raw[k] === true
  if (levels.some((b) => b.n === raw.last)) result.last = raw.last
  for (const b of levels) {
    const n = b.n,
      w = raw.wins?.[n]
    if (w) {
      if (!Object.keys(w).length && !recover) throw Error('Empty picture')
      for (const [kind, l] of Object.entries(w)) {
        if (!wakeNames.includes(kind) || !validLayout(b, l, false, {})) {
          if (recover) continue
          throw Error('Unknown picture')
        }
        ;(result.wins[n] ??= {})[kind] = l
      }
    }
  }
  for (const b of levels)
    for (const k of ['work', 'inventions']) {
      const l = raw[k]?.[b.n]
      if (l === undefined) continue
      if ((k === 'inventions' && !result.wins[b.n]) || !validLayout(b, l, k === 'inventions', result.wins)) {
        if (recover) continue
        throw Error('Invalid machine')
      }
      result[k][b.n] = l
    }
  return result
}

// Import stays strict. Only startup may recover individual machines, and the
// exact original is retained even when the previous version isn't valid JSON.
export function readBackup(raw, edition) {
  // Before editions, only the stage trial wrapped its backups.
  if (edition === 'trial') {
    if (raw?.trial !== 'room' || (raw.edition !== undefined && raw.edition !== edition))
      throw Error('Different edition')
    return restore(raw.progress, false, edition)
  }
  if (raw?.trial !== undefined) throw Error('Different edition')
  return restore(raw, false, edition)
}
export function readProgress(storage, key, edition = 'classic') {
  const text = storage.getItem(key)
  const prior = storage.getItem(key + ':recovery')
  if (text === null) return { prior }
  let raw
  try {
    raw = JSON.parse(text)
    return { data: restore(raw, false, edition), prior }
  } catch {
    let data
    try {
      data = restore(raw, true, edition)
    } catch {
      /* Unknown format. Keep the original. */
    }
    try {
      if (prior !== text) {
        if (prior !== null) storage.setItem(key + ':recovery:' + Date.now(), prior)
        storage.setItem(key + ':recovery', text)
      }
    } catch {
      return { data, prior: text, blocked: true }
    }
    return { data, prior: text, recovered: true }
  }
}
