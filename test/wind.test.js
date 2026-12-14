import { test } from 'node:test'
import assert from 'node:assert/strict'
import { boards, trialBoards, comparisonBoards, challengeBoards, fresh, makePiece } from '../src/boards.js'
import { machine, step, stepTime, sunbeam } from '../src/sim.js'

const [vent, tea, recipe, reflection, sky] = challengeBoards.slice(5)
const fan = (x, y, a = 0) => makePiece('fan', x, y, 'fan', { a })
const cord = (from, to) => makePiece('cord', 0, 0, 'line', { from, to })
const mirror = makePiece('mirror', 704, 512, 'mirror', { a: 1 })
function play(b, layout, phase = 0) {
  const s = machine(b, layout, phase)
  while (!s.outcome) step(s)
  return s
}
function drop(s, x, y, vx = 0, vy = 0) {
  const q = { kind: 'drop', id: 'water', r: 14, spin: 0, x, y, vx, vy }
  s.balls.push(q)
  return q
}

test('only Challenge airborne drops receive the first overlapping stream in saved order', () => {
  const right = fan(96, 224)
  const left = { ...fan(480, 224, 4), id: 'other' }
  for (const edition of [boards, trialBoards, comparisonBoards, challengeBoards]) {
    const b = edition[6]
    for (const [first, second, sign] of [
      [right, left, 1],
      [left, right, -1],
    ]) {
      const s = machine(b, [first, second, makePiece('ball', 256, 224)])
      s.tinker = true
      while (!s.drops) step(s)
      const [ball, q] = s.balls
      assert.equal(ball.vx, 0)
      assert.equal(q.vx, b === tea ? sign * 2200 * stepTime : 0)
      assert.equal(q.blown, b === tea ? s.t : undefined)
    }
  }
  const s = machine(tea, [right, makePiece('rail', 320, 256)])
  const q = drop(s, 320, 256 - 14 * Math.hypot(1, s.segs[0].m))
  q.rail = s.segs[0]
  step(s)
  assert.ok(q.vx > 0 && q.vx < 2)
  assert.equal(q.blown, undefined)
})

test('drops respect the vector speed limit and leave the stage through the roof or either side', () => {
  const s = machine(tea, [fan(96, 224)])
  const fast = drop(s, 320, 224, 960, 1280)
  const exits = [drop(s, 320, -10, 0, -1600), drop(s, 4, 192, -1600), drop(s, 1438, 320, 1600)]
  step(s)
  assert.ok(Math.abs(Math.hypot(fast.vx, fast.vy) - 1600) < 1e-8)
  assert.ok(Math.hypot(fast.x - 320, fast.y - 224) <= 1600 * stepTime + 1e-8)
  assert.ok(exits.every((q) => q.done))
  assert.equal(s.hits, 0)
  assert.deepEqual(s.spots, [])
})

test('a fast drop catches a rail lip only if its path crosses inside the span', () => {
  const s = machine(tea, [makePiece('rail', 320, 320)])
  const p = s.segs[0]
  const x = p.x + p.half - 4
  const y = p.y + (x - p.x) * p.m - 14 * Math.hypot(1, p.m)
  const lip = drop(s, x, y - 1, 1200, 960)
  const beyond = drop(s, x, y - 4, 1200, 960)
  step(s)
  assert.equal(lip.rail, p)
  assert.ok(lip.x <= p.x + p.half + 2)
  assert.equal(beyond.rail, undefined)
})

test('a grazing nose hit between ticks wins once, even when cinnamon arrives on that tick', () => {
  for (const [y, expected] of [
    [506.2, 'cold'],
    [505.8, 'scent'],
  ]) {
    const s = machine(recipe, [fan(128, 544)])
    s.lid = 1
    s.scentAt = -2
    const q = drop(s, 967.5, y, 1560, -930 * stepTime)
    step(s)
    assert.ok(Math.hypot(q.x - 974, q.y - 548) > 42)
    assert.ok(s.ribbon.at(-1)[0] > 934)
    assert.equal(s.outcome, expected)
    assert.deepEqual(
      s.events.map((e) => e.name).filter((e) => ['cold', 'scent'].includes(e)),
      [expected],
    )
  }
})

test('the preview stream stops at the vent until release and clips at Pip on diagonals', () => {
  const s = machine(vent, fresh(vent))
  const end = (f) => f.x + f.c * f.len
  assert.equal(end(s.air[0]), 460)
  s.open = 1
  step(s)
  assert.equal(end(s.air[0]), 987)
  const diagonal = machine(tea, [fan(704, 224, 1)])
  assert.equal(end(diagonal.air[0]), 987)
})

test('both orders of fan and gutter give three blown drops', () => {
  for (const [x, y, fx, fy, windFirst] of [
    [352, 288, 224, 384, false],
    [640, 416, 96, 256, true],
  ]) {
    const layout = [makePiece('rail', x, y), fan(fx, fy)]
    const s = machine(tea, layout)
    while (!s.outcome && !s.balls[0]?.rail) step(s)
    assert.equal(Boolean(s.balls[0]?.blown), windFirst)
    while (!s.outcome) step(s)
    assert.equal(s.outcome, 'cold')
    assert.equal(s.hits, 3)
    assert.ok(s.balls.every((q) => q.blown))
    for (const p of layout) assert.equal(play(tea, [p]).outcome, 'miss')
  }
})

test('orange stops separate the lever and basket routes, including a gutter touching the spout', () => {
  for (const x of recipe.orangeStops) {
    const layout = fresh(recipe)
    layout.find((p) => p.kind === 'orange').x = x
    const lever = x >= 192 && x <= 256
    assert.equal(play(recipe, [...layout, fan(128, 320)]).outcome, lever ? 'cold' : 'miss')
    assert.equal(play(recipe, [...layout, makePiece('rail', 672, 384)]).outcome, lever ? 'cold' : 'miss')
    for (const source of ['seesaw', 'basket']) {
      const s = play(recipe, [...layout, cord(source, 'lid'), fan(128, 544)])
      assert.equal(s.outcome, (source === 'seesaw' ? lever : x >= 608) ? 'scent' : 'miss')
    }
  }
})

test('only a working fan buys time for the first tooth on Morning 9', () => {
  for (const extra of [[], [fan(192, 224)]]) {
    const s = play(reflection, [...fresh(reflection), mirror, ...extra])
    assert.equal(s.outcome, 'miss')
    assert.equal(s.tick, 187)
  }
  const layout = [...fresh(reflection), mirror, fan(192, 320)]
  const s = play(reflection, layout)
  assert.equal(s.outcome, 'light')
  const clicks = s.events.filter((e) => e.name === 'gear')
  assert.equal(clicks.length, 3)
  assert.equal(clicks[0].tick, Math.ceil(1.76 / stepTime))
  for (const edition of [boards, trialBoards, comparisonBoards]) {
    assert.equal(play(edition[8], layout).tick, 187)
  }
})

test('a cloud slides either way on its runner and ignores vertical jets', () => {
  for (const [wind, direction] of [
    [fan(192, 320), 1],
    [fan(960, 320, 4), -1],
    [fan(512, 128, 1), 1],
    [fan(896, 128, 3), -1],
    [fan(704, 128, 2), 0],
    [fan(704, 608, 6), 0],
  ]) {
    const s = play(sky, [...fresh(sky), wind])
    assert.equal(s.cloud, direction)
    assert.equal(sunbeam(s).hit, Boolean(direction))
    assert.equal(s.events.filter((e) => e.name === 'cloud').length, Math.abs(direction))
    assert.equal(s.outcome, 'miss')
  }
  for (const edition of [boards, trialBoards, comparisonBoards]) {
    assert.equal(play(edition[9], [fan(704, 608, 6)]).cloud, 1)
  }
})

test('a leftward stream clearing the cloud also powers the wheel across all twenty breath phases', () => {
  const layout = [...fresh(sky), fan(960, 320, 4), makePiece('wheel', 448, 320), cord('wheel', 'shutter')]
  for (let i = 0; i < 20; i++) assert.equal(play(sky, layout, i / 20).outcome, 'light')
})
