import test from 'node:test'
import assert from 'node:assert/strict'
import { celebrationPose } from '../src/presentation.js'
import { routes, run, toastBreeze, drumBreeze } from './examples.js'

test('all victories settle loose objects without disturbing the winning machine', () => {
  for (const route of routes) {
    const s = run(route)
    const snapshot = structuredClone(s)
    for (const age of [0, 0.1, 0.32, 0.7, 2.5]) {
      assert.equal(celebrationPose(s, age, true), s)
      const pose = celebrationPose(s, age, false)
      s.balls.forEach((q, i) => {
        if (q.done || q.held) assert.equal(pose.balls[i], q)
        else if (age >= 0.7) assert.ok(pose.balls[i].done)
      })
    }
    assert.deepEqual(s, snapshot)
  }
})

test('the vent clears before the wind reaches Pip on either route', () => {
  for (const route of [toastBreeze, drumBreeze]) {
    const s = run(route)
    const start = celebrationPose(s, 0)
    const middle = celebrationPose(s, 0.1)
    assert.equal(start.open, 0)
    assert.ok(middle.open > 0 && middle.open < 1)
    assert.equal(middle.air[0].x + middle.air[0].len, 460)
    assert.deepEqual(celebrationPose(s, 0.32).air, s.air)
    assert.equal(celebrationPose(s, 0, true).open, 1)
  }
})

test('the slice returns to a clear slot or recedes at contact behind an obstruction', () => {
  const s = run(toastBreeze)
  const slice = () => celebrationPose(s, 0.6).toys.find((p) => p.kind === 'toaster').toast
  assert.deepEqual(slice(), [s.toaster.x, s.toaster.y - 38, 0])
  s.toys.push({ kind: 'drum', x: s.toaster.x, y: 384 })
  assert.deepEqual(slice(), [...s.toaster.toast, 0, 0])
})
