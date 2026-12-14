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
