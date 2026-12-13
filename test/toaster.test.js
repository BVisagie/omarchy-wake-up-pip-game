import { test } from 'node:test'
import assert from 'node:assert/strict'
import { boards, fresh, makePiece } from '../src/boards.js'
import { machine, step } from '../src/sim.js'

const board = { ...boards[5], roomy: true }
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
  for (const b of [boards[5], board]) {
    const s = finish(machine(b, [...fresh(b), rail, makePiece('toaster', 704, 512)]))
    const ball = s.balls[0]
    assert.equal(s.outcome, 'breeze')
    assert.equal(events(s).filter((k) => k === 'toast').length, 1)
    assert.equal(ball.done, false)
    assert.equal(ball.held?.kind, 'toaster')
    assert.equal(ball.vy, 0)
    assert.ok(ball.x < 704 - 78 && ball.y < 512)
  }
})
