import { test } from 'node:test'
import assert from 'node:assert/strict'
import { boards, stock, placement, fresh, trayAngle, angles, makePiece } from '../src/boards.js'
import { machine, step, sunbeam } from '../src/sim.js'
import { blank, validLayout, restore } from '../src/save.js'
import { routes, design, run } from './examples.js'

const example = (n, kind) => routes.find((t) => t[0] === n && (!kind || t.slice(2).some((p) => p[0] === kind)))

test('the first four mornings forgive a peg either way and any breath phase', () => {
  for (const route of routes.filter(([n]) => n <= 4)) {
    const [n, event, ...pieces] = route
    const b = boards[n - 1]
    for (const phase of [0.2, 0.45, 0.6, 0.79, 0.999]) assert.equal(run(route, phase).outcome, event)
    for (const [j, p] of pieces.entries()) {
      const wins = new Set()
      for (const x of [-32, 0, 32])
        for (const y of [-32, 0, 32]) {
          const z = structuredClone(route)
          const pos = placement(b, [], p[0], p[1] + x, p[2] + y)
          if (!pos) continue
          z[j + 2].splice(1, 2, ...pos)
          if (run(z).outcome === event) wins.add(pos.join())
        }
      assert.ok(wins.size >= 3, n + ' ' + p[0])
    }
  }
})
test('tray pieces start at their planned angles', () => {
  const facing = {
    3: { rail: 1 },
    4: { drum: 2 },
    5: { fan: 7 },
    7: { rail: 1, fan: 7 },
    8: { fan: 7 },
    10: { fan: 6 },
    11: { fan: 6 },
    12: { rail: 1 },
  }
  for (const b of boards)
    for (const kind of b.tray.filter((k) => k !== 'cord'))
      assert.equal(trayAngle(b, fresh(b), kind, false), facing[b.n]?.[kind] ?? 0, b.n + ' ' + kind)
})
test('an example turns a tray piece only when its starting angle would not work', () => {
  for (const [n, event, ...items] of routes) {
    const b = boards[n - 1]
    const layout = fresh(b)
    const uses = (kind) => items.some(([k]) => k === kind)
    const needsTurn = [3, 4, 5, 7, 9, 10, 11].includes(n) || (n === 8 && uses('fan')) || (n === 12 && uses('rail'))
    let turned = false
    const unturned = items.map(([kind, x, y, a = 0]) => {
      if (!b.tray.includes(kind) || kind === 'cord') return [kind, x, y, a]
      const start = trayAngle(b, layout, kind, false)
      assert.equal(trayAngle(b, layout, kind, true), 0)
      assert.ok(angles({ kind })[start] !== undefined)
      layout.push(makePiece(kind, x, y))
      if (start !== a) turned = true
      return [kind, x, y, start]
    })
    assert.equal(turned, needsTurn, n + ' ' + event)
    assert.equal(run([n, event, ...unturned]).outcome === event, !turned, n + ' ' + event)
    const saved = blank()
    saved.work[n] = design([n, event, ...items])
    assert.deepEqual(restore(structuredClone(saved)), saved)
  }
})
test('trays fit on one page, and later mornings can leave a toy in the tray', () => {
  for (const route of routes) {
    const tray = stock(boards[route[0] - 1], design(route), false, {})
    assert.ok(tray.length <= 4)
  }
  for (const n of [6, 8, 9, 12])
    assert.ok(
      routes
        .filter((t) => t[0] === n)
        .some((t) => stock(boards[n - 1], design(t), false, {}).some((p) => p.count > 0)),
      String(n),
    )
  const bounce = run([6, 'miss', ['drum', 192, 352]])
  assert.ok(bounce.events.some((e) => e.name === 'drum'))
  assert.equal(bounce.outcome, 'miss')
})
test('saved answers, sandbox stock and bad input', () => {
  const data = blank()
  for (const t of routes) (data.wins[t[0]] ??= {})[t[1]] = design(t)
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
test('a late mirror can redirect the reflected ray, and removing it restores the light', () => {
  const solved = design(example(9, 'wheel'))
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
  assert.equal(run(example(2)).events.filter((e) => e.name === 'gear').length, 3)
})
test('the wrong lever arm returns without lifting the quilt', () => {
  const s = run([11, 'miss', ['seesaw', 768, 320], ['cord', 'seesaw', 'quilt'], ['fan', 320, 480]])
  assert.equal(s.outcome, 'miss')
  assert.equal(s.door, 0)
  assert.equal(s.quilt, 0)
})
test('backups cannot alter a fixed hook, inject a target, or overspend a tray', () => {
  const data = blank()
  data.work[5] = design(example(5))
  assert.deepEqual(restore(data), data)
  data.work[5][2].to = 'quilt'
  assert.throws(() => restore(data))
  data.work[5] = [...design(example(5)), makePiece('fan', 160, 640, 'fan2')]
  assert.throws(() => restore(data))
  assert.throws(() => restore({ rules: 1, phase: 0 }))
})
test('a feather moved between nearby baskets survives a backup and reload', () => {
  const b = boards[4],
    data = blank()
  data.wins[1] = { tickle: design(example(1)) }
  data.wins[5] = { scent: design(example(5)) }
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
  const wheel = makePiece('wheel', 896, 320, 'wheel2')
  const basket = makePiece('basket', 918, 339)
  for (const order of [
    [wheel, basket],
    [basket, wheel],
  ]) {
    assert.ok(validLayout(b, [...fresh(b), ...order], true, { 1: {}, 9: {} }))
  }
})
