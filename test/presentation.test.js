import test from 'node:test'
import assert from 'node:assert/strict'
import { celebrationPose, hingeRig, hingePose, doorReturnAt, perchHeight } from '../src/presentation.js'
import { machine, step } from '../src/sim.js'
import { boards } from '../src/boards.js'
import { performanceFor } from '../tools/audio-render.js'
import { routes, run, design, toastBreeze, drumBreeze } from './examples.js'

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

const leverRoute = (x, y) => [11, 'breeze', ['seesaw', x, y], ['cord', 'seesaw', 'quilt'], ['fan', 320, 480]]
const leverPegs = [
  ...[928, 960, 992, 1024].map((x) => [x, 320]),
  ...[736, 768, 800].flatMap((x) => [288, 320, 352].map((y) => [x, y])),
]

test('the door meets each placed lever once, keeping its knob on the tilted plank', () => {
  for (const [x, y] of leverPegs) {
    const route = leverRoute(x, y)
    const s = machine(boards[10], design(route))
    const rig = hingeRig(s.layout)
    const [land] = rig.cues.find(([, name]) => name === 'doorLand')
    while (!s.outcome && s.tick < 180) {
      step(s)
      const { arm, toys, quilt } = hingePose(s, rig)
      const lever = toys.find((p) => p.kind === 'seesaw')
      if (s.tick < land) {
        assert.equal(lever.down, 0)
        assert.ok(arm.y + 16 < y - 6)
      } else {
        const a = (14 * Math.PI * lever.down) / 180
        const top = y + Math.abs(x - arm.x) * Math.tan(a) - 6 / Math.cos(a)
        assert.ok(Math.abs(arm.y + 16 - top) < 0.001)
      }
      assert.equal(quilt, x > 870 ? lever.down : 0)
    }
    const result = run(route)
    assert.equal(result.outcome, x > 870 ? 'breeze' : 'miss')
    for (const speed of [0.5, 1, 2]) {
      const { events } = performanceFor(route, speed, result)
      const times = (key) => events.filter((e) => e[1] === key).map((e) => e[0])
      assert.deepEqual(times('doorSlide'), [1 / speed])
      assert.deepEqual(times('doorLand'), [land / 120 / speed])
      assert.deepEqual(times('doorReturn'), x > 870 ? [] : [4.5 / speed])
      assert.equal(events.at(-1)[3], x > 870 ? 'won' : 'miss')
    }
  }
})

test('the returning arm continues from the winning frame and leaves the quilt open', () => {
  const s = run(leverRoute(992, 320))
  const rig = hingeRig(s.layout)
  const pose = (age, reduced = false) => hingePose(s, rig, age, reduced)
  assert.equal(s.tick, 173)
  assert.deepEqual(pose(0), pose(null))
  assert.deepEqual(pose(2, true), pose(0))
  const full = pose(doorReturnAt)
  assert.equal(full.door, 1)
  assert.ok(perchHeight(full.arm, 968) > perchHeight(full.arm, 995))
  assert.ok(pose(0.82).door < 1)
  assert.equal(pose(1.1).door, 0)
  assert.equal(pose(1.1).toys.find((p) => p.kind === 'seesaw').down, 0)
  assert.equal(pose(1.1).quilt, 1)
})

test('a missing lever has no impact cue, and the bird does not take over a ball before descent', () => {
  const { events } = performanceFor([11])
  assert.deepEqual(events.filter((e) => e[1].startsWith('door')).map((e) => e.slice(0, 2)), [
    [1, 'doorSlide'], [1.5, 'doorEnd'], [4.5, 'doorReturn'],
  ])
  const s = machine(boards[10], design([11, 'miss', ['seesaw', 608, 320], ['ball', 512, 160]]))
  s.tinker = true
  while (s.tick < 115) step(s)
  assert.ok(s.toys[0].down > 0)
  assert.equal(hingePose(s, hingeRig(s.layout)).toys[0].down, s.toys[0].down)
})
