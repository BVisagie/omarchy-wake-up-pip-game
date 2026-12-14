// Run with --challenge for production Challenge, or without it for Classic.
// Searches count distinct legal editor states at phase zero, not pointer movements.
import assert from 'node:assert/strict'
import {
  boards,
  challengeBoards,
  fresh,
  angles,
  makePiece,
  placement,
  hooks,
  sources,
  trayAngle,
} from '../src/boards.js'
import { validLayout } from '../src/save.js'
import { machine, step } from '../src/sim.js'
import { arrange, solutions, drumBreeze } from '../test/examples.js'

import { challengeRoutes, design } from '../test/challenge-examples.js'
const challenge = process.argv.includes('--challenge')
const levels = challenge ? challengeBoards : boards
const buildLayout = challenge ? design : arrange

function nearby(b, layout, event) {
  const scores = []
  for (const p of layout) {
    if ((p.fixed && !p.move) || p.kind === 'cord') continue
    const candidates = new Set(),
      rest = layout.filter((t) => t !== p)
    let count = 0
    for (const dx of [-32, 0, 32])
      for (const dy of [-32, 0, 32]) {
        const pos = placement(b, rest, p.kind, p.x + dx, p.y + dy)
        if (!pos || candidates.has(pos.join())) continue
        const next = layout.map((t) => (t === p ? { ...p, x: pos[0], y: pos[1] } : t))
        if (!validLayout(b, next, false, {})) continue
        candidates.add(pos.join())
        if (play(b, next).outcome === event) count++
      }
    scores.push(p.kind + ' ' + count + '/' + candidates.size)
  }
  return scores
}
function play(b, layout, phase = 0) {
  const s = machine(b, layout, phase)
  while (!s.outcome) step(s)
  return s
}
function* positions(b, rest, kind) {
  const used = new Set()
  for (let x = 0; x <= 1440; x += 32)
    for (let y = 0; y <= 728; y += 32) {
      const p = placement(b, rest, kind, x, y)
      if (!p || used.has(p.join())) continue
      used.add(p.join())
      yield p
    }
}
function* changes(b) {
  const base = fresh(b)
  for (const kind of new Set(b.tray)) {
    if (kind === 'cord') {
      for (const src of base.filter((p) => sources.includes(p.kind)))
        for (const to of hooks(b))
          yield [kind, true, [...base, makePiece(kind, 0, 0, 'line', { from: src.id, to })]]
    } else {
      for (const [x, y] of positions(b, base, kind))
        for (const a of angles({ kind }).keys())
          yield [
            kind,
            a === trayAngle(b, base, kind, false),
            [...base, makePiece(kind, x, y, 'single', { a })],
          ]
    }
  }
  for (const p of base) {
    const replace = (extra) => base.map((v) => (v === p ? { ...p, ...extra } : v))
    if (p.move)
      for (const [x, y] of positions(
        b,
        base.filter((v) => v !== p),
        p.kind,
      )) {
        if (x !== p.x || y !== p.y) yield [p.kind, true, replace({ x, y })]
      }
    if (p.rotate) for (const a of angles(p).keys()) if (a !== p.a) yield [p.kind, false, replace({ a })]
  }
}
for (const b of levels) {
  const kinds = {}
  for (const [kind, start, layout] of changes(b)) {
    if (!validLayout(b, layout, false, {})) continue
    const row = (kinds[kind] ??= {
      checked: 0,
      wins: 0,
      unturned: 0,
      ...(kind === 'drum' ? { drumAim: [0, 0, 0] } : {}),
    })
    row.checked++
    const s = play(b, layout)
    if (s.outcome !== 'miss') {
      row.wins++
      if (start) row.unturned++
      if (kind === 'drum') row.drumAim[layout.at(-1).a]++
      row.first ??= JSON.stringify(layout.find((p, i) => JSON.stringify(p) !== JSON.stringify(b.set[i])))
    }
  }
  assert.equal(play(b, fresh(b)).outcome, 'miss')
  if (challenge && b.n >= 5)
    assert.ok(
      Object.values(kinds).every((row) => !row.wins),
      b.title,
    )
  console.log(b.n, 'miss', JSON.stringify(kinds))
}
for (const test of challenge ? challengeRoutes : [...solutions, drumBreeze]) {
  const [n, event, ...parts] = test,
    b = levels[n - 1],
    layout = buildLayout(test)
  const removed = []
  for (let i = 0; i < parts.length; i++) {
    const alt = buildLayout([n, event, ...parts.filter((p, j) => i !== j)])
    if (validLayout(b, alt, false, {}) && play(b, alt).outcome !== 'miss') removed.push(parts[i][0])
  }
  assert.equal(play(b, layout).outcome, event)
  assert.deepEqual(removed, [])
  const scores = nearby(b, layout, event)
  console.log(n, event, play(b, layout).t.toFixed(2) + 's', scores.join(', '), 'can omit', removed)
}
// The remaining timing probes use the historical Classic solver.
if (!challenge) classicProbes()
function classicProbes() {
  for (const [x, y] of [
    [320, 288],
    [640, 416],
  ]) {
    let count = 0
    for (let i = 0; i <= 1440; i += 32)
      for (let j = 0; j <= 728; j += 32)
        if (placement(boards[6], [], 'rail', i, j)?.join() === x + ',' + y) count++
    console.log('7 inputs at', x, y, count)
  }
  for (const [n, event, ...items] of [
    [12, 'scent', ['wheel', 576, 576], ['cord', 'wheel', 'quilt'], ['fan', 416, 552, 0]],
    [12, 'light', ['rail', 320, 320], ['cord', 'basket', 'mask'], ['mirror', 704, 512, 1]],
    [8, 'scent', ['cord', 'seesaw', 'lid'], ['fan', 128, 544]],
  ]) {
    const layout = arrange([n, event, ...items]),
      b = boards[n - 1]
    console.log(n, items, validLayout(b, layout, false, {}), play(b, layout).outcome)
  }

  // Proposed tower layouts. These are isolated solver inputs, not saved boards.
  const cord = (from, to) => makePiece('cord', 0, 0, 'line', { from, to })
  const mirror = makePiece('mirror', 704, 512, 'mirror', { a: 1 })
  const fan = makePiece('fan', 192, 320)
  const wheel = makePiece('wheel', 448, 544)
  const shutter = cord('wheel', 'shutter')
  const rig = (y) => [
    { ...makePiece('wheel', 448, y), fixed: true, move: true },
    { ...shutter, fixed: true },
  ]
  const nine = { set: rig(320), tray: ['mirror', 'fan'], auto: false }
  const configs = [
    [
      10,
      { set: boards[9].set.slice(1), tray: ['fan', 'wheel', 'cord'], auto: false },
      [fan, makePiece('wheel', 448, 320), cord('wheel', 'shutter')],
    ],
    [
      10,
      { set: boards[9].set.slice(1), tray: ['fan', 'wheel', 'cord'], auto: false },
      [fan, wheel, cord('wheel', 'shutter')],
    ],
    [
      11,
      { set: [], tray: ['fan', 'seesaw', 'cord'] },
      [makePiece('fan', 320, 480), makePiece('seesaw', 992, 320), cord('seesaw', 'quilt')],
    ],
  ]
  for (const [n, props, items] of configs) {
    const b = { ...boards[n - 1], ...props },
      layout = [...fresh(b), ...items],
      s = play(b, layout)
    const phases = Array.from({ length: 20 }, (_, i) => play(b, layout, i / 20).outcome)
    console.log(
      'tower',
      n,
      validLayout(b, layout, false, {}),
      s.outcome,
      s.t.toFixed(2),
      new Set(phases),
      nearby(b, layout, s.outcome),
    )
  }

  // A pre-attached wheel starts outside the breath on 9. Verify both the
  // existing timeout and the proposed grace window without changing the game.
  // In 233a898 the tinker flag in step() only suppresses the miss check.
  // Suppress that check while wind is actually driving a first tooth, up
  // to 2.3 s. Normal end conditions must handle the remaining teeth.
  function testFirstTooth(board, layout, phase, grace) {
    assert.ok(validLayout(board, layout, false, {}))
    const s = machine(board, layout, phase)
    const rotor = s.toys.find((p) => p.kind === 'wheel')
    while (!s.outcome && s.t < 10) {
      s.tinker = grace && rotor.clicks === 0 && rotor.drive > 0 && s.t < 2.3
      step(s)
    }
    return s
  }
  const proposedNine = { ...boards[8], ...nine }
  const pivoted = fresh(boards[8])
  pivoted[0].a = 1
  const snapped = [...rig(544), mirror]
  console.log(
    '9 moved tethered wheel',
    validLayout(proposedNine, snapped, false, {}),
    nearby(proposedNine, snapped, 'light'),
  )
  for (const [label, b, layout, grace, expected] of [
    ['current fan', boards[8], [...pivoted, makePiece('wheel', 448, 320), fan], false, 'miss'],
    ['challenge fan without grace', proposedNine, [...fresh(proposedNine), mirror, fan], false, 'miss'],
    ['challenge fan with grace', proposedNine, [...fresh(proposedNine), mirror, fan], true, 'light'],
    ['challenge snore', proposedNine, snapped, true, 'light'],
    ['no wind', proposedNine, [...fresh(proposedNine), mirror], true, 'miss'],
    [
      'fan missing wheel',
      proposedNine,
      [...fresh(proposedNine), mirror, makePiece('fan', 192, 192)],
      true,
      'miss',
    ],
  ]) {
    const runs = Array.from({ length: 20 }, (_, i) => testFirstTooth(b, layout, i / 20, grace))
    assert.ok(
      runs.every((s) => s.outcome === expected),
      label,
    )
    if (label === 'challenge fan with grace')
      assert.ok(runs.every((s) => s.events.filter((e) => e.name === 'gear').length === 3))
    console.log(9, label, expected, runs.length, 'phases, phase zero', runs[0].t.toFixed(2), 's')
  }
}
