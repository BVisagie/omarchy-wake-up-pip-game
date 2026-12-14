import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  boards,
  challengeBoards,
  comparisonBoards,
  fresh,
  placement,
  stock,
  trialBoards,
} from '../src/boards.js'
import { noticeFor } from '../src/clues.js'
import { blank, readBackup, restore, validLayout } from '../src/save.js'
import { challengeRoutes, design, simulate, routes } from './challenge-examples.js'

for (const [i, t] of challengeRoutes.entries()) {
  const [n, event, ...items] = t
  test('Challenge ' + n + ' · ' + event + ' #' + (i + 1), () => {
    const b = challengeBoards[n - 1]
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
test('Practice has the same tray behaviour and all original example mechanisms', () => {
  for (const t of routes(comparisonBoards)) {
    const b = comparisonBoards[t[0] - 1],
      layout = design(t, comparisonBoards)
    assert.ok(b.roomy && b.comparison && validLayout(b, layout, false, {}))
    assert.equal(simulate(b, layout).outcome, t[1], String(t[0]))
  }
})
test('orange release stops and two banks survive restore, gaps are not valid saves', () => {
  const b = challengeBoards[7],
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
  assert.ok(!boards[7].orangeStops)
})
test('Challenge pictures, Tinker and backups stay in their own edition', () => {
  const data = blank('challenge')
  for (const t of challengeRoutes) {
    const [n, event] = t,
      layout = design(t)
    ;(data.wins[n] ??= {})[event] = layout
    data.work[n] = layout
    data.inventions[n] = layout
  }
  data.ended = true
  assert.deepEqual(readBackup(JSON.parse(JSON.stringify(data)), 'challenge'), data)
  assert.throws(() => restore(data))
  const legacy = blank()
  delete legacy.edition
  const trial = { trial: 'room', edition: 'trial', progress: blank('trial') }
  for (const [edition, backup] of [
    ['classic', blank()],
    ['classic', legacy],
    ['trial', trial],
    ['trial', { trial: 'room', progress: legacy }],
    ['challenge', data],
  ]) {
    for (const target of ['classic', 'challenge', 'trial']) {
      if (edition === target) assert.equal(readBackup(backup, target).edition, target)
      else assert.throws(() => readBackup(backup, target))
    }
  }
  assert.equal(trialBoards[5].roomy, true)
  assert.equal(boards[5].roomy, undefined)
  assert.deepEqual(challengeBoards[6].tray, ['rail', 'fan'])
  assert.ok(
    stock(challengeBoards[8], fresh(challengeBoards[8]), true, data.wins).find((p) => p.kind === 'cord')
      .count === 0,
  )
})

test('both practice versions can point at every clue before any edits', () => {
  for (const board of [...comparisonBoards, ...challengeBoards]) {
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
