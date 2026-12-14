// Display poses are derived from the last simulation tick. They cannot score,
// change a saved layout or leave a pending animation behind after a retry.
import { ballKinds, clamp } from './boards.js'

function easePose(t) {
  const u = clamp(t)
  return u * u * (3 - 2 * u)
}

function loosePose(q, age) {
  if (q.done || q.held) return q
  const water = q.kind === 'drop'
  const u = clamp(age / (water ? 0.34 : 0.48))
  if (u === 1) return { ...q, done: true }
  // Roll a short way along the gutter or glance off the latch. Remaining
  // travel is into the depth of the stage, behind the other toys.
  const dx = clamp(q.vx * 0.24, -76, 76) * u
  const dy = q.rail ? dx * q.rail.m : clamp(q.vy * 0.13, -22, 32) * u + 50 * u * u
  const fade = easePose((u - 0.24) / 0.76)
  return { ...q, x: q.x + dx, y: q.y + dy, spin: q.spin + dx / q.r, fade }
}

function settleToast(s, age) {
  const p = s.toaster
  const [x, y] = p.toast
  const slot = p.y - 38
  const u = clamp(age / 0.51)
  // Tinker can put other mechanisms between the slot and the slice.
  // Leave the slice at the contact and fade there if its path is occupied.
  const blocked = s.toys.some((toy) => {
    if (toy === p || ballKinds.includes(toy.kind)) return false
    const width = toy.kind === 'rail' || toy.kind === 'seesaw' ? 220 : 140
    return Math.abs(x - toy.x) < width && toy.y > y - 100 && toy.y < slot + 100
  })
  const toast = blocked
    ? [x, y, 0, 1 - easePose(u)]
    : [x, y + (slot - y) * u * u, u === 1 ? 0 : 11 * Math.sin(u * 2 * Math.PI) * (1 - u)]
  return s.toys.map((toy) => (toy === p ? { ...p, toast } : toy))
}

export function celebrationPose(s, age, reduced) {
  if (reduced) return s
  const pose = { ...s, balls: s.balls.map((q) => loosePose(q, age)) }
  if (s.toaster?.toast) pose.toys = settleToast(s, age)
  if (s.b.n === 6 && s.open && age < 0.32) {
    pose.open = easePose(age / 0.22)
    pose.air = s.air.map((jet) => {
      if (Math.abs(jet.c) < 0.001) return jet
      const edge = (460 - jet.x) / jet.c
      const y = jet.y + edge * jet.d
      if (edge < 0 || edge >= jet.len || y < 458 || y > 621) return jet
      const clear = easePose((age - 0.13) / 0.19)
      return { ...jet, len: edge + (jet.len - edge) * clear }
    })
  }
  return pose
}

// The knob rests 16 px above the lever's top edge, 6 px above its axis.
// Both the renderer and the sound schedule use the gap at the placed peg.
export const doorReturnAt = 0.56
export function hingeRig(layout) {
  const lever = layout.find((p) => {
    const dx = Math.abs(p.x - 870)
    return p.kind === 'seesaw' && dx > 55 && dx < 158 && Math.abs(p.y - 320) < 55
  })
  // Keep the knob over the copper end even at the outermost lever peg.
  const x = lever ? clamp(870, lever.x - 120, lever.x + 120) : 870
  const gap = lever ? lever.y - 22 - 260 : 78
  const reach = lever ? Math.abs(x - lever.x) : 0
  const stroke = Math.max(78, gap + reach * Math.tan((14 * Math.PI) / 180))
  const contact = gap / stroke
  const cues = [
    [120, 'doorSlide', 0.4],
    [120 + Math.ceil(60 * contact), lever ? 'doorLand' : 'doorEnd', x / 720 - 1],
    [540, 'doorReturn', 0.4], // The unlatched door comes back at 4.5 s on a miss.
  ]
  return { lever, x, reach, stroke, contact, cues }
}

// The sill blends into the upper rail. Sample each foot independently on the slope.
export function perchHeight(arm, x) {
  const rail = 266 - 7 + ((1140 - x) / (1140 - arm.x)) * (arm.y - 19 - 266)
  return 253 + (rail - 253) * easePose((1100 - x) / 30)
}

export function hingePose(s, rig, winAge, reduced) {
  const { lever, x, reach, stroke, contact } = rig
  let door = s.door
  const won = winAge != null
  if (won && !reduced && door > 0) {
    const settle = door + (1 - door) * easePose(winAge / 0.12)
    door = settle * (1 - easePose((winAge - doorReturnAt) / 0.52))
  }
  const arm = { x, y: 260 + door * stroke }
  // Before the bird moves, Tinker may already have loaded a lever with a ball.
  // On the return stroke use the displayed position all the way back to zero.
  if (!lever || !s.door) return { ...s, arm, door }
  const down = easePose((door - contact) / (1 - contact))
  if (door >= contact) {
    const tilt = (14 * Math.PI * down) / 180
    arm.y = lever.y + reach * Math.tan(tilt) - 6 / Math.cos(tilt) - 16
  }
  const toys = s.toys.map((p) => (p.id === lever.id ? { ...p, down } : p))
  const pulls = lever.x > x && s.layout.some((p) => p.from === lever.id && p.to === 'quilt')
  // Leave Pip uncovered when the bird steps back into the clock.
  const quilt = pulls ? (won && !reduced && winAge >= doorReturnAt ? 1 : down) : s.quilt
  const balls = s.balls.map((q) =>
    q.held?.id === lever.id ? { ...q, y: lever.y - q.r - 13 + 27 * down } : q,
  )
  return { ...s, door, arm, toys, quilt, balls }
}
