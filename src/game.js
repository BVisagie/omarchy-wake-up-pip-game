const audio = createPipAudio(doorReturnAt)
const temporary = FIXED_SEED
const canLeave = launchParam('host') !== 'kids' && history.length > 1
let state = 'title',
  age = 0,
  clock = 0,
  dialog = '',
  data = blank(),
  speed = 1,
  sim,
  hinge,
  b = boards[0],
  layout = []
let undo = [],
  redo = [],
  trace = [],
  pointer = [320, 416],
  held = null,
  selected = '',
  hint = false,
  clueStage = 0,
  triedClue = false,
  exampleIndex = 0,
  page = 0
let stamped = 0,
  idleSwing = 0,
  intro = false,
  tinker = false,
  revealed = false,
  nextTapAt = 0,
  chosen = 1,
  finaleDue = false,
  replaying = false,
  zone = '',
  drag,
  backup,
  messageTimer,
  originalSave,
  writesBlocked = false,
  trayOrigin = '',
  firstPress = false,
  soundStarted = false,
  titleUntil = 0,
  lastContact
const focusIndex = { tray: 0, hooks: 0, toolbar: 0 }
const editable = () => state === 'edit' || state === 'miss'
const movable = (p) => !p.fixed || p.rotate || p.move
const current = () => layout.find((p) => p.id === selected)
const idFor = (k) => {
  let i = 1
  while (layout.some((p) => p.id === k + i)) i++
  return k + i
}
function notify(text) {
  $('message').textContent = text
  clearTimeout(messageTimer)
  messageTimer = setTimeout(() => ($('message').textContent = ''), 2300)
}
function persist() {
  if (!temporary && (writesBlocked || !saved.set('state', data)))
    notify('Storage is full or unavailable. Use Save backup in Pause.')
}
function mix() {
  audio.mix(data.music, data.effects, data.muted)
}
// Browsers hold sound until the first press. Note whether this press is the one
// that starts it. Do not ask the audio, which can take a moment to begin.
function startSound(press) {
  if (press) firstPress = !soundStarted
  audio.unlock()
  soundStarted ||= navigator.userActivation?.hasBeenActive ?? true
}
function modal(next) {
  dialog = next
  audio.pause(!!dialog || document.hidden)
  showPanel()
  if (!dialog) ui()
}
function cancel() {
  held = null
  selected = ''
  drag = null
  zone = ''
}
function mode(next) {
  state = next
  age = 0
  revealed = false
  if (!editable()) zone = ''
  audio.scene(b.n, state)
  ui()
}
function home(next = 'dial') {
  if (next === 'ending' && finaleDue) {
    finaleDue = false
    data.ended = true
    persist()
  }
  intro = false
  cancel()
  modal('')
  audio.stop()
  b = boards[0]
  sim = null
  mode(next)
  roomArt()
  for (const id of ['fixtures', 'toys', 'motion', 'cursor']) paint(id, '')
  if (next === 'dial' && stamped) {
    audio.cue('stamp')
    stamped = 0
  }
  // The opening plays once, when Play starts the introduction.
  if (next === 'ending') audio.cue(next)
}
function resetClues() {
  hint = false
  clueStage = 0
  triedClue = false
  exampleIndex = 0
}
function showClue() {
  if (clueStage < 2) hint = ++clueStage
  else if (!triedClue) {
    hint = 2
    notify('Try a run to see an example.')
  } else if (plansFor(b).length > 1) modal('examples')
  else hint = 3
}
function canSwap(p) {
  return (
    b.n === 3 &&
    !tinker &&
    p &&
    ['light', 'heavy'].includes(p.kind) &&
    layout.some((v) => v.id === p.id)
  )
}
function enter(n, how = 'work', answer) {
  if (dialog) modal('')
  cancel()
  audio.stop()
  b = boards[n - 1]
  tinker = how === 'sandbox'
  replaying = how === 'replay'
  const first = Object.values(data.wins[n] || {})[0]
  const source = tinker ? data.inventions[n] || first : how === 'fresh' ? null : answer || data.work[n]
  layout = structuredClone(source || fresh(b))
  sim = machine(b, layout)
  resetClues()
  trace = []
  // A fresh start or saved answer can be undone to get back to the last draft.
  const previous = data.work[n]
  undo = !replaying && !tinker && previous && (how === 'fresh' || answer) ? [structuredClone(previous)] : []
  redo = []
  page = 0
  pointer = [320, 416]
  focusIndex.tray = focusIndex.toolbar = focusIndex.hooks = 0
  trayOrigin = ''
  titleUntil = clock + (data.reduce ? 0 : 1.8)
  if (!replaying) data.last = n
  if (!replaying) saveWork()
  mode('edit')
  roomArt()
  if (replaying) runMachine()
}
function saveWork() {
  data[tinker ? 'inventions' : 'work'][b.n] = structuredClone(layout)
  persist()
}
function commit(next, cue = 'place', focus = '') {
  undo.push(layout)
  if (undo.length > 80) undo.shift()
  redo = []
  restoreEdit(next, cue, focus)
}
function restoreEdit(next, cue, focus) {
  const keyboard = !!zone
  cancel()
  selected = focus
  layout = next
  hint = false
  if (selected && !canSwap(current()) && angles(current()).length === 1) selected = ''
  trace = []
  sim = machine(b, layout)
  replaying = false
  mode('edit')
  if (keyboard) focusTray()
  audio.cue(cue)
  saveWork()
}
function historyMove(from, to) {
  if (!from.length) return
  to.push(layout)
  restoreEdit(from.pop(), 'undo', '')
}
function pick(k) {
  if (!stock(b, layout, tinker, data.wins).some((p) => p.kind === k && p.count)) return
  cancel()
  titleUntil = 0
  trayOrigin = k
  // A requested example stays up while its toy is carried.
  if (hint !== 3) hint = false
  held = makePiece(k, ...pointer, idFor(k), { a: trayAngle(b, k, tinker) })
  zone = k === 'cord' ? 'hooks' : 'board'
  focusIndex.hooks = 0
  if (k === 'cord' && !portsFor().length) {
    cancel()
    notify('Add a basket, lever or wheel with a free hook first.')
  }
  audio.cue('pick')
  ui()
}
function portsFor() {
  if (held && held.kind !== 'cord') return []
  if (held?.kind === 'cord') {
    if (!held.from)
      return layout
        .filter((p) => sources.includes(p.kind) && !layout.some((v) => v.from === p.id))
        .map((p) => {
          const [x, y] = outlet(p)
          return { x, y, id: p.id }
        })
    return hooks(b)
      .filter((id) => !layout.some((p) => p.to === id))
      .map((id) => {
        const [x, y] = hookPoint(b, id)
        return { x, y, id }
      })
  }
  return layout
    .filter((p) => p.kind === 'cord' && !p.fixed)
    .map((p) => {
      const [x, y] = hookPoint(b, p.to)
      return { x, y, id: p.id }
    })
}
function focusedPort() {
  const ports = portsFor()
  focusIndex.hooks = clamp(focusIndex.hooks, 0, Math.max(0, ports.length - 1))
  return ports[focusIndex.hooks]
}
function nearestPort(x, y) {
  let best,
    radius = 65
  for (const port of portsFor()) {
    const d = Math.hypot(port.x - x, port.y - y)
    if (d < radius) {
      best = port
      radius = d
    }
  }
  return best
}
function hit(x, y) {
  let best,
    dist = Infinity
  for (const p of layout.filter(movable)) {
    let [u, v] = p.kind === 'cord' ? hookPoint(b, p.to) : [p.x, p.y]
    let d = Math.hypot(u - x, v - y)
    if (p.kind === 'feather') {
      const pose = featherPose(layout.find((basket) => basket.id === p.parent))
      const along = clamp((x - pose.x) * pose.dx + (y - pose.y) * pose.dy, 0, 90)
      d = Math.min(d, Math.hypot(pose.x + along * pose.dx - x, pose.y + along * pose.dy - y))
    }
    if (p.kind === 'rail' || p.kind === 'seesaw') {
      const a = rad(angles(p)[p.a]),
        length = p.kind === 'rail' ? 180 * scaleOf(b, p) : 120
      const t = clamp((x - u) * Math.cos(a) + (y - v) * Math.sin(a), -length, length)
      d = Math.hypot(u + t * Math.cos(a) - x, v + t * Math.sin(a) - y)
    }
    if (p.kind === 'cord') d = Math.min(d, Math.hypot(x - u, y - clamp(y, 96, v)))
    if (p.kind === 'drum' || p.kind === 'basket')
      d = Math.hypot(Math.max(0, Math.abs(u - x) - 70), v + 27 - y)
    if (p.kind === 'toaster')
      d = Math.min(
        Math.hypot(Math.max(0, Math.abs(x - u) - 55), Math.max(0, Math.abs(y - v) - 35)),
        Math.hypot(x - u - paddle.seat, y - v - paddle.top - 10),
      )
    if (p.move || p.rotate) d = Math.min(d, Math.hypot(u + 49 - x, v - 51 - y))
    if (d < dist && d < (['fan', 'mirror', 'wheel'].includes(p.kind) ? 78 : 53)) {
      dist = d
      best = p
    }
  }
  return best
}
function dropAt(x, y) {
  return placement(
    b,
    layout.filter((p) => p.id !== held.id),
    held.kind,
    x,
    y,
  )
}
function boardAction(x, y, focused) {
  if (!editable() || dialog) return
  const example = hint === 3
  if (hint && !example) {
    hint = false
    ui()
  }
  pointer = [x, y]
  if (held?.kind === 'cord') {
    const port = focused || nearestPort(x, y)
    if (!port) {
      notify('Tap a glowing hook.')
      return
    }
    if (!held.from) {
      held.from = port.id
      zone = 'hooks'
      focusIndex.hooks = 0
      if (!portsFor().length) {
        notify('The hooks are full. Unhook a cord first.')
        cancel()
      }
      audio.cue('pick')
      ui()
    } else {
      const p = makePiece('cord', 0, 0, held.id, { from: held.from, to: port.id })
      commit([...layout, p], 'rope', p.id)
    }
    return
  }
  if (held) {
    const pos = dropAt(x, y)
    if (!pos) {
      if (held.kind !== 'toaster') notify('Try another peg.')
      return
    }
    const p = { ...held, x: pos[0], y: pos[1] }
    if (pos[2]) p.parent = pos[2]
    const next = layout.some((v) => v.id === p.id)
      ? layout.map((v) => (v.id === p.id ? p : v.parent === p.id ? { ...v, x: p.x, y: p.y + 75 } : v))
      : [...layout, p]
    pointer = [p.x, p.y]
    commit(next, 'place', p.id)
    return
  }
  const p = focused ? layout.find((v) => v.id === focused.id) : hit(x, y)
  titleUntil = 0
  if (!p) hint = false
  if (!p && selected) return action('done')
  cancel()
  if (p) {
    trayOrigin = p.kind
    selected = p.id
    if (p.rotate) {
      turn()
      return
    }
    if (p.kind !== 'cord') held = { ...p }
    if (b.orangeStops && p.kind === 'orange') pointer = [p.x, p.y]
    audio.cue('pick')
  }
  ui()
}
function turn() {
  const p = held || current() || hit(...pointer)
  if (!p || angles(p).length < 2) return
  const next = { ...p, a: (p.a + 1) % angles(p).length }
  if (held) {
    held = next
    audio.cue('turn')
    ui()
  } else
    commit(
      layout.map((v) => (v.id === p.id ? next : v)),
      p.kind === 'mirror' ? 'mirror' : 'turn',
      p.id,
    )
}
function removePart() {
  const port = zone === 'hooks' && !held ? focusedPort() : null
  const p = port
    ? layout.find((v) => v.id === port.id && v.kind === 'cord')
    : held || current() || (zone === 'board' && hit(...pointer))
  if (!p || p.fixed) return
  if (!layout.includes(p) && !layout.some((v) => v.id === p.id)) {
    cancel()
    ui()
    return
  }
  commit(
    layout.filter((v) => v.id !== p.id && v.from !== p.id && v.parent !== p.id),
    'undo',
  )
}
function runMachine() {
  if (clueStage === 2) {
    triedClue = true
    notify('')
  }
  cancel()
  hint = false
  trace = []
  idleSwing = 46 * Math.sin((clock / 1.76) * Math.PI * 2)
  sim = machine(b, layout, data.phase)
  hinge = b.n === 11 ? hingeRig(layout) : null
  sim.tinker = tinker
  mode('run')
  audio.cue('run')
  if (layout.some((p) => p.kind === 'fan')) audio.cue('fan')
}
function stopMachine() {
  audio.stop()
  if (replaying) {
    // Without a draft, keep the picture in memory until the first edit.
    replaying = false
    if (data.work[b.n]) layout = structuredClone(data.work[b.n])
  }
  sim = machine(b, layout)
  mode('edit')
}
function update() {
  const start = sim.events.length
  const cloud = sim.cloud
  step(sim)
  // The cloud's runner knocks once when it reaches either end of its rod.
  runnerStop(cloud, sim.cloud, audio.cue)
  if (hinge) {
    for (const [tick, cue, pan] of hinge.cues) if (tick === sim.tick) audio.cue(cue, pan)
  }
  for (let i = start; i < sim.events.length; i++) {
    const e = sim.events[i]
    audio.cue(e.name, e.x / 720 - 1, e.strength)
  }
  if (sim.tinker && sim.events.length > 80) sim.events.length = 0
  if (!sim.outcome) return
  if (sim.outcome === 'miss') {
    if (replaying) return stopMachine()
    trace = sim.trace
    lastContact = sim.lastContact
    sim = machine(b, layout)
    mode('miss')
  } else {
    if (!tinker && !replaying) {
      const w = (data.wins[b.n] ??= {})
      if (!w[sim.outcome]) stamped = b.n
      w[sim.outcome] ??= structuredClone(layout)
      saveWork()
      if (countWins() === 12 && !data.ended) finaleDue = true
    }
    mode('won')
  }
}
function action(cmd) {
  // Assistive tools can click without a press.
  startSound(!soundStarted)
  const first = firstPress
  firstPress = false
  const [key, arg] = cmd.split('-')
  switch (key) {
    case 'example':
      exampleIndex = Number(arg)
      hint = 3
      zone = ''
      modal('')
      return
    case 'another':
      enter(12, 'fresh')
      return
    case 'mute':
      // If this press starts the sound, do not mute it as well.
      if (!first || data.muted) data.muted = !data.muted
      mix()
      persist()
      ui()
      showPanel()
      return
    case 'reduce':
      data.reduce = !data.reduce
      persist()
      showPanel()
      return
    case 'close':
      modal('')
      return
    case 'pause':
      modal(dialog ? '' : 'pause')
      return
    case 'help':
      modal(dialog === 'help' ? '' : 'help')
      return
    case 'leave':
      if (canLeave) history.back()
      else home()
      return
    case 'title':
    case 'dial':
    case 'ending':
      home(key)
      return
    case 'level':
      intro = false
      chosen = Number(arg)
      if (data.wins[chosen]) modal('picture')
      else enter(chosen)
      return
    case 'continue':
      if (state === 'title' && !intro && !data.work[data.last] && !data.reduce && !temporary) {
        intro = true
        age = 0
        audio.cue('opening')
        ui()
      } else {
        intro = false
        enter(data.last)
      }
      return
    case 'resume':
      enter(chosen)
      return
    case 'copy':
      enter(chosen, 'work', data.wins[chosen][arg])
      return
    case 'sandbox':
    case 'fresh':
      enter(chosen, key)
      return
    case 'replay':
      enter(chosen, 'replay', data.wins[chosen][arg])
      return
    case 'edit':
      enter(b.n, tinker ? 'sandbox' : 'work', layout)
      return
    case 'tinker':
      enter(b.n, 'sandbox')
      return
    case 'again':
      runMachine()
      return
    case 'reset':
      if (replaying) return
      resetClues()
      audio.stop()
      modal('')
      commit(fresh(b))
      return
    case 'next':
      if (finaleDue && !tinker) home('ending')
      else if (b.n === 12 || tinker) home()
      else enter(b.n + 1)
      return
    case 'skip':
      revealWin()
      return
    case 'speed':
      speed = speed === 1 ? 2 : speed === 2 ? 0.5 : 1
      audio.cue('turn')
      ui()
      return
    case 'run':
      runMachine()
      return
    case 'stop':
      stopMachine()
      return
    case 'original':
    case 'backup': {
      const url = URL.createObjectURL(
        new Blob([key === 'original' ? originalSave : JSON.stringify(data)], { type: 'application/json' }),
      )
      const a = document.createElement('a')
      a.href = url
      a.download = key === 'original' ? 'pip-challenge-original.json' : 'pip-challenge-mornings.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 2000)
      return
    }
    case 'load':
      $('file').click()
      return
    case 'confirm':
      data = backup
      finaleDue = countWins() === 12 && !data.ended
      persist()
      mix()
      home()
      return
  }
  if (!editable()) return
  switch (key) {
    case 'page':
      page = (page + 1) % Math.ceil(stock(b, layout, tinker, data.wins).length / 4)
      break
    case 'hint':
      showClue()
      audio.cue('click')
      break
    case 'done':
    case 'cancel': {
      const keyboard = !!zone
      const origin = current()
      if (keyboard && held && origin) pointer = [origin.x, origin.y]
      cancel()
      hint = false
      ui()
      if (keyboard) focusTray()
      return
    }
    case 'pick':
      pick(arg)
      return
    case 'swap': {
      const p = held || current()
      if (!canSwap(p)) return
      const kind = p.kind === 'heavy' ? 'light' : 'heavy'
      commit(
        layout.map((v) => (v.id === p.id ? { ...v, kind } : v)),
        'place',
        p.id,
      )
      return
    }
    case 'turn':
      turn()
      return
    case 'remove':
      removePart()
      return
    case 'undo':
      historyMove(undo, redo)
      return
    case 'redo':
      historyMove(redo, undo)
      return
  }
  ui()
}
function focusTray() {
  const items = buttons('tray')
  zone = items.length ? 'tray' : 'toolbar'
  const desired = items.length ? 'pick-' + trayOrigin : 'run'
  focusIndex[zone] = Math.max(
    0,
    buttons(zone).findIndex((el) => el.dataset.action === desired),
  )
  focusRing()
}
function buttons(area) {
  const sel = dialog
    ? '#overlay button, #overlay input'
    : area === 'tray'
      ? '#inventory button'
      : '#tray button:not(#inventory button),#hud button'
  return [...document.querySelectorAll(sel)].filter((el) => !el.disabled)
}
function focusRing() {
  document.querySelectorAll('.focus').forEach((el) => el.classList.remove('focus'))
  if (['tray', 'toolbar'].includes(zone)) {
    const els = buttons(zone)
    focusIndex[zone] = clamp(focusIndex[zone], 0, Math.max(0, els.length - 1))
    els[focusIndex[zone]]?.classList.add('focus')
  }
}
function nextZone(dir) {
  const zones = editable()
    ? ['tray', 'board', 'hooks', 'toolbar'].filter(
        (z) => z === 'board' || (z === 'hooks' ? portsFor().length : buttons(z).length),
      )
    : ['toolbar']
  zone = zones.includes(zone)
    ? zones[(zones.indexOf(zone) + dir + zones.length) % zones.length]
    : zones[dir === 1 ? 0 : zones.length - 1]
  if (zone === 'hooks') focusedPort()
  focusRing()
}
function revealWin(guardTap = true) {
  if (state !== 'won' || revealed) return
  revealed = true
  nextTapAt = performance.now() + (guardTap ? 400 : 0)
  zone = ''
  audio.cue('stamp')
  ui()
}
function keypress(e) {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  const k = e.code,
    dir = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      KeyA: [-1, 0],
      KeyD: [1, 0],
      KeyW: [0, -1],
      KeyS: [0, 1],
    }[k]
  if (
    !dir &&
    ![
      'Tab',
      'Escape',
      'KeyP',
      'KeyQ',
      'KeyM',
      'KeyV',
      'KeyF',
      'KeyZ',
      'KeyY',
      'Slash',
      'Space',
      'Enter',
      'Delete',
      'Backspace',
      'Home',
    ].includes(k)
  )
    return
  if (dialog && e.target.type === 'range' && dir) return
  e.preventDefault()
  if (e.repeat && !dir) return
  startSound(true)
  if (k === 'KeyM') return action('mute')
  if (k === 'Slash') return action('help')
  if (dialog) {
    if (k === 'Escape' || k === 'KeyP') return action('close')
    if (k === 'KeyQ' && dialog === 'pause') return action('leave')
    if (k === 'Home' && dialog === 'pause') return home()
    const els = buttons()
    if (k === 'Enter' || k === 'Space') {
      document.activeElement?.click()
      return
    }
    if (dir || k === 'Tab') {
      const d = dir ? dir[0] + dir[1] : e.shiftKey ? -1 : 1
      els[(els.indexOf(document.activeElement) + d + els.length) % els.length]?.focus()
    }
    return
  }
  if (k === 'Escape') {
    if (state === 'won' && !revealed) return revealWin(false)
    if (hint) {
      // Escape puts a carried or selected toy back and clears its example together.
      hint = false
      if (!held && !(isBoard() && selected)) {
        ui()
        return
      }
    }
    if (intro) return action('continue')
    if (held || (isBoard() && selected)) {
      if (isBoard() && !zone) zone = 'board'
      return action(held ? 'cancel' : 'done')
    }
    if (['won', 'title', 'ending'].includes(state)) return action('leave')
    if (state === 'dial') return home('title')
    return action('pause')
  }
  if (k === 'KeyP') return action('pause')
  if (k === 'Tab') return nextZone(e.shiftKey ? -1 : 1)
  if (dir) {
    if (!zone) zone = editable() ? 'board' : 'toolbar'
    if (zone === 'board') {
      if (!held && selected) {
        selected = ''
        ui()
      }
      if (b.orangeStops && held?.kind === 'orange') {
        const stops = b.orangeStops
        const index = stops.indexOf(orangeStop(b, pointer[0]))
        pointer = [stops[clamp(index + dir[0] + dir[1], 0, stops.length - 1)], 160]
        return
      }
      pointer = [
        clamp(snap(pointer[0]) + dir[0] * 32, 32, 1376),
        clamp(snap(pointer[1]) + dir[1] * 32, 96, 672),
      ]
    } else {
      const n = zone === 'hooks' ? portsFor().length : buttons(zone).length
      focusIndex[zone] = (focusIndex[zone] + dir[0] + dir[1] + n) % n
      focusRing()
    }
    return
  }
  if (k === 'Enter') {
    if (zone === 'board') {
      boardAction(...pointer)
      if (!zone) zone = 'board'
      return
    }
    if (zone === 'hooks') {
      const p = focusedPort()
      const last = pointer
      if (p) boardAction(p.x, p.y, p)
      pointer = last
      return
    }
    if (zone) return buttons(zone)[focusIndex[zone]]?.click()
    if (editable()) return buttons('tray')[0]?.click() || undefined
  }
  if (k === 'Space' || k === 'Enter') {
    if (state === 'title' || state === 'dial') return action('continue')
    if (state === 'ending') return home()
    if (state === 'won') return revealed ? action('next') : revealWin(false)
    return action(editable() ? 'run' : 'stop')
  }
  if (!isBoard()) return
  const cmd = {
    KeyV: 'speed',
    KeyF: 'turn',
    KeyZ: 'undo',
    KeyY: 'redo',
    Delete: 'remove',
    Backspace: 'remove',
  }[k]
  if (cmd) action(cmd)
}
function stagePoint(e) {
  const r = $('stage').getBoundingClientRect()
  return [((e.clientX - r.left) * 1440) / r.width, ((e.clientY - r.top) * 728) / r.height]
}
// Fit the stage to the window. A small, tall window has room under the stage,
// so the tray stacks into two rows of larger controls there. The stage and its
// peg coordinates never change, and it gives up at most 6% of its size.
const stackedTray = 222
let hudZoom = 1
function fit() {
  const row = Math.min(innerWidth / 1440, innerHeight / 860)
  let zoom = Math.min(1.6, 60 / (76 * row), (innerHeight / (0.94 * row) - 728) / stackedTray)
  const stack = zoom >= 1.15
  if (!stack) zoom = 1
  const tray = stack ? stackedTray * zoom : 132
  const scale = Math.min(innerWidth / 1440, innerHeight / (728 + tray))
  hudZoom = clamp(0.68 / scale, 1, 1.5)
  const style = document.documentElement.style
  for (const [key, value] of Object.entries({ scale, ui: zoom, tray: tray + 'px', hud: hudZoom }))
    style.setProperty('--' + key, value)
  $('box').classList.toggle('stack', stack)
  if (dialog) showPanel()
}
function build() {
  fit()
  addEventListener('resize', fit)
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
  if (!temporary) {
    try {
      const key = 'omarchy-game:' + NAME + ':state'
      const restored = readProgress(localStorage, key)
      if (restored.data) data = restored.data
      originalSave = restored.prior
      writesBlocked = !!restored.blocked
      if (restored.recovered) notify('Some progress could not load. The original is available in Pause.')
    } catch {
      writesBlocked = true
    }
    if (writesBlocked) notify('Local saving is unavailable. Use Save backup in Pause.')
  }
  if (motionPreference.matches) data.reduce = true
  motionPreference.addEventListener('change', (e) => {
    if (e.matches) data.reduce = true
  })
  finaleDue = countWins() === 12 && !data.ended
  mix()
  buildStage()
  roomArt()
  ui()
  addEventListener('keydown', (e) => {
    keypress(e)
    firstPress = false
  })
  // Skip and Next can occupy the same spot. Accept only a fresh press on Next.
  let nextPress
  addEventListener('click', (e) => {
    const button = e.target.closest('button')
    if (button?.dataset.action === 'next' && e.detail && nextPress !== button) return
    if (button && !button.disabled) action(button.dataset.action)
  })
  // With a click target of its own, the stage keeps a touch that lands on a
  // peg just below the corner button, instead of the browser handing it over.
  $('stage').addEventListener('click', () => {})
  addEventListener('pointerdown', (e) => {
    startSound(true)
    nextPress = performance.now() >= nextTapAt ? e.target.closest('[data-action="next"]') : null
    if (dialog || !editable() || e.button !== 0) return
    zone = ''
    focusRing()
    const [x, y] = stagePoint(e)
    const cmd = e.target.closest('button')?.dataset.action
    if (cmd?.startsWith('pick-') && cmd !== 'pick-cord') drag = { x, y, cmd }
    else if (e.target.closest('#stage')) drag = { x, y, board: true }
  })
  addEventListener('pointermove', (e) => {
    if (!editable() || dialog) return
    const [x, y] = stagePoint(e)
    if (drag && !drag.moved && Math.hypot(x - drag.x, y - drag.y) > 13) {
      const start = drag
      if (start.cmd) action(start.cmd)
      else if (!held) boardAction(start.x, start.y)
      drag = { ...start, moved: true }
    }
    if (held && y < 728 && y > 0) {
      pointer = [x, y]
      zone = held.kind === 'cord' ? 'hooks' : 'board'
    }
  })
  addEventListener('pointerup', (e) => {
    // A touch may only start sound once it lifts.
    startSound(false)
    // A swipe or a right click ends here. Only a press on the sound button goes on to click it.
    if (e.button || !document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-action="mute"]')) firstPress = false
    if (!drag) return
    const start = drag
    drag = null
    const [x, y] = stagePoint(e)
    if (start.moved && !held) return
    if ((start.board || start.moved) && y >= 0 && y < 728) boardAction(x, y)
  })
  addEventListener('pointercancel', () => {
    firstPress = false
    drag = null
  })
  addEventListener('input', (e) => {
    if (['music', 'effects'].includes(e.target.id)) {
      data[e.target.id] = e.target.valueAsNumber / 100
      mix()
      persist()
    }
  })
  $('file').onchange = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      if (file.size > 256 * 1024) throw Error()
      const raw = JSON.parse(await file.text())
      backup = readBackup(raw)
      modal('restore')
    } catch {
      notify('This backup is from another version of Pip.')
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'run' && !dialog) modal('pause')
    else audio.pause(document.hidden || !!dialog)
  })
}
