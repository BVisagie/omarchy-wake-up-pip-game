// The set is measured in stage pixels, independent of the window and display scale.
/**
 * @typedef {{id:string,kind:string,x:number,y:number,a:number,fixed?:boolean,
 *   move?:boolean,rotate?:boolean,parent?:string,from?:string,to?:string}} Piece
 * @typedef {{n:number,title:string,hint:string,room:number,tray:string[],set:Piece[]}} Board
 */
// Part entries give the label, available orientations and maximum loose count.
export const parts = {
  rail: ['Rail', [21.8, -21.8], 4],
  drum: ['Drum', [0, 1, -1], 2],
  ball: ['Ball'],
  heavy: ['Heavy'],
  light: ['Light'],
  basket: ['Basket'],
  feather: ['Feather'],
  wheel: ['Wheel'],
  fan: ['Fan', [0, 45, 90, 135, 180, 225, 270, 315]],
  cord: ['Cord', [0], 2],
  seesaw: ['Lever'],
  mirror: ['Mirror', [0, 45, 90, 135]],
  toaster: ['Toaster'],
}
export const roomNames = ['The Sleepy Workshop', 'The Morning Kitchen', 'The Clock Tower']
// Centre line and outside radius of the rounded kitchen latch.
export const latchBar = { left: 643, right: 738, y: 229, radius: 14.5 }
export const targets = {
  blind: [624, 232],
  cap: [1046, 407],
  lid: [674, 542],
  quilt: [1190, 560],
  mask: [1062, 488],
  shutter: [694, 186],
  bun: [674, 634],
  jug: [442, 376],
  latch: [690, 234],
}
export const makePiece = (kind, x, y, id = kind, extra = {}) => ({ kind, x, y, id, a: 0, ...extra })
const fixed = (kind, x, y, extra) => makePiece(kind, x, y, kind, { fixed: true, ...extra })
const basket = (x, y) => fixed('basket', x, y)
const rail = (x, y, s = 1) => fixed('rail', x, y, { s })
const ball = (x, y) => fixed('ball', x, y)
const mirror = () => fixed('mirror', 704, 512, { rotate: true })
const sky = { sun: true }
const feather = { plume: true }
const breakfast = { food: true }
const boardRows = [
  [
    'Achoo!',
    'Get the ball into the basket to lower the feather.',
    ['rail'],
    [ball(212, 202), fixed('drum', 616, 611), basket(918, 339)],
    feather,
  ],
  [
    'Three Snores',
    'Put the wheel in the path of a snore. Watch the blind.',
    [],
    [fixed('wheel', 448, 352, { move: true }), fixed('cord', 0, 0, { from: 'wheel', to: 'blind' })],
    { ...sky, hook: 'blind' },
  ],
  [
    'A Little Leverage',
    'Turn the rail downhill. A heavy ball gives a bigger push.',
    ['heavy', 'light', 'rail'],
    [fixed('seesaw', 744, 552)],
    { wind: true, facing: { rail: 1 } },
  ],
  [
    'Double Trouble',
    'Catch the second bounce. Turn the drum to aim.',
    ['drum'],
    [ball(192, 168), fixed('drum', 192, 508, { kick: 1 }), basket(918, 339), rail(403, 456, 0.42)],
    feather,
  ],
  [
    'Breakfast in Bed',
    'Connect the basket to the lid. Turn the fan towards Pip.',
    ['cord', 'fan'],
    [ball(190, 158), basket(190, 436)],
    { ...breakfast, hook: 'lid', facing: { fan: 7 } },
  ],
  [
    'Pop Goes the Toast',
    'Bump the latch from below to let the breeze through.',
    ['rail', 'drum', 'toaster'],
    [ball(192, 162), fixed('fan', 212, 545)],
    { wind: true },
  ],
  [
    'The Great Tea Party',
    'Use two gutters to guide cold drops onto Pip’s nose.',
    ['rail', 'rail'],
    [],
    { water: true, spout: [196, 216], scale: 0.84, facing: { rail: [0, 1] } },
  ],
  [
    'A Recipe for Disaster',
    'Try cinnamon or cold water. The orange can power either.',
    ['rail', 'fan', 'drum', 'cord'],
    [fixed('orange', 202, 139), fixed('seesaw', 322, 489), basket(690, 535)],
    { ...breakfast, water: true, hook: 'lid', spout: [492, 336], bun: [837, 641], facing: { rail: 1 } },
  ],
  [
    'Rise and Shine',
    'Turn the mirror. Let the snores lift the shutter.',
    ['fan', 'wheel'],
    [mirror()],
    { ...sky, ray: true, hook: 'shutter', auto: true },
  ],
  [
    'A Patch of Blue',
    'Point one fan at both the wheel and the cloud.',
    ['fan', 'mirror'],
    [fixed('wheel', 467, 321), fixed('mirror', 704, 512, { a: 1 })],
    { ...sky, ray: true, hook: 'shutter', cloud: true, auto: true, facing: { fan: 6 } },
  ],
  [
    'All Aboard!',
    'Link the lever to the quilt. Catch the bird’s door on the same end.',
    ['basket', 'seesaw', 'cord'],
    [fixed('fan', 313, 473)],
    { wind: true, hook: 'quilt' },
  ],
  [
    'Five More Minutes',
    'One cord, two covers. Choose sunlight or cinnamon.',
    ['rail', 'wheel', 'cord', 'drum'],
    [ball(181, 153), basket(578, 415), mirror(), fixed('fan', 416, 552, { a: 6, rotate: true })],
    { ...sky, ray: true, food: true, hook: 'mask', bun: [795, 648], facing: { rail: 1 } },
  ],
]
export const boards = boardRows.map(([title, hint, tray, set, options], i) => ({
  title,
  hint,
  tray,
  set,
  n: i + 1,
  room: Math.floor(i / 4),
  ...options,
}))
// Each edition has its own fixture list. Never mutate Classic when loading
// a trial or validating a picture made by another edition.
export const trialMornings = [1, 6, 8]
export const trialBoards = boards.map((b) => ({ ...b, roomy: trialMornings.includes(b.n) }))
const revisions = {
  4: { facing: { drum: 2 } },
  7: { title: 'A Breezy Tea Party', tray: ['rail', 'fan'], spout: [260, 216], facing: { rail: 1, fan: 7 } },
  8: {
    tray: ['rail', 'fan', 'cord'],
    set: [fixed('orange', 96, 160, { move: true }), ...boards[7].set.slice(1)],
    orangeStops: [96, 128, 160, 192, 224, 256, 608, 640, 672, 704, 736],
    spout: [508, 304],
    facing: { fan: 7 },
  },
  9: {
    tray: ['mirror', 'fan'],
    set: [fixed('wheel', 448, 320, { move: true }), fixed('cord', 0, 0, { from: 'wheel', to: 'shutter' })],
    auto: false,
  },
  10: { tray: ['fan', 'wheel', 'cord'], set: [fixed('mirror', 704, 512, { a: 1 })], auto: false },
  11: { tray: ['fan', 'seesaw', 'cord'], set: [], facing: { fan: 6 } },
}
export const challengeBoards = boards.map((b) => ({ ...b, ...revisions[b.n], challenge: true, roomy: true }))
export const comparisonBoards = boards.map((b) => ({ ...b, challenge: true, roomy: true, comparison: true }))
export function boardsFor(edition) {
  if (edition === 'challenge') return challengeBoards
  if (edition === 'trial') return trialBoards
  if (edition === 'classic') return boards
  throw Error('Unknown edition')
}
export function orangeStop(b, x) {
  return b.orangeStops.reduce((best, p) => (Math.abs(p - x) < Math.abs(best - x) ? p : best))
}
export function angles(p) {
  return parts[p.kind]?.[1] || [0]
}
// Only new campaign pieces start facing a puzzle-specific direction.
// Picking up a placed toy, replaying a win or loading a draft keeps its angle.
export function trayAngle(b, layout, kind, tinker) {
  const start = tinker ? 0 : (b.facing?.[kind] ?? 0)
  if (!Array.isArray(start)) return start
  return start[layout.filter((p) => p.kind === kind && !p.fixed).length] ?? 0
}
export function hooks(b) {
  return b.n === 12 ? ['mask', 'quilt'] : b.hook ? [b.hook] : []
}
export function hookPoint(b, id) {
  if (b.challenge && b.n === 11 && id === 'quilt') return [1120, 449]
  if (id === 'lid') return [(b.bun || targets.bun)[0], (b.bun || targets.bun)[1] - 56]
  return targets[id]
}
export const sources = ['basket', 'wheel', 'seesaw']
export function outlet(p) {
  return p.kind === 'seesaw' ? [p.x - 120, p.y - 22] : p.kind === 'basket' ? [p.x - 80, p.y + 22] : [p.x, p.y]
}
export const ballKinds = ['ball', 'heavy', 'light', 'orange']
export const trayFor = (b, tinker, wins) => {
  if (!tinker) return b.tray
  const unlocked = new Set(b.tray)
  for (const other of b.challenge && !b.comparison ? challengeBoards : boards)
    if (wins[other.n]) {
      for (const k of [...other.tray, ...other.set.map((p) => p.kind)])
        if (parts[k] && k !== 'toaster') unlocked.add(k)
      if (other.plume) unlocked.add('feather')
    }
  return [...unlocked]
}
export function stock(b, layout, tinker, wins) {
  const tray = trayFor(b, tinker, wins)
  const loose = layout.filter((p) => !p.fixed)
  return [...new Set(tray)].map((kind) => {
    let count = tinker
      ? Math.min(12 - loose.length, (parts[kind][2] || 1) - loose.filter((p) => p.kind === kind).length)
      : tray.filter((k) => k === kind).length - loose.filter((p) => p.kind === kind).length
    if (ballKinds.includes(kind))
      count = Math.min(
        tinker ? 12 - loose.length : count,
        (tinker ? 2 : 1) - loose.filter((p) => ballKinds.includes(p.kind)).length,
      )
    if (
      (kind === 'mirror' && !b.ray) ||
      (kind === 'cord' &&
        (b.auto || (b.challenge && hooks(b).every((id) => b.set.some((p) => p.to === id))))) ||
      (kind === 'cord' && !hooks(b).length) ||
      (kind === 'feather' && !layout.some((p) => p.kind === 'basket'))
    )
      count = 0
    return { kind, count: Math.max(0, count) }
  })
}
export function fresh(b) {
  return b.set.map((p) => ({ ...p }))
}
export function scaleOf(b, p) {
  return p.s || (p.kind === 'rail' ? b.scale || 1 : 1)
}
export const snap = (v) => Math.round(v / 32) * 32
export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(v, hi))
// The first playtest allowed these two mounts on already occupied pegs.
// Retain those inventions on import, while preventing new overlaps in the editor.
function specialMount(b, kind, x, y) {
  return (
    (kind === 'basket' && x === 918 && y === 339) ||
    (kind === 'seesaw' && b.n === 11 && y === 320 && x >= 704 && x <= 1024)
  )
}
// Offsets from the toaster centre. The visible pad and its contact face share these edges.
export const paddle = { left: -132, right: -72, top: -22, travel: 13, seat: -111 }
export function toasterObstacle(x, y) {
  if (x < 144) return 'Keep the paddle on the board'
  const overlaps = (left, top, right, bottom) =>
    (x + 80 > left && x - 80 < right && y + 56 > top && y - 80 < bottom) ||
    (x + paddle.right > left && x + paddle.left < right && y > top && y + paddle.top < bottom)
  if (overlaps(437, 432, 483, 645)) return 'Keep the vent clear'
  if (overlaps(430, 200, 490, 260)) return 'Keep the pulley clear'
  if (overlaps(625, 209, 756, 250)) return 'Keep the latch clear'
}
export function placement(b, layout, k, x, y, restoreTinker = false, restoring = false) {
  if (k === 'feather') {
    let basket,
      best = 115
    for (const p of layout) {
      if (p.kind !== 'basket') continue
      const d = Math.hypot(p.x - x, p.y + 75 - y)
      if (d < best) {
        best = d
        basket = p
      }
    }
    return basket ? [basket.x, basket.y + 75, basket.id] : null
  }
  if (k === 'orange' && b.orangeStops) x = orangeStop(b, x)
  x = snap(x)
  y = snap(y)
  if (ballKinds.includes(k)) {
    y = 160
    if (b.n === 3 && x > 384) return null
  }
  if (k === 'rail' && b.water && (!b.challenge || b.comparison)) {
    for (const [gx, gy] of [
      [320, 288],
      [640, 416],
    ])
      if (Math.hypot(x - gx, y - gy) <= 70) {
        x = gx
        y = gy
      }
  }
  if (k === 'toaster') {
    if (!b.roomy) y = 512
    // Keep old shelf placements playable even at the edges. New drops
    // account for the extended paddle, vent, pulley and the latch itself.
    else if (!(restoring && y === 512) && toasterObstacle(x, y)) return null
  }
  if (k === 'basket' && x >= 864 && x <= 928 && y >= 288 && y <= 384) {
    if (layout.some((p) => p.kind === 'basket' && p.x > 840)) return null
    x = 918
    y = 339
  }
  const w =
    { rail: 190, drum: 112, seesaw: 146, wheel: 76, fan: 70, mirror: 80, basket: 112, toaster: 82 }[k] || 40
  const mount = specialMount(b, k, x, y)
  if (
    layout.some(
      (p) =>
        !['cord', 'feather'].includes(p.kind) &&
        Math.hypot(p.x - x, p.y - y) < 65 &&
        !(restoreTinker && (mount || (!p.fixed && specialMount(b, p.kind, p.x, p.y)))),
    )
  )
    return null
  if (mount) return [x, y]
  if (
    x < w + 16 ||
    y < 96 ||
    y > 640 ||
    x + w > 1380 ||
    (x + w > 956 && y > 344) ||
    (x + w > 1070 && y < 350)
  )
    return null
  return [x, y]
}
