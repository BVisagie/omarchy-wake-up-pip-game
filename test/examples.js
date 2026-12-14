import { boards, fresh, makePiece } from '../src/boards.js'
import { plansFor } from '../src/clues.js'
import { machine, step } from '../src/sim.js'

// Every lightbulb example, plus mixed routes that combine parts of two
// examples. Each entry is [morning, wake event, ...pieces].
export const routes = [
  ...boards.flatMap((b) => plansFor(b).map(([name, icon, outcome, ...items]) => [b.n, outcome, ...items])),
  [8, 'scent', ['orange', 224, 160], ['cord', 'seesaw', 'lid'], ['fan', 128, 544]],
  [8, 'scent', ['rail', 224, 288], ['cord', 'basket', 'lid'], ['fan', 128, 544]],
  [12, 'scent', ['wheel', 576, 576], ['cord', 'wheel', 'quilt'], ['fan', 416, 552]],
  [12, 'light', ['rail', 320, 320], ['cord', 'basket', 'mask'], ['mirror', 704, 512, 1]],
]
// A second mechanism for the same Breeze stamp on Morning 6.
export const drumBreeze = routes.find(([n, , , drum]) => n === 6 && drum?.[0] === 'drum')
export const toastBreeze = routes.find(([n, , , toaster]) => n === 6 && toaster?.[0] === 'toaster')
export function design([n, event, ...items]) {
  const layout = fresh(boards[n - 1])
  for (const [k, x, y, a = 0] of items) {
    const existing = layout.find((p) => p.kind === k && (p.move || p.rotate))
    if (existing) Object.assign(existing, { x, y, a })
    else if (k === 'cord')
      layout.push(makePiece(k, 0, 0, 'line', { from: layout.find((v) => v.kind === x)?.id ?? x, to: y }))
    else layout.push(makePiece(k, x, y, k + layout.length, { a }))
  }
  return layout
}
export function simulate(b, layout, phase = 0) {
  const s = machine(b, layout, phase)
  while (!s.outcome) step(s)
  return s
}
export const run = (route, phase = 0) => simulate(boards[route[0] - 1], design(route), phase)
