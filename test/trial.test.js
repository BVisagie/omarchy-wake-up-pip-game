import { test } from 'node:test'
import assert from 'node:assert/strict'
import { boards, fresh, placement, makePiece, toasterObstacle } from '../src/boards.js'
import { machine, replayMachine, step, toastTop } from '../src/sim.js'
import { blank, seedTrial, validLayout } from '../src/save.js'
import { solutions, arrange } from './examples.js'

const kitchen = { ...boards[5], roomy: true }
function play(b, layout) {
  const s = machine(b, layout)
  while (!s.outcome) step(s)
  return s
}
test('trial keeps all reference replays and their winning neighbour pegs', () => {
  for (const solution of solutions) {
    const [n, event] = solution,
      b = boards[n - 1]
    const trial = { ...b, roomy: [1, 6, 8].includes(n) },
      layout = arrange(solution)
    const original = play(b, layout)
    const next = play(trial, layout)
    assert.equal(next.outcome, event)
    assert.deepEqual(next.events, original.events)
    assert.ok(validLayout(trial, layout, false, {}))
    for (const piece of layout) {
      if (piece.kind === 'cord' || (piece.fixed && !piece.move)) continue
      const others = layout.filter((p) => p !== piece)
      for (const dx of [-32, 0, 32])
        for (const dy of [-32, 0, 32]) {
          const pos = placement(b, others, piece.kind, piece.x + dx, piece.y + dy)
          if (!pos) continue
          const [x, y] = pos
          const alternative = layout.map((p) => (p === piece ? { ...p, x, y } : p))
          if (play(b, alternative).outcome !== event) continue
          assert.deepEqual(placement(trial, others, piece.kind, x, y), pos)
          assert.equal(play(trial, alternative).outcome, event)
        }
    }
  }
})
test('the trial toaster has free height and old builds keep their shelf', () => {
  const base = [...fresh(kitchen), makePiece('rail', 320, 320)]
  const wins = []
  for (let y = 96; y <= 640; y += 32)
    for (let x = 128; x <= 1024; x += 32) {
      const pos = placement(kitchen, base, 'toaster', x, y)
      if (!pos) continue
      assert.deepEqual(pos, [x, y])
      const layout = [...base, makePiece('toaster', x, y)]
      assert.ok(validLayout(kitchen, layout, false, {}))
      if (play(kitchen, layout).outcome === 'breeze') wins.push(pos)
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
  // The old proximity trigger included side passes, including (704,416).
  // All twenty old pictures must still play, without altering a fresh run.
  for (const [y, xs] of [
    [352, [640, 672]],
    [384, [640, 672, 704, 736]],
    [416, [640, 672, 704, 736]],
    [448, [640, 672, 704, 736]],
    [480, [672, 704, 736]],
    [512, [704, 736]],
    [544, [736]],
  ]) {
    for (const x of xs) {
      const layout = [...base, makePiece('toaster', x, y)]
      const s = replayMachine(kitchen, layout, 0)
      while (!s.outcome) step(s)
      assert.equal(s.outcome, 'breeze')
      assert.equal(s.legacyReplay, !wins.some(([u, v]) => x === u && y === v))
    }
  }
  assert.deepEqual(placement(boards[5], base, 'toaster', 704, 416), [704, 512])
  assert.equal(placement(kitchen, base, 'toaster', 704, 224), null)
  assert.match(toasterObstacle(704, 288), /latch/)
  assert.match(toasterObstacle(448, 224), /pulley/)
  for (const x of [128, 448]) {
    assert.equal(placement(kitchen, base, 'toaster', x, 512), null)
    assert.ok(validLayout(kitchen, [...base, makePiece('toaster', x, 512)], false, {}))
  }
  console.log(
    wins.length,
    'winning pegs on',
    new Set(wins.map((p) => p[1])).size,
    'heights for the hint rail',
  )
})
test('a high toast launch hits the roof visibly, returns to its slot and misses', () => {
  const layout = [...fresh(kitchen), makePiece('toaster', 320, 288)]
  const s = machine(kitchen, layout)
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
test('trial storage is seeded once, never writes the regular key and fails safely', () => {
  const trial = 'trial',
    normal = 'omarchy-game:wake-up-pip:state'
  const original = JSON.stringify({ ...blank(), music: 0.33 })
  const map = new Map([[normal, original]])
  const storage = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      assert.equal(k, trial)
      map.set(k, v)
    },
  }
  seedTrial(storage, trial)
  assert.deepEqual(JSON.parse(map.get(trial)), { ...JSON.parse(original), edition: 'trial' })
  map.set(normal, 'bad')
  seedTrial(storage, trial)
  assert.deepEqual(JSON.parse(map.get(trial)), { ...JSON.parse(original), edition: 'trial' })
  map.delete(trial)
  assert.throws(() => seedTrial(storage, trial))
  assert.equal(map.has(trial), false)
  assert.equal(map.get(normal), 'bad')
})
