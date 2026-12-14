// Test the exact comparison solver without changing installed files or saves.
import assert from 'node:assert/strict'
const challenge = process.argv.includes('--challenge')
// Only the historical study needs Git history. Challenge also runs in a source archive.
const source = challenge
  ? (name) => import('../src/' + name + '.js')
  : (await import('./tea-study.mjs')).studySource
const { boards, challengeBoards, fresh, makePiece: piece, placement, angles } = await source('boards')
const { machine, step } = await source('sim')
function play(b, layout) {
  const s = machine(b, layout)
  while (!s.outcome) {
    step(s)
    if (b.n === 7 && s.balls[0]?.done && !s.hits) break
  }
  return s
}
function* candidates(b, base, kind) {
  for (let i = 32; i <= 1024; i += 32)
    for (let j = 96; j <= 640; j += 32)
      if (placement(b, base, kind, i, j))
        for (const a of angles({ kind }).keys()) yield piece(kind, i, j, kind, { a })
}
const tea = challenge ? challengeBoards[6] : { ...boards[6], spout: [260, 216], experiment: true }
for (const kind of ['rail', 'fan']) {
  const options = Array.from(candidates(tea, [], kind))
  const wins = options.filter((p) => play(tea, [p]).outcome === 'cold')
  console.log(7, kind, options.length, 'solo states', wins.length, 'wins')
  assert.equal(wins.length, 0)
}
for (const [x, y, fx, fy] of [
  [352, 288, 224, 384],
  [640, 416, 96, 256],
]) {
  const layout = [piece('rail', x, y), piece('fan', fx, fy)]
  assert.equal(play(tea, layout).outcome, 'cold')
  for (const p of layout) {
    const rest = layout.filter((t) => t !== p)
    let count = 0
    for (const dx of [-32, 0, 32])
      for (const dy of [-32, 0, 32]) {
        const pos = placement(tea, rest, p.kind, p.x + dx, p.y + dy)
        if (pos && play(tea, [...rest, { ...p, x: pos[0], y: pos[1] }]).outcome === 'cold') count++
      }
    console.log(7, x, p.kind, count, 'winning nearby positions including centre')
  }
}
// Optional exhaustive check. Partition by rail index for parallel runs.
if (process.argv.includes('--all')) {
  const part = Number(process.env.PART ?? 0),
    chunks = Number(process.env.CHUNKS ?? 1)
  let pairs = 0,
    wins = 0,
    asDealt = 0
  for (const [index, rail] of Array.from(candidates(tea, [], 'rail')).entries()) {
    if (index % chunks !== part) continue
    for (const fan of candidates(tea, [rail], 'fan')) {
      pairs++
      if (play(tea, [rail, fan]).outcome !== 'cold') continue
      wins++
      if (rail.a === 1 && fan.a === 7) asDealt++
    }
  }
  console.log(JSON.stringify({ part, chunks, pairs, wins, asDealt }))
}
const b = challenge ? challengeBoards[7] : { ...boards[7], experiment: true, spout: [508, 304] }
for (const x of [96, 192, 224, 256, 608, 640, 672, 704, 736]) {
  const base = fresh(b)
  Object.assign(base[0], { x, y: 160 })
  const wins = {}
  if (x === 96 || x === 192)
    for (const kind of ['rail', 'fan', 'drum']) {
      const count = []
      for (const p of candidates(b, base, kind))
        if (play(b, [...base, p]).outcome !== 'miss') count.push([p.x, p.y, p.a])
      wins[kind] = [count.length, ...count.slice(0, 5)]
    }
  for (const source of ['seesaw', 'basket'])
    wins[source] = play(b, [
      ...base,
      piece('cord', 0, 0, 'line', { from: source, to: 'lid' }),
      piece('fan', 128, 544),
    ]).outcome
  console.log('8 release', x, JSON.stringify(wins))
}
const feeders = []
for (const x of [96, 128, 160, 192, 224, 256]) {
  const base = fresh(b)
  Object.assign(base[0], { x, y: 160 })
  for (const rail of candidates(b, base, 'rail')) {
    if (rail.a || Math.abs(rail.x - x) > 190) continue
    const s = play(b, [
      ...base,
      rail,
      piece('cord', 0, 0, 'line', { from: 'basket', to: 'lid' }),
      piece('fan', 128, 544),
    ])
    if (s.outcome === 'scent' && s.events.some((e) => e.name === 'roll')) feeders.push([x, rail.x, rail.y])
  }
}
console.log('8 rail to basket, check artwork for clearance', feeders.length, feeders.slice(0, 12))
