// The first two clues point to a cause, never a peg. Coordinates here are in
// stage units. Example layouts are also run by the regression suite.
export const observations = [
  [
    'Can the feather reach Pip’s nose?',
    'Something heavy would pull the basket down.',
    [940, 494],
    [918, 339],
  ],
  ['What moves each time Pip snores?', 'A turning wheel winds up the blind.', [864, 544], 'wheel'],
  ['Pip’s cap is covering his ears.', 'Which ball could push the lever farther?', [1058, 390], 'seesaw'],
  [
    'Where does the ball go after the first bounce?',
    'Look at the arrow on the drum. Which way will the ball go?',
    [460, 232],
    'drum',
  ],
  ['Where could the smell of cinnamon go?', 'The bun has a lid. What could lift it?', [962, 548], [674, 577]],
  ['What stops the breeze?', 'A bump from below lifts this latch.', [460, 538], [690, 229]],
  [
    'How could three drops reach Pip?',
    'A breeze bends a drop while it’s in the air.',
    [974, 548],
    [260, 216],
  ],
  [
    'Could Pip wake up to a drop or a delicious smell?',
    'Watch what moves when the orange lands.',
    [974, 548],
    'orange',
  ],
  [
    'Can you aim the sunshine at Pip?',
    'The wheel can lift the shutter. What will spin it?',
    [1044, 522],
    'wheel',
  ],
  [
    'What’s in the way of the sunshine?',
    'Both the cloud and the wheel can feel a breeze.',
    [704, 320],
    [704, 182],
  ],
  [
    'Who is heavy enough to lift the quilt?',
    'One end of the lever can pull. Watch where the bird steps.',
    [1120, 449],
    [870, 320],
  ],
  [
    'What’s keeping Pip asleep?',
    'One cord can uncover the eyes or the nose. What will pull it?',
    [1044, 522],
    [990, 548],
  ],
]
export const challengeExamples = {
  1: [['Basket', 'basket', 'tickle', ['rail', 320, 416]]],
  2: [['Snore', 'wheel', 'light', ['wheel', 448, 544]]],
  3: [['Heavy ball', 'heavy', 'breeze', ['heavy', 192, 160], ['rail', 320, 352]]],
  4: [['Bounce', 'drum', 'tickle', ['drum', 640, 416, 1]]],
  5: [['Cinnamon', 'bun', 'scent', ['cord', 'basket', 'lid'], ['fan', 448, 512]]],
  6: [
    ['Toast', 'toast', 'breeze', ['rail', 320, 320], ['toaster', 704, 512]],
    ['Bounce', 'drum', 'breeze', ['rail', 320, 320], ['drum', 608, 512]],
  ],
  7: [
    ['Roll first', 'rail', 'cold', ['rail', 352, 288], ['fan', 224, 384]],
    ['Blow first', 'fan', 'cold', ['rail', 640, 416], ['fan', 96, 256]],
  ],
  8: [
    ['Cold drops', 'jug', 'cold', ['orange', 224, 160], ['rail', 672, 416]],
    ['Cinnamon', 'bun', 'scent', ['orange', 672, 160], ['cord', 'basket', 'lid'], ['fan', 128, 544]],
    ['Wind', 'fan', 'cold', ['orange', 224, 160], ['fan', 128, 352]],
  ],
  9: [
    ['Snore', 'wheel', 'light', ['wheel', 448, 544], ['mirror', 704, 512, 1]],
    ['Wind', 'fan', 'light', ['fan', 192, 320], ['mirror', 704, 512, 1]],
  ],
  10: [
    ['One breeze', 'fan', 'light', ['fan', 192, 320], ['wheel', 448, 320], ['cord', 'wheel', 'shutter']],
    ['Snore too', 'wheel', 'light', ['fan', 192, 320], ['wheel', 448, 544], ['cord', 'wheel', 'shutter']],
  ],
  11: [
    ['Bird power', 'seesaw', 'breeze', ['seesaw', 992, 320], ['cord', 'seesaw', 'quilt'], ['fan', 320, 480]],
  ],
  12: [
    ['Sunshine', 'mirror', 'light', ['wheel', 576, 576], ['cord', 'wheel', 'mask'], ['mirror', 704, 512, 1]],
    ['Cinnamon', 'bun', 'scent', ['rail', 320, 320], ['cord', 'basket', 'quilt'], ['fan', 416, 552]],
  ],
}
const oldExamples = {
  7: [['Two gutters', 'rail', 'cold', ['rail', 320, 288], ['rail', 640, 416]]],
  8: [
    ['Cold drops', 'jug', 'cold', ['rail', 640, 416]],
    ['Cinnamon', 'bun', 'scent', ['rail', 320, 288], ['cord', 'basket', 'lid'], ['fan', 128, 544]],
  ],
  9: [challengeExamples[9][0]],
  10: [['One breeze', 'fan', 'light', ['fan', 192, 320]]],
  11: [['Bird power', 'seesaw', 'breeze', ['seesaw', 992, 320], ['cord', 'seesaw', 'quilt']]],
}
export function plansFor(board) {
  return (board.comparison && oldExamples[board.n]) || challengeExamples[board.n]
}
export function noticeFor(board) {
  if (board.comparison && board.n === 7)
    return ['How could three drops reach Pip?', 'A drop can run along a slope.', [974, 548], board.spout]
  if (board.comparison && board.n === 9)
    return ['Can you aim the sunshine at Pip?', 'Which toy could open the shutter?', [1044, 522], [704, 182]]
  return observations[board.n - 1]
}
