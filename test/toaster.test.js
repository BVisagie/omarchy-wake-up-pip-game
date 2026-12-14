import { test } from 'node:test'
import assert from 'node:assert/strict'
import { boards, fresh, makePiece, placement, toasterObstacle } from '../src/boards.js'
import { machine, step, toastTop } from '../src/sim.js'
import { validLayout } from '../src/save.js'
import { design, drumBreeze } from './examples.js'

const board = boards[5]
const rail = makePiece('rail', 320, 320)
const drum = makePiece('drum', 736, 640)
const toaster = makePiece('toaster', 864, 608)
const events = (s) => s.events.map((e) => e.name)
function finish(s) {
  while (!s.outcome) step(s)
  return s
}

test('Morning 6 screenshot: the ball clears the paddle, then bounces on the drum in either build order', () => {
  for (const pair of [
    [drum, toaster],
    [toaster, drum],
  ]) {
    const s = machine(board, [...fresh(board), rail, ...pair])
    const ball = s.balls[0]
    while (!s.outcome && !events(s).includes('drum')) step(s)
    assert.ok(events(s).includes('drum'))
    assert.ok(ball.vy < 0 && !ball.done && !ball.held)
    assert.equal(s.lastContact[1], drum.y)
    assert.ok(!events(finish(s)).includes('toast'))
    assert.equal(s.outcome, 'miss')
  }
})
test('Morning 6 accepts a drum rebound without toast', () => {
  const layout = design(drumBreeze)
  assert.ok(validLayout(board, layout, false, {}))
  const s = finish(machine(board, layout))
  assert.equal(s.outcome, 'breeze')
  assert.deepEqual(
    events(s).filter((e) => e !== 'snore'),
    ['roll', 'drum', 'click', 'breeze'],
  )
  const noFan = finish(
    machine(
      board,
      layout.filter((p) => p.kind !== 'fan'),
    ),
  )
  assert.equal(noFan.open, 1)
  assert.equal(noFan.outcome, 'miss')
})
test('Morning 6 screenshot: after removing the toaster, raising the drum brings the ball on target', () => {
  const setup = [...fresh(board), makePiece('rail', 320, 352)]
  const low = makePiece('drum', 608, 608)
  const pop = finish(machine(board, [...setup, low, makePiece('toaster', 640, 480)]))
  assert.equal(pop.outcome, 'breeze')
  assert.ok(events(pop).includes('toast'))
  assert.equal(finish(machine(board, [...setup, low])).outcome, 'miss')
  for (const y of [512, 544, 576]) {
    const s = finish(machine(board, [...setup, { ...low, y }]))
    assert.equal(s.outcome, 'breeze')
    assert.ok(events(s).includes('drum'))
  }
})
test('the latch trips once on a rising strike, including the rounded ends, only in the kitchen vent puzzle', () => {
  for (const [x, y, vx, vy, hit] of [
    [690, 275, 0, -600, true],
    [620, 269, 0, -600, true],
    [760, 269, 0, -600, true],
    [784, 244, 0, -600, false],
    [690, 183, 0, 600, false],
    [599, 230, 600, 0, false],
  ]) {
    for (const b of [board, boards[4]]) {
      const s = machine(b, [makePiece('ball', x, y), makePiece('ball', x, y, 'second')])
      for (const q of s.balls) Object.assign(q, { vx, vy })
      step(s)
      const expected = Number(hit && b.n === 6)
      assert.equal(s.open, expected)
      assert.equal(events(s).filter((e) => e === 'click').length, expected)
    }
  }
})
test('passing a paddle from the side or below does not press it', () => {
  for (const [x, y, vx, vy] of [
    [724, 596, 240, 0],
    [752, 625, 0, -500],
    [752, 582, 0, 500],
  ]) {
    const s = machine(board, [...fresh(board), toaster])
    Object.assign(s.balls[0], { x, y, vx, vy })
    step(s)
    assert.ok(!events(s).includes('toast'))
    assert.ok(!s.balls[0].done)
  }
})
test('a direct hit visibly presses the paddle once and leaves the ball resting on it', () => {
  const s = finish(machine(board, [...fresh(board), rail, makePiece('toaster', 704, 512)]))
  const ball = s.balls[0]
  assert.equal(s.outcome, 'breeze')
  assert.equal(events(s).filter((k) => k === 'toast').length, 1)
  assert.equal(ball.done, false)
  assert.equal(ball.held?.kind, 'toaster')
  assert.equal(ball.vy, 0)
  assert.ok(ball.x < 704 - 78 && ball.y < 512)
})
test('the toaster has free height and keeps clear of the vent, the pulley and the latch', () => {
  const base = [...fresh(board), makePiece('rail', 320, 320)]
  const wins = []
  for (let y = 96; y <= 640; y += 32)
    for (let x = 128; x <= 1024; x += 32) {
      const pos = placement(board, base, 'toaster', x, y)
      if (!pos) continue
      assert.deepEqual(pos, [x, y])
      const layout = [...base, makePiece('toaster', x, y)]
      assert.ok(validLayout(board, layout, false, {}))
      if (finish(machine(board, layout)).outcome === 'breeze') wins.push(pos)
    }
  assert.deepEqual(wins, [
    [640, 416],
    [640, 448],
    [672, 448],
    [704, 480],
    [704, 512],
    [736, 512],
    [736, 544],
  ])
  assert.equal(placement(board, base, 'toaster', 704, 224), null)
  assert.match(toasterObstacle(704, 288), /latch/)
  assert.match(toasterObstacle(448, 224), /pulley/)
  for (const x of [128, 448]) {
    assert.equal(placement(board, base, 'toaster', x, 512), null)
    assert.ok(!validLayout(board, [...base, makePiece('toaster', x, 512)], false, {}))
  }
})
test('a high toast launch hits the roof visibly, returns to its slot and misses', () => {
  const layout = [...fresh(board), makePiece('toaster', 320, 288)]
  const s = machine(board, layout)
  let min = Infinity
  const p = s.toys.at(-1)
  while (!s.outcome) {
    step(s)
    if (p.toast) min = Math.min(p.toast[1], min)
  }
  assert.equal(s.outcome, 'miss')
  assert.ok(p.bump)
  assert.equal(p.toast, null)
  assert.ok(Math.abs(min - toastTop(288)) < 0.1 && min >= 44)
})
