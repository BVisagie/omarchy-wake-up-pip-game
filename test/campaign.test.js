import { test } from 'node:test'
import assert from 'node:assert/strict'
import { boards, fresh, placement, stock } from '../src/boards.js'
import { noticeFor } from '../src/clues.js'
import { blank, readBackup, restore, validLayout } from '../src/save.js'
import { routes, design, simulate } from './examples.js'

for (const [i, t] of routes.entries()) {
  const [n, event, ...items] = t
  test('Morning ' + n + ' · ' + event + ' #' + (i + 1), () => {
    const b = boards[n - 1]
    const layout = design(t)
    assert.ok(validLayout(b, layout, false, {}))
    const s = simulate(b, layout)
    assert.equal(s.outcome, event)
    assert.equal(simulate(b, fresh(b)).outcome, 'miss')
    for (let j = 0; j < 20; j++) assert.equal(simulate(b, layout, j / 20).outcome, event)
    for (let j = 0; j < 100; j++) assert.deepEqual(simulate(b, layout).events, s.events)
    for (const [idx, op] of items.entries()) {
      const shorter = design([n, event, ...items.filter((_, k) => k !== idx)])
      if (validLayout(b, shorter, false, {}))
        assert.equal(simulate(b, shorter).outcome, 'miss', 'unexpected shortcut without ' + op)
    }
  })
}
test('orange release stops and two banks survive restore, gaps are not valid saves', () => {
  const b = boards[7],
    base = fresh(b)
  for (const x of b.orangeStops) {
    const next = design([8, 'cold', ['orange', x, 160]])
    assert.ok(validLayout(b, next, false, {}))
    assert.equal(simulate(b, next).outcome, 'miss')
  }
  for (const x of [288, 320, 352, 384, 416, 448, 480, 512, 544, 576]) {
    assert.ok(b.orangeStops.includes(placement(b, base.slice(1), 'orange', x, 200)[0]))
    assert.ok(!validLayout(b, design([8, 'cold', ['orange', x, 160]]), false, {}))
  }
})
test('pictures, Tinker and backups round-trip, and retired Classic and trial saves are refused', () => {
  const data = blank()
  for (const t of routes) {
    const [n, event] = t,
      layout = design(t)
    ;(data.wins[n] ??= {})[event] = layout
    data.work[n] = layout
    data.inventions[n] = layout
  }
  data.ended = true
  assert.deepEqual(readBackup(JSON.parse(JSON.stringify(data))), data)
  assert.deepEqual(restore(JSON.parse(JSON.stringify(data))), data)
  const legacy = blank()
  delete legacy.edition
  for (const old of [
    { ...blank(), edition: 'classic' },
    legacy,
    { ...blank(), edition: 'trial' },
    { trial: 'room', edition: 'trial', progress: { ...blank(), edition: 'trial' } },
    { trial: 'room', progress: legacy },
  ]) {
    assert.throws(() => readBackup(old))
    assert.throws(() => restore(old))
  }
  assert.deepEqual(boards[6].tray, ['rail', 'fan'])
  assert.ok(stock(boards[8], fresh(boards[8]), true, data.wins).find((p) => p.kind === 'cord').count === 0)
})
test('every clue points at a fixture or a stage point before any edits', () => {
  for (const board of boards) {
    for (const focus of noticeFor(board).slice(2)) {
      if (typeof focus === 'string')
        assert.ok(
          board.set.some((p) => p.kind === focus),
          board.title + ' ' + focus,
        )
      else assert.ok(focus.length === 2 && focus.every(Number.isFinite))
    }
  }
})
