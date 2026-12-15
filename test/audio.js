import { withRenderer, performanceFor, attempts } from '../tools/audio-render.js'
import { design, drumBreeze, routes, toastBreeze } from './examples.js'
import { missAsks, runnerStop, scoreVerse } from '../src/audio.js'
import { boards } from '../src/boards.js'
import { machine, step } from '../src/sim.js'
import assert from 'node:assert/strict'

// Every room opens with the plain tune, brings a guest in on the second trip
// round, then works through the older trades before coming home again.
for (const room of ['workshop', 'kitchen', 'tower'])
  assert.deepEqual(
    Array.from({ length: 10 }, (_, loops) => scoreVerse(room, loops)),
    [0, 4, 1, 2, 3, 0, 4, 1, 2, 3],
  )
for (const screen of ['title', 'dial', 'ending'])
  assert.deepEqual([0, 1, 2, 3, 4].map((loops) => scoreVerse(screen, loops)), [0, 1, 2, 3, 0])
assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(missAsks), [true, false, false, true, false, false, true])

// The cloud runner knocks once, on the tick it arrives, in either direction.
const fanned = routes.filter(([n]) => n === 10)
assert.ok(fanned.length)
for (const route of [...fanned, [10]]) {
  const s = machine(boards[9], design(route))
  const stops = []
  let cloud = 0
  while (!s.outcome) {
    step(s)
    cloud = runnerStop(cloud, s.cloud, (name, pan) => stops.push([s.tick, name, pan]))
  }
  assert.deepEqual(stops, route.length > 1 ? [[137, 'cloudStop', 899 / 720 - 1]] : [])
  const cues = (speed) => performanceFor(route, speed).events.filter((e) => e[1] === 'cloudStop')
  assert.deepEqual(cues(2).map((e) => e[0]), route.length > 1 ? [137 / 240] : [])
  assert.deepEqual(cues(0.5).map((e) => e[0]), route.length > 1 ? [137 / 60] : [])
}
const left = []
assert.equal(runnerStop(-0.995, -1, (...cue) => left.push(cue)), -1)
runnerStop(-1, -1, (...cue) => left.push(cue))
runnerStop(0.2, 0.21, (...cue) => left.push(cue))
assert.deepEqual(left, [['cloudStop', 509 / 720 - 1]])

const near = (a, b, tolerance) => Math.abs(a / b - 1) < tolerance
await withRenderer(async (render) => {
  // Render the rooms at 48 kHz. Every loop is then a whole number of audio
  // blocks, so two passes of one arrangement can be compared bar for bar.
  for (const [level, bar, guestBar] of [
    [1, 6 * 0.234, 9],
    [5, 12 * 0.18, 15],
    [9, 6 * 0.3, 15],
  ]) {
    const loop = 16 * bar
    const bars = (pass) => Array.from({ length: 16 }, (_, b) => [pass * loop + b * bar, pass * loop + (b + 1) * bar])
    const music = { level, mode: 'edit', rate: 48000 }
    const meters = await render({
      ...music,
      duration: loop * 6 + 1,
      intervals: [...[1, 2, 3, 4, 5, 6].map((n) => [loop * n - 0.16, loop * n + 0.16]), ...[0, 1, 2, 3, 4, 5].flatMap(bars)],
    })
    for (const seam of meters.intervals.slice(0, 6))
      assert.ok(seam.delta < 0.15 && seam.rms > 0.0005 && meters.peak < 0.95)
    const pass = (n, from = meters.intervals.slice(6)) => from.slice(n * 16, n * 16 + 16)
    const home = pass(0)
    const differs = (n) => pass(n).some((x, b) => !near(x.rms, home[b].rms, 0.03) || !near(x.bright, home[b].bright, 0.03))
    const same = (heard, b0 = 1) =>
      heard.every((x, b) => b < b0 || (near(x.rms, home[b].rms, 0.02) && near(x.bright, home[b].bright, 0.03)))
    // Second pass: only the guest is new, and only after the first half.
    assert.ok(pass(1)[guestBar].bright > home[guestBar].bright * 1.15, 'guest ' + level)
    assert.ok(same(pass(1).slice(0, 9)), 'first half ' + level)
    // Third to fifth differ too. The fourth keeps its two bars without a tune.
    for (const n of [1, 2, 3, 4]) assert.ok(differs(n), 'pass ' + (n + 1) + ' of ' + level)
    for (const b of [8, 9]) assert.ok(pass(3)[b].rms < home[b].rms * 0.9, 'rest ' + level)
    assert.ok(same(pass(5)), 'sixth pass comes home ' + level)

    // The first pass is the same performance on all four mornings of a room.
    for (const morning of [level + 1, level + 2, level + 3]) {
      const first = await render({ ...music, level: morning, duration: loop + 0.3, intervals: bars(0) })
      for (const [b, x] of first.intervals.entries())
        assert.ok(near(x.rms, home[b].rms, 1e-6) && near(x.peak, home[b].peak, 1e-6), 'morning ' + morning)
    }
    // Arrive on a new morning part of the way round. The band plays on, the
    // next whole pass is the plain tune, and the guest waits for the one after.
    const moved = await render({
      ...music,
      duration: loop * 3 + 0.3,
      events: [[loop * 0.4, '_scene', level + 1, 'edit']],
      intervals: [0, 1, 2].flatMap(bars),
    })
    const after = (n) => pass(n, moved.intervals)
    assert.ok(same(after(0)) && same(after(1)), 'plain after moving ' + level)
    assert.ok(after(2)[guestBar].bright > home[guestBar].bright * 1.15, 'guest after moving ' + level)
    console.log('Room', level, 'six passes and five seams passed, peak', meters.peak, 'mono RMS', meters.rms)
  }
  let peak = 0
  for (const example of routes)
    for (const speed of [1, 0.5, 2]) {
      const m = await render(performanceFor(example, speed))
      assert.ok(m.peak < 0.95 && m.rms > 0.003 && m.delta < 0.2, JSON.stringify([example, speed, m]))
      peak = Math.max(peak, m.peak)
    }
  console.log('Peak at full mix across', routes.length * 3, 'performances', peak)
  const options = performanceFor(routes[0])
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
  // Isolate the moving hinge. Even a very short drop must release cleanly.
  for (const [cue, time] of [['doorLand', 0.021], ['doorEnd', 1], ['_stop', 0.15]]) {
    const m = await render({
      level: 11,
      duration: 1.6,
      mix: [0, 1, false],
      events: [[0, 'doorSlide', 0.4], [time, cue]],
      intervals: [[time + 0.4, 1.6]],
    })
    assert.ok(m.peak > 0 && m.delta < 0.2)
    assert.equal(m.intervals[0].peak, 0)
  }
  for (const route of [[11], [11, 'miss', ['seesaw', 736, 288]]]) {
    for (const speed of [0.5, 1, 2]) {
      const m = await render({ ...performanceFor(route, speed), mix: [0, 1, false] })
      assert.ok(m.peak < 0.95 && m.rms > 0.003 && m.delta < 0.2)
    }
  }
  console.log('Hinge release, Stop, missing lever and wrong arm passed')

  const foley = { mode: 'edit', mix: [0, 1, false] }
  // Misses in a row. The bird asks, keeps quiet twice, then asks more gently.
  // Starting another run does not clear the count. A new morning or a win does.
  for (const level of [1, 9]) {
    const at = [0.1, 1.5, 2.9, 4.3, 6.2, 9.5, 10.9]
    const m = await render({
      ...foley,
      level,
      duration: 12,
      events: [
        ...at.map((t) => [t, 'miss', 0, 1]),
        [1.3, '_scene', level, 'run'],
        [1.31, '_scene', level, 'miss'],
        [6, '_scene', level + 1, 'edit'],
        [7.2, 'breeze', 0.3, 1],
      ],
      intervals: at.flatMap((t) => [[t + 0.2, t + 0.4], [t, t + 0.5]]),
    })
    const [asked, soft, softer, gentle, moved, won, softAgain] = at.map((_, i) => m.intervals[2 * i].rms)
    const whole = at.map((_, i) => m.intervals[2 * i + 1].rms)
    for (const [i, quiet] of [[1, soft], [2, softer], [6, softAgain]]) {
      assert.ok(quiet < asked * 0.6, 'bird rests ' + level)
      assert.ok(whole[i] > 0.005 && whole[i] < whole[0] * 0.8, 'room still answers, quieter ' + level)
    }
    assert.ok(gentle > asked * 0.7 && gentle < asked * 0.9)
    assert.ok(near(moved, asked, 0.05) && near(won, asked, 0.05))
    assert.ok(m.delta < 0.2)
  }
  console.log('Repeated misses soften, and reset on a new morning and on a win')

  // Morning 6. One latch click for both routes, then each object comes to rest
  // in its own way where the china rattle used to be.
  const win = (first, ...more) => [[0, first, -0.02, 1], [1.2, 'click', -0.02, 1], [1.2, 'breeze', 0.36, 1], ...more]
  const landing = {}
  for (const first of ['toast', 'drum']) {
    const click = await render({ level: 6, duration: 1.5, mix: [0, 1, false], events: win(first).slice(0, 2), intervals: [[1.2, 1.4]] })
    const m = await render({
      level: 6,
      duration: 4.2,
      mix: [0, 1, false],
      events: win(first),
      intervals: [[1.4, 1.48], [1.7, 1.78], [2.45, 2.8]],
    })
    const stopped = await render({
      level: 6,
      duration: 4.2,
      mix: [0, 1, false],
      events: win(first, [1.3, '_stop']),
      intervals: [[1.5, 4.2]],
    })
    assert.equal(stopped.intervals[0].peak, 0)
    assert.ok(m.intervals[2].peak < 0.01, 'no late rattle')
    assert.ok(m.peak < 0.95 && m.delta < 0.2)
    landing[first] = { click: click.intervals[0].rms, ball: m.intervals[0].rms, toast: m.intervals[1].rms }
  }
  assert.ok(near(landing.toast.click, landing.drum.click, 0.03))
  assert.ok(landing.drum.ball > landing.toast.ball * 1.25 && landing.toast.toast > landing.drum.toast * 1.4)
  for (const route of [toastBreeze, drumBreeze])
    assert.equal((await render({ ...performanceFor(route), mix: [1, 1, true] })).peak, 0)
  console.log('Morning 6 latch click and both landings passed', JSON.stringify(landing))

  // A fan-driven tooth lands with the start of a snore. The breath dips under
  // the click for a moment and is back to full before it has finished.
  const breath = [0.01, 'snore', 0.36, 0.58]
  const windows = [[0.24, 0.34], [0.5, 0.65]]
  const alone = await render({ level: 9, duration: 1.6, mix: [0, 1, false], events: [breath], intervals: windows })
  for (const lag of [0, 1 / 120, 2 / 120]) {
    const tooth = [0.01 + lag, 'gear', -0.38, 1]
    const only = await render({ level: 9, duration: 1.6, mix: [0, 1, false], events: [tooth], intervals: windows })
    const both = await render({ level: 9, duration: 1.6, mix: [0, 1, false], events: [breath, tooth], intervals: windows })
    assert.ok(only.intervals[0].rms < alone.intervals[0].rms * 0.1)
    assert.ok(both.intervals[0].rms < alone.intervals[0].rms * 0.9 && both.intervals[0].rms > alone.intervals[0].rms * 0.5)
    assert.ok(near(both.intervals[1].rms, alone.intervals[1].rms, 0.05) && both.delta < 0.2)
  }
  const retry = await render({
    level: 9,
    duration: 1.6,
    mix: [0, 1, false],
    events: [breath, [0.02, 'gear', -0.38, 1], [0.1, '_stop'], [0.5, 'snore', 0.36, 0.58]],
    intervals: [[0.73, 0.83]],
  })
  assert.ok(near(retry.intervals[0].rms, alone.intervals[0].rms, 0.1), 'Stop restores the breath')
  console.log('Gear teeth read over a snore on fan-driven wheels')

  // The runner's stop is one cue. It is rate limited, and Stop and mute clear it.
  const runner = await render({
    level: 10,
    duration: 2,
    mix: [0, 1, false],
    events: [[0.5, 'cloudStop', 0.25], [0.9, 'cloudStop', 0.25]],
    intervals: [[0, 0.5], [0.5, 0.7], [0.9, 2]],
  })
  assert.deepEqual(runner.intervals.map((x) => x.peak > 0), [false, true, false])
  const cut = await render({
    level: 10,
    duration: 1.2,
    mix: [0, 1, false],
    events: [[0.5, 'cloudStop', 0.25], [0.51, '_stop']],
    intervals: [[0.7, 1.2]],
  })
  assert.equal(cut.intervals[0].peak, 0)
  for (const quiet of [performanceFor(fanned[0]), attempts([[1], [1], [1]])])
    assert.equal((await render({ ...quiet, mix: [1, 1, true] })).peak, 0)
  const retries = await render({ ...attempts([[1], [1], [1]]), mix: [1, 1, false] })
  assert.ok(retries.peak < 0.95 && retries.rms > 0.003 && retries.delta < 0.2)
  console.log('Runner stop, mute and three retries passed')
})
