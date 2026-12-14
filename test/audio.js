import { withRenderer, performanceFor } from '../tools/audio-render.js'
import { drumBreeze, solutions } from './examples.js'
import { challengeRoutes, design, simulate } from './challenge-examples.js'
import { challengeBoards } from '../src/boards.js'
import assert from 'node:assert/strict'
await withRenderer(async (render) => {
  for (const [level, loop] of [
    [1, 16 * 6 * 0.234],
    [5, 16 * 12 * 0.18],
    [9, 16 * 6 * 0.3],
  ]) {
    const meters = await render({
      level,
      mode: 'edit',
      duration: loop * 4 + 1,
      intervals: [1, 2, 3, 4].map((n) => [loop * n - 0.16, loop * n + 0.16]),
    })
    for (const seam of meters.intervals)
      assert.ok(seam.delta < 0.15 && seam.rms > 0.0005 && meters.peak < 0.95)
    console.log('Room', level, 'four loop boundaries passed, peak', meters.peak, 'mono RMS', meters.rms)
  }
  let peak = 0
  const examples = [
    ...[...solutions, drumBreeze].map((example) => [example]),
    ...challengeRoutes.map((example) => [
      example,
      simulate(challengeBoards[example[0] - 1], design(example)),
    ]),
  ]
  for (const [example, simulation] of examples)
    for (const speed of [1, 0.5, 2]) {
      const m = await render(performanceFor(example, speed, simulation))
      assert.ok(m.peak < 0.95 && m.rms > 0.003 && m.delta < 0.2, JSON.stringify([example, speed, m]))
      peak = Math.max(peak, m.peak)
    }
  console.log('Peak at full mix across', examples.length * 3, 'performances', peak)
  const options = performanceFor(solutions[0])
  assert.equal((await render({ ...options, mix: [1, 1, true] })).peak, 0)
  assert.equal((await render({ ...options, mix: [0, 0, false] })).peak, 0)
  const cancel = await render({
    ...options,
    events: [
      [0, 'tickle'],
      [0.1, '_stop'],
    ],
    mix: [0, 1, false],
    intervals: [[1, 2.4]],
  })
  assert.equal(cancel.intervals[0].peak, 0)
})
