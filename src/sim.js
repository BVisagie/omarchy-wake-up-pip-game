// Fixed-step tabletop simulation. Input is a snapshot, output is state and sound events.
// Rolling and free flight use the same units as the drawings. Hinged toys have stops.
import { angles, scaleOf, ballKinds, targets, clamp, paddle, latchBar } from './boards.js'
export const stepTime = 1 / 120
const gravity = 930
const challengePhysics = (b) => b.challenge && !b.comparison
const near = (x, y, X, Y, r) => Math.hypot(x - X, y - Y) <= r
const rad = (a) => (a * Math.PI) / 180
const approach = (value, dest, rate) => value + clamp(dest - value, -rate, rate)
function spawn(p, r = 30) {
  return { x: p.x, y: p.y, vx: 0, vy: 0, r, kind: p.kind, spin: 0, id: p.id, held: false, done: false }
}
/**
 * Build a run from an immutable editor snapshot. Distances are in stage pixels.
 * @param {import('./boards.js').Board} b
 * @param {import('./boards.js').Piece[]} layout
 * @param {number} phase Breath cycle fraction at the moment Run starts.
 */
export function machine(b, layout, phase = 0) {
  const toys = layout.filter((p) => p.kind !== 'cord').map((p) => ({ ...p }))
  const balls = toys
    .filter((p) => ballKinds.includes(p.kind))
    .map((p) => spawn(p, p.kind === 'heavy' ? 34 : p.kind === 'light' ? 24 : 30))
  const s = {
    b,
    layout,
    toys,
    toaster: toys.find((p) => p.kind === 'toaster'),
    balls,
    tick: 0,
    t: 0,
    phase,
    breath: phase,
    hits: 0,
    events: [],
    trace: [],
    outcome: '',
    at: 0,
    air: [],
    ribbon: [],
    ray: [],
    spots: [],
    drops: 0,
    cloud: 0,
    door: 0,
    quilt: 0,
    mask: 0,
    cap: 0,
    open: 0,
    blind: 0,
    shutter: 0,
    lid: b.n === 12 ? 1 : 0,
    tilt: 0,
    lever: 0,
    flung: 0,
  }
  for (const p of toys)
    Object.assign(p, {
      load: 0,
      down: 0,
      flash: 0,
      turn: 0,
      clicks: 0,
      drive: 0,
      angle: angles(p)[p.a] || 0,
      pluck: 0,
    })
  s.segs = toys
    .filter((p) => p.kind === 'rail')
    .map((p) => {
      const a = rad(p.angle)
      return { ...p, m: Math.tan(a), half: 190 * Math.cos(a) * scaleOf(b, p) }
    })
  if (challengePhysics(b)) fanStreams(s)
  return s
}
// Pictures from earlier builds can depend on the old proximity trigger.
// Only use it to play a stored win that would otherwise turn into a miss.
export function replayMachine(b, layout, phase) {
  const replay = machine(b, layout, phase)
  if (replay.toaster) {
    const check = machine(b, layout, phase)
    while (!check.outcome) step(check)
    replay.legacyReplay = check.outcome === 'miss'
  }
  return replay
}
function cue(s, name, x = 720, strength = 1) {
  s.events.push({ name, x, strength, tick: s.tick })
}
function wake(s, kind) {
  if (s.outcome) return
  s.outcome = kind
  s.at = s.t
  cue(s, kind, 980)
}
function bouncePower(s, p) {
  return s.b.n === 4 ? -664 : -840
}
// The preview and flight share the same stroke. Leave the top crust visible
// when a high toaster launches a slice into the roof of the clock.
const toastSpeed = 730,
  toastGravity = 1020,
  roof = 44
export function toastTop(y) {
  return Math.max(roof, y - 25 - toastSpeed ** 2 / (2 * toastGravity))
}
function trialToast(s, p, elapsed) {
  const start = p.y - 25
  const top = toastTop(p.y)
  const riseTime =
    (toastSpeed - Math.sqrt(Math.max(0, toastSpeed ** 2 - 2 * toastGravity * (start - top)))) / toastGravity
  const rising = elapsed < riseTime
  const y = rising
    ? start - toastSpeed * elapsed + (toastGravity * elapsed ** 2) / 2
    : top + (toastGravity * (elapsed - riseTime) ** 2) / 2
  p.toast = !rising && y >= start ? null : [p.x, y]
  if (!rising && top === roof && !p.bump) {
    p.bump = s.t
    s.lastContact = [p.x, roof]
    cue(s, 'click', p.x, 0.45)
  }
  return rising && start > targets.latch[1] && near(p.x, y, ...targets.latch, 53)
}
// A ball must cross the top of the pad on the way down. Resolve competing
// drum and paddle contacts in flight order, independent of placement order.
function pressesPaddle(s, q, prevX, prevY) {
  const p = s.toaster
  if (!p || p.pluck || q.held) return false
  if (s.legacyReplay) return near(q.x, q.y, p.x - 112, p.y - 12, q.r + 31)
  const face = p.y + paddle.top
  const start = prevY + q.r
  if (q.vy <= 0 || q.y <= prevY || start > face || q.y + q.r < face) return false
  const xAt = (height) => prevX + ((q.x - prevX) * (height - start)) / (q.y - prevY)
  const offset = xAt(face) - p.x
  if (offset < paddle.left || offset > paddle.right) return false
  return !s.toys.some(
    (d) => d.kind === 'drum' && start <= d.y && d.y <= face && Math.abs(xAt(d.y) - d.x) < 105,
  )
}

function openLatch(s, x) {
  if (s.open) return
  s.open = 1
  s.latchHit = clamp(x, latchBar.left, latchBar.right)
  cue(s, 'click', s.latchHit)
}

// Only an upward strike on the underside trips the latch. Include the
// rounded ends, so a rebound can just clip the bar on either side.
function strikesLatch(q, prevX, prevY) {
  const { left, right, y, radius } = latchBar
  if (q.y >= prevY || q.y <= y || q.kind === 'drop') return false
  const touches = (x, cy) => near(x, cy, clamp(x, left, right), y, q.r + radius)
  return touches(q.x, q.y) && !touches(prevX, prevY)
}

// A fast drop can cross the lip and leave the rail's span within one tick.
// Test the sloping surface at the crossing, taking the first rail in flight.
function dropLanding(s, q, x, y) {
  let first = Infinity
  for (const p of s.segs) {
    if (p.id === q.last) continue
    const gap = p.y + (x - p.x) * p.m - q.r * Math.hypot(1, p.m) - y
    const fall = q.y - y - (q.x - x) * p.m
    // Keep the one-pixel seating tolerance when the spout touches a gutter.
    if (fall <= 0 || gap < -1 || gap > fall) continue
    const t = Math.max(0, gap / fall)
    if (t >= first || Math.abs(x + (q.x - x) * t - p.x) > p.half + 2) continue
    first = t
    q.rail = p
  }
  if (q.rail) {
    q.x = x + (q.x - x) * first
    const p = q.rail
    q.y = p.y + (q.x - p.x) * p.m - q.r * Math.hypot(1, p.m)
  }
}
function crossesNose(q, x, y) {
  const dx = q.x - x,
    dy = q.y - y
  const t = clamp(((974 - x) * dx + (548 - y) * dy) / (dx * dx + dy * dy || 1))
  return near(x + t * dx, y + t * dy, 974, 548, 42)
}
function limitDropSpeed(q) {
  const speed = Math.hypot(q.vx, q.vy)
  if (speed > 1600) {
    q.vx *= 1600 / speed
    q.vy *= 1600 / speed
  }
}
function roll(s, q, dt) {
  if (q.done || q.held) return
  const windyDrop = q.kind === 'drop' && challengePhysics(s.b)
  const prev = q.y,
    prevX = q.x
  if (q.rail) {
    const p = q.rail
    const a = (gravity * p.m) / (1 + p.m * p.m) / 1.4
    q.vx += a * dt
    q.vy = q.vx * p.m
    if (windyDrop) limitDropSpeed(q)
    q.x += q.vx * dt
    q.y = p.y + (q.x - p.x) * p.m - q.r * Math.hypot(1, p.m)
    if (Math.abs(q.x - p.x) > p.half + q.r * Math.sin(Math.abs(rad(p.angle)))) {
      q.rail = null
      q.last = p.id
    }
  } else {
    if (windyDrop) {
      const wind = s.air.find((f) => airHit(f, q.x, q.y))
      if (wind) {
        q.vx += wind.c * 2200 * dt
        q.vy += wind.d * 2200 * dt
        q.blown = s.t
      }
    }
    q.vy += gravity * dt
    if (windyDrop) limitDropSpeed(q)
    q.x += q.vx * dt
    q.y += q.vy * dt
    if (windyDrop) dropLanding(s, q, prevX, prev)
    else {
      for (const p of s.segs) {
        if (q.last === p.id || Math.abs(q.x - p.x) > p.half + 2) continue
        const h = p.y + (q.x - p.x) * p.m - q.r * Math.hypot(1, p.m)
        if (prev <= h + 1 && q.y >= h && q.vy > p.m * q.vx) {
          q.rail = p
          q.y = h
          break
        }
      }
    }
    if (q.rail) {
      q.vx = q.kind === 'drop' ? Math.max(0, q.vx) * 0.95 : 0
      q.vy = 0
      s.lastContact = [q.x, q.y + q.r]
      cue(s, 'roll', q.x, q.kind === 'drop' ? 0.36 : 0.9)
    }
  }
  q.spin += (q.vx * dt) / q.r
  if (s.tick % 6 === 0 && s.trace.length < 250) s.trace.push([q.x, q.y])
  if (s.b.n === 6 && !s.open && strikesLatch(q, prevX, prev)) {
    openLatch(s, q.x)
    q.vy *= -0.4
    q.rail = null
    return
  }
  if (pressesPaddle(s, q, prevX, prev)) {
    const p = s.toaster
    p.pluck = s.t
    p.contact = clamp(q.x - p.x, paddle.left, paddle.right)
    q.held = p
    q.rail = null
    q.vx = q.vy = 0
    s.lastContact = [p.x + p.contact, p.y + paddle.top]
    cue(s, 'toast', p.x)
    return
  }
  for (const p of s.toys) {
    const x = q.x - p.x
    if (p.kind === 'drum' && Math.abs(x) < 105 && q.vy > 0 && prev + q.r <= p.y + 1 && q.y + q.r >= p.y) {
      p.flash = 1
      q.rail = null
      q.y = p.y - q.r
      const aim = p.kick || p.angle
      q.vx = p.kick ? 378 : aim ? aim * 155 : q.vx * (s.b.n === 4 ? 0.15 : 0.53)
      q.vy = p.kick ? -695 : bouncePower(s, p)
      q.last = null
      s.lastContact = [q.x, q.y + q.r]
      cue(s, 'drum', q.x)
    }
    if (
      p.kind === 'basket' &&
      q.kind !== 'drop' &&
      !p.load &&
      Math.abs(x) < 89 &&
      prev <= p.y &&
      q.y >= p.y &&
      q.vy > 0
    ) {
      q.held = p
      p.load = 1
      p.flash = 1
      q.rail = null
      s.lastContact = [q.x, q.y + q.r]
      cue(s, 'catch', q.x)
    }
    if (
      p.kind === 'seesaw' &&
      !p.load &&
      Math.abs(x) < 154 &&
      Math.abs(x) > 46 &&
      prev + q.r <= p.y - 9 &&
      q.y + q.r >= p.y - 9
    ) {
      p.side = Math.sign(x)
      q.held = p
      p.load = ['heavy', 'orange'].includes(q.kind) ? 1 : 0.23
      p.flash = 1
      s.lastContact = [q.x, q.y + q.r]
      cue(s, 'lever', q.x, p.load)
      q.rail = null
    }
  }
  if (q.kind === 'drop' && (windyDrop ? crossesNose(q, prevX, prev) : near(q.x, q.y, 974, 548, 42))) {
    q.done = true
    s.hits++
    s.lastDrop = s.t
    cue(s, 'drip', q.x)
    if (s.hits >= (s.b.n === 7 ? 3 : 1)) wake(s, 'cold')
  }
  if (windyDrop && (q.y <= -q.r || q.x > 1440 || q.x < 0)) {
    q.done = true
  } else if (q.x > 1440 || q.x < 0 || q.y + q.r > 721) {
    q.done = true
    s.spots.push([q.x, 715])
    cue(s, q.kind === 'drop' ? 'drip' : 'drop', q.x, 0.45)
  }
}
function airHit(stream, x, y) {
  const dx = x - stream.x,
    dy = y - stream.y
  const l = dx * stream.c + dy * stream.d
  return l >= 0 && l < stream.len && Math.abs(dx * stream.d - dy * stream.c) < stream.width
}
function challengeJetLength(s, p, c, d) {
  // Measure from the fan centre, including the 49 units inside the housing.
  let end = 840 + 49
  if (c > 0.001) {
    const side = (987 - p.x) / c
    if (side >= 0 && p.y + side * d >= 407) end = Math.min(end, side)
  }
  if (d > 0.001) {
    const cap = (407 - p.y) / d
    if (cap >= 0 && p.x + cap * c >= 987) end = Math.min(end, cap)
  }
  if (s.b.n === 6 && s.open < 0.8 && Math.abs(c) > 0.001) {
    const vent = (460 - p.x) / c
    const y = p.y + vent * d
    if (vent >= 0 && y >= 458 && y <= 621) end = Math.min(end, vent)
  }
  return Math.max(0, end - 49)
}
function fanStreams(s) {
  const b = s.b
  s.air = []
  for (const p of s.toys)
    if (p.kind === 'fan') {
      const c = Math.cos(rad(p.angle)),
        d = Math.sin(rad(p.angle))
      let len = 840
      if (challengePhysics(b)) len = challengeJetLength(s, p, c, d)
      else {
        if (c > 0.99) len = Math.min(len, 987 - p.x - 49)
        if (b.n === 6 && s.open < 0.8 && p.x < 460 && c > 0.99) len = Math.max(0, 460 - p.x - 49)
      }
      s.air.push({ x: p.x + c * 49, y: p.y + d * 49, c, d, len, width: 48 })
    }
}
function flow(s, dt) {
  const b = s.b
  // Challenge also shows these jets before Run. Only the vent can change their reach.
  if (!challengePhysics(b) || b.n === 6) fanStreams(s)
  const ex = s.breath > 0.5
  const snore = { x: 955, y: 544, c: -1, d: 0, len: 648, width: 66 }
  const feeds = (x, y) => s.air.some((f) => airHit(f, x, y))
  for (const p of s.toys)
    if (p.kind === 'wheel') {
      const breath = airHit(snore, p.x, p.y)
      const wind = feeds(p.x, p.y)
      if ((breath && ex) || wind) p.turn += dt * 310
      if (wind) p.drive += dt
      if ((p.drive >= 1.76 || (breath && ex && !p.ex)) && p.clicks < 3) {
        p.clicks++
        p.drive = 0
        cue(s, 'gear', p.x)
      }
      p.ex = ex
      p.down = approach(p.down, p.clicks / 3, dt * 1.65)
    }
  if (b.cloud) {
    const jet = s.air.find((f) => airHit(f, 704, 320) && (!challengePhysics(b) || Math.abs(f.c) > 0.001))
    if (jet) {
      if (!s.cloud) cue(s, 'cloud', 704)
      const direction = challengePhysics(b) ? Math.sign(jet.c) : 1
      s.cloud = clamp(s.cloud + direction * dt * 0.88, -1, 1)
    }
  }
  if (b.wind) {
    const strong = b.n === 3 || feeds(b.n === 6 ? 920 : 967, b.n === 6 ? 544 : 481)
    const clear = b.n === 3 ? s.cap : b.n === 6 ? s.open : s.quilt
    if (clear > 0.88 && strong) wake(s, 'breeze')
  }
  if (b.food && s.lid > 0.84) {
    const [x, y] = b.bun || targets.bun
    let px = x,
      py = y - 54
    s.scentAt ??= s.t
    s.ribbon = [[px, py]]
    for (let i = 0; i < Math.min(90, Math.floor((s.t - s.scentAt) * 48)); i++) {
      const jet = s.air.find((f) => airHit(f, px, py))
      px += jet ? jet.c * 8 : 0
      py += jet ? jet.d * 8 - 0.45 : -7
      if (py < 75 || px < 30 || px > 1380 || px > 987) break
      if (s.segs.some((p) => Math.abs(px - p.x) < p.half && Math.abs(py - p.y - (px - p.x) * p.m) < 7)) break
      s.ribbon.push([px, py])
      if (near(px, py, 974, 548, 39) && (b.n !== 12 || s.quilt > 0.8)) {
        wake(s, 'scent')
        break
      }
    }
  }
}
// A ray can meet the mounted mirror and a loose Tinker mirror in either order.
// Use exactly the same finite segments for the chalk preview and the moving light.
export function sunbeam(s) {
  const mirrors = s.toys.filter((p) => p.kind === 'mirror')
  let x = 704,
    y = 125,
    dx = 0,
    dy = 1
  const points = [[x, y]]
  const clearance = challengePhysics(s.b) ? Math.abs(s.cloud) : s.cloud
  if (s.b.cloud && clearance < 0.7) return { points: [...points, [704, 320]], hit: false }
  for (let turn = 0; turn <= mirrors.length; turn++) {
    let dist = turn ? 355 : 600,
      hit
    for (const m of mirrors) {
      const a = rad(m.angle),
        c = Math.cos(a),
        d = Math.sin(a)
      const cross = dx * d - dy * c
      // At a parallel detent the silvered edge lets the beam pass through.
      if (Math.abs(cross) < 1e-6) continue
      const t = ((m.x - x) * d - (m.y - y) * c) / cross
      const u = ((m.x - x) * dy - (m.y - y) * dx) / cross
      if (t > 0.01 && t < dist && Math.abs(u) <= 75) {
        dist = t
        hit = a
      }
    }
    const contact = clamp((1044 - x) * dx + (522 - y) * dy, 0, dist)
    if (near(x + contact * dx, y + contact * dy, 1044, 522, 38)) {
      points.push([x + contact * dx, y + contact * dy])
      return { points, hit: true }
    }
    x += dx * dist
    y += dy * dist
    points.push([x, y])
    if (hit === undefined) break
    const a = 2 * hit - Math.atan2(dy, dx)
    dx = Math.cos(a)
    dy = Math.sin(a)
  }
  return { points, hit: false }
}
function light(s) {
  const b = s.b
  if (!b.sun) return
  if (!b.ray) {
    if (s.blind > 0.98) wake(s, 'light')
    return
  }
  const ray = sunbeam(s)
  s.ray = ray.points
  if (ray.hit && (b.n === 12 ? s.mask > 0.88 : s.shutter > 0.9)) wake(s, 'light')
}
function drive(s, dt) {
  const b = s.b
  if (b.n === 11) s.door = clamp((s.t - 1) * 2) * clamp((5 - s.t) * 2)
  for (const p of s.toys) {
    p.flash = Math.max(0, p.flash - dt * 3)
    if (p.kind === 'basket') {
      if (p.load)
        p.down = 1 - Math.exp((-6 * (1 - p.flash)) / 3) * Math.cos((13 * (1 - p.flash)) / 3) * p.flash
      const plume = (p.fixed && b.plume) || s.toys.some((f) => f.kind === 'feather' && f.parent === p.id)
      if (plume) {
        p.swing = 46 * Math.sin(s.breath * 2 * Math.PI)
        p.tip = [
          p.x - 12 + 90 * Math.sin(rad(p.swing)),
          p.y + 104 + 42 * p.down + 90 * Math.cos(rad(p.swing)),
        ]
        if ((!p.load || p.down > 0.95) && near(...p.tip, 974, 548, 19) && !(b.n === 12 && s.quilt < 0.8))
          wake(s, 'tickle')
      }
    }
    if (p.kind === 'seesaw') {
      if (b.n === 11) {
        let offset = 870 - p.x
        // The door descends onto either end, pulling only the left-hand hook.
        if (Math.abs(offset) > 55 && Math.abs(offset) < 158 && Math.abs(p.y - 320) < 55) {
          p.side = Math.sign(offset)
          p.load = s.door
        }
      }
      p.down = approach(p.down, p.load, dt * 3)
      if (p.side === -1) {
        if (b.n === 3) {
          if (!s.cap && p.down) cue(s, 'cap')
          s.cap = p.down
        }
        if (b.n === 8) s.tilt = p.down
      }
    }
    if (p.kind === 'toaster' && p.pluck) {
      const u = s.t - p.pluck
      p.down = 1 - (1 - clamp(u / 0.12)) ** 3
      if (!b.roomy) p.toast = [p.x, p.y - 25 - 730 * u + 510 * u * u]
      if (b.roomy ? trialToast(s, p, u) : near(...p.toast, ...targets.latch, 53)) openLatch(s, p.x)
    }
  }
  for (const q of s.balls)
    if (q.held) {
      const p = q.held
      if (p.kind === 'toaster') {
        q.x = p.x + p.contact + (paddle.seat - p.contact) * p.down
        q.y = p.y + paddle.top + paddle.travel * p.down - q.r
        continue
      }
      q.x = p.kind === 'basket' ? p.x : p.x + p.side * 114
      q.y = p.kind === 'basket' ? p.y + 42 * p.down : p.y - q.r - 13 + 27 * p.down
    }
  for (const line of s.layout.filter((p) => p.kind === 'cord')) {
    const p = s.toys.find((p) => p.id === line.from)
    if (p && !(p.kind === 'seesaw' && p.side !== -1)) {
      if (line.to === 'lid' && !s.lid && p.down > 0) cue(s, 'lid', p.x)
      s[line.to] = clamp(p.down)
    }
  }
  if (b.auto) s.shutter = s.toys.find((p) => p.kind === 'wheel')?.down || 0
}
export function step(s) {
  if (s.outcome) return
  const dt = stepTime
  s.tick++
  s.t = s.tick * dt
  const old = s.breath
  s.breath = (s.phase + s.t / 1.76) % 1
  if (s.breath < old || s.tick === 1) cue(s, 'snore', 980, 0.58)
  if (s.b.water && (s.b.n === 7 || s.tilt > 0.75) && s.drops < 3 && s.t >= (s.nextDrop || 0.32)) {
    const [x, y] = s.b.spout
    s.balls.push(spawn({ x, y, id: 'drop' + s.drops, kind: 'drop' }, 14))
    s.drops++
    s.nextDrop = s.t + 0.44
    cue(s, 'water', x)
  }
  for (const q of s.balls) roll(s, q, dt)
  drive(s, dt)
  flow(s, dt)
  light(s)
  const busy = s.balls.some((q) => !q.done && !q.held)
  const firstTooth = s.b.n === 9 && challengePhysics(s.b) && s.t <= 2.3
  const active = s.toys.some(
    (p) =>
      (p.kind === 'seesaw' && p.down < p.load) ||
      (p.kind === 'wheel' && p.clicks > 0 && p.clicks < 3) ||
      (firstTooth && p.kind === 'wheel' && !p.clicks && p.drive > 0) ||
      (p.pluck && s.t < p.pluck + 1.6) ||
      (p.tip && p.load),
  )
  const winding = s.toys.some((p) => p.kind === 'wheel' && p.clicks)
  const end = s.b.n === 11 ? 5.1 : s.b.sun && winding ? 6.4 : s.b.food ? 4.4 : s.b.n === 10 ? 2.3 : 1.55
  if (!s.outcome && !s.tinker && ((s.t > end && !busy && !active) || s.t > 10)) {
    s.outcome = 'miss'
    s.at = s.t
    cue(s, 'miss')
  }
}
