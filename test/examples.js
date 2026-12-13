import { boards, makePiece, fresh } from '../src/boards.js'
import { machine, step } from '../src/sim.js'
// A second mechanism for the same Breeze stamp.
export const drumBreeze = [6, 'breeze', ['rail', 320, 320], ['drum', 608, 512]]
export const solutions = [
  [1, 'tickle', ['rail', 320, 416]],
  [2, 'light', ['wheel', 448, 544]],
  [3, 'breeze', ['heavy', 192, 160], ['rail', 320, 352]],
  [4, 'tickle', ['drum', 640, 416, 1]],
  [5, 'scent', ['cord', 'basket', 'lid'], ['fan', 448, 512]],
  [6, 'breeze', ['rail', 320, 320], ['toaster', 704, 512]],
  [7, 'cold', ['rail', 320, 288], ['rail', 640, 416]],
  [8, 'cold', ['rail', 640, 416]],
  [8, 'scent', ['rail', 320, 288], ['cord', 'basket', 'lid'], ['fan', 128, 544]],
  [9, 'light', ['wheel', 448, 544], ['mirror', 704, 512, 1]],
  [10, 'light', ['fan', 192, 320]],
  [11, 'breeze', ['seesaw', 992, 320], ['cord', 'seesaw', 'quilt']],
  [12, 'light', ['wheel', 576, 576], ['cord', 'wheel', 'mask'], ['mirror', 704, 512, 1]],
  [12, 'scent', ['rail', 320, 320], ['cord', 'basket', 'quilt'], ['fan', 416, 552, 0]],
]
export function arrange([n, event, ...parts]) {
  const layout = fresh(boards[n - 1])
  for (const [k, x, y, a = 0] of parts) {
    if (k === 'cord') {
      layout.push(makePiece(k, 0, 0, 'line', { from: x, to: y }))
      continue
    }
    const p = layout.find((p) => p.kind === k && (p.move || p.rotate))
    if (p) Object.assign(p, { x, y, a })
    else layout.push(makePiece(k, x, y, layout.some((t) => t.id === k) ? k + '2' : k, { a }))
  }
  return layout
}
export function run(test, phase = 0) {
  const s = machine(boards[test[0] - 1], arrange(test), phase)
  while (!s.outcome) step(s)
  return s
}
