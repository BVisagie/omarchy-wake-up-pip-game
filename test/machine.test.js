import { test } from 'node:test'
import assert from 'node:assert/strict'
import { boards, stock, placement, fresh, trayAngle, angles } from '../src/boards.js'
import { solutions, arrange, run } from './examples.js'
import { blank, validLayout, restore } from '../src/save.js'
for (const example of solutions) {
  const [n, event, ...pieces] = example
  test(n + ' / ' + event, () => {
    const b = boards[n - 1]
    assert.ok(validLayout(b, arrange(example), false, {}))
    const { events, outcome } = run(example)
    assert.equal(outcome, event)
    for (let i = 0; i < 100; i++) assert.deepEqual(run(example).events, events)
    assert.equal(run([n]).outcome, 'miss')
    if (n === 8 || n === 12) assert.equal(run([n, event, ...pieces.slice(1)]).outcome, 'miss')
    if (n <= 4) {
      for (const phase of [0.2, 0.45, 0.6, 0.79, 0.999]) assert.equal(run(example, phase).outcome, event)
      for (const [j, p] of pieces.entries()) {
        const wins = new Set()
        for (const x of [-32, 0, 32])
          for (const y of [-32, 0, 32]) {
            const z = structuredClone(example)
            const pos = placement(b, [], p[0], p[1] + x, p[2] + y)
            if (!pos) continue
            z[j + 2].splice(1, 2, ...pos)
            if (run(z).outcome === event) wins.add(pos.join())
          }
        assert.ok(wins.size >= 3)
      }
    }
  })
}
test('campaign trays introduce aiming without changing existing machines or sandbox parts', () => {
  for (const [n, event, ...items] of solutions) {
    const b = boards[n - 1]
    const layout = fresh(b)
    const unturned = items.map(([kind, x, y, a]) => {
      if (!b.tray.includes(kind)) return [kind, x, y, a]
      const start = trayAngle(b, layout, kind, false)
      assert.equal(trayAngle(b, layout, kind, true), 0)
      assert.ok(angles({ kind })[start] !== undefined)
      layout.push(makePiece(kind, x, y))
      return [kind, x, y, start]
    })
    const needsTurn = [3, 4, 5, 7, 8, 10].includes(n) || (n === 12 && event === 'scent')
    assert.equal(run([n, event, ...unturned]).outcome, needsTurn ? 'miss' : event, n + ' ' + event)
    const saved = blank()
    saved.work[n] = arrange([n, event, ...items])
    assert.deepEqual(restore(structuredClone(saved)), saved)
  }
})
test('later trays leave usable spares and still fit on one page', () => {
  for (const solution of solutions.filter(([n]) => n >= 6 && n !== 7)) {
    const b = boards[solution[0] - 1]
    const tray = stock(b, arrange(solution), false, {})
    assert.ok(tray.length <= 4 && tray.some((p) => p.count > 0))
  }
  const bounce = run([6, 'miss', ['drum', 192, 352]])
  assert.ok(bounce.events.some((e) => e.name === 'drum'))
  assert.equal(bounce.outcome, 'miss')
  const wrong = run([11, 'miss', ['basket', 800, 288], ['cord', 'basket', 'quilt']])
  assert.equal(wrong.outcome, 'miss')
})
test('saved answers, sandbox stock and bad input', () => {
  const data = blank()
  for (const t of solutions) (data.wins[t[0]] ??= {})[t[1]] = arrange(t)
  assert.deepEqual(restore(JSON.parse(JSON.stringify(data))), data)
  const tray = stock(boards[0], fresh(boards[0]), true, data.wins)
  assert.equal(tray.find((p) => p.kind === 'mirror').count, 0)
  assert.equal(tray.find((p) => p.kind === 'rail').count, 4)
  assert.equal(
    stock(boards[0], Array(12).fill({ kind: 'rail' }), true, data.wins).some((v) => v.count),
    false,
  )
  data.wins[1].tickle[0].x = 0
  assert.throws(() => restore(data))
})
import { machine, step, sunbeam } from '../src/sim.js'
import { makePiece } from '../src/boards.js'
test('a late mirror can redirect the reflected ray, and removing it restores the light', () => {
  const solved = arrange(solutions[9])
  const b = boards[8]
  const extra = makePiece('mirror', 832, 512, 'extra', { a: 1 })
  assert.ok(sunbeam(machine(b, solved)).hit)
  assert.ok(!sunbeam(machine(b, [...solved, extra])).hit)
  assert.ok(!stock(boards[0], [], true, { 9: {} }).some((p) => p.kind === 'mirror' && p.count))
})
test('a non-native feather can wake Pip in a kitchen sandbox', () => {
  const b = boards[4]
  const toys = [
    ...fresh(b),
    makePiece('ball', 896, 160, 'ball2'),
    makePiece('basket', 918, 339, 'basket2'),
    makePiece('feather', 918, 414, 'plume', { parent: 'basket2' }),
  ]
  assert.ok(validLayout(b, toys, true, { 1: {}, 5: {} }))
  const s = machine(b, toys)
  s.tinker = true
  for (let i = 0; i < 600 && !s.outcome; i++) step(s)
  assert.equal(s.outcome, 'tickle')
})
test('an idle wheel fails quickly, but a working ratchet gets its third click', () => {
  assert.ok(run([2]).t < 2)
  assert.equal(run(solutions[1]).events.filter((e) => e.name === 'gear').length, 3)
})
test('the wrong lever arm returns without lifting the quilt', () => {
  const s = run([11, 'miss', ['seesaw', 768, 320], ['cord', 'seesaw', 'quilt']])
  assert.equal(s.outcome, 'miss')
  assert.equal(s.door, 0)
  assert.equal(s.quilt, 0)
})
test('backups cannot alter a fixed hook, inject a target, or overspend a tray', () => {
  const data = blank()
  data.work[5] = arrange(solutions[4])
  assert.deepEqual(restore(data), data)
  data.work[5][2].to = 'quilt'
  assert.throws(() => restore(data))
  data.work[5] = [...arrange(solutions[4]), makePiece('fan', 160, 640, 'fan2')]
  assert.throws(() => restore(data))
  assert.throws(() => restore({ rules: 1, phase: 0 }))
})
test('a feather moved between nearby baskets survives a backup and reload', () => {
  const b = boards[4],
    data = blank()
  data.wins[1] = { tickle: arrange(solutions[0]) }
  data.wins[5] = { scent: arrange(solutions[4]) }
  const basket = makePiece('basket', 288, 448, 'basket1')
  const feather = makePiece('feather', 288, 523, 'feather1', { parent: basket.id })
  assert.deepEqual(placement(b, [...fresh(b), basket], 'feather', 288, 523), [288, 523, basket.id])
  for (const toys of [
    [basket, feather],
    [feather, basket],
  ]) {
    data.inventions[5] = [...fresh(b), ...toys]
    assert.deepEqual(restore(JSON.parse(JSON.stringify(data))), data)
  }
  feather.parent = 'basket'
  assert.throws(() => restore(data))
})
test('special mounts cannot swallow another toy when moving a part', () => {
  assert.equal(placement(boards[10], [makePiece('wheel', 768, 320)], 'seesaw', 768, 320), null)
  assert.equal(placement(boards[4], [makePiece('wheel', 896, 320)], 'basket', 918, 339), null)
})
test('keep preexisting crowded mounts readable in either order', () => {
  const b = boards[8]
  const wheel = makePiece('wheel', 896, 320)
  const basket = makePiece('basket', 918, 339)
  for (const order of [
    [wheel, basket],
    [basket, wheel],
  ]) {
    assert.ok(validLayout(b, [...fresh(b), ...order], true, { 1: {}, 9: {} }))
  }
})
