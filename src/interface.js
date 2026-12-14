const symbols = {
  play: 'M13 8L38 24 13 40Z',
  stop: 'M10 10h28v28H10Z',
  pause: 'M15 10v28M32 10v28',
  sound: 'M5 18h7L24 8v32L12 30H5ZM31 17q6 7 0 14M37 10q12 14 0 28',
  mute: 'M5 18h7L24 8v32L12 30H5ZM31 18l12 12m0 -12L31 30',
  clock: 'M24 5a19 19 0 1 1-.01 0M24 14v11l9 5',
  help: 'M14 15a10 10 0 1 1 15 9q-5 2-5 7m0 8v1',
  undo: 'M17 10L6 21l11 10M8 21h14q18 0 18 17',
  redo: 'M31 10l11 11-11 10m9-10H26Q8 21 8 38',
  turn: 'M39 17A16 16 0 1 0 39 31M27 17h12V5',
  remove: 'M9 13h30M19 6h10M14 15l2 25h16l2-25M24 20v12',
  cancel: 'M11 11l26 26m0-26L11 37',
  done: 'M6 24l12 12L42 11',
  next: 'M7 24h34L27 10m14 14L27 38',
  hint: 'M19 33c0-7-8-7-8-16a13 13 0 1 1 26 0c0 9-8 9-8 16ZM21 41h6',
  back: 'M41 24H7l14-14M7 24l14 14',
}
function icon(name) {
  if (!symbols[name]) return ''
  const solid = ['play', 'stop'].includes(name)
  return `<svg aria-hidden="true" viewBox="0 0 48 48">${path(symbols[name], 'currentColor', name === 'pause' ? 9 : 5, solid ? 'style="fill:currentColor"' : '')}</svg>`
}
const btn = (action, label = '', symbol = '', cls = '', disabled = false, tip = label || action) =>
  `<button data-action="${action}" class="${cls}" aria-label="${tip}" title="${tip}" ${disabled ? 'disabled' : ''}>${icon(symbol)}${label}</button>`
function art(k, a = 0) {
  const scale =
    {
      rail: 0.3,
      ball: 1.04,
      heavy: 0.93,
      light: 1.2,
      drum: 0.44,
      basket: 0.49,
      feather: 0.67,
      cord: 0.79,
      seesaw: 0.39,
      mirror: 0.66,
    }[k] || 0.47
  const y = { rail: -6, basket: -16, feather: -31, drum: -20 }[k] || 0
  const angle = angles({ kind: k })[a]
  const fan =
    k === 'fan'
      ? use('blades', 0, 0, 0, scale) +
        path('M29 0h19l-8 -8m8 8l-8 8', '#bcffce', 5, `transform="rotate(${angle})"`)
      : ''
  return `<svg viewBox="-57 -38 114 76">${use(k, 0, y, k === 'rail' ? angle : 0, scale)}${fan}</svg>`
}
function picture(kind, n) {
  if (!CHALLENGE || kind !== 'cold') return art(badge[kind])
  const drops = n === 7 ? [-30, 0, 30] : [0]
  return (
    '<svg aria-hidden="true" viewBox="-54 -36 108 72">' +
    drops.map((x) => use('drop', x, 0, 0, n === 7 ? 1 : 1.55)).join('') +
    '</svg>'
  )
}
const badge = { tickle: 'feather', light: 'mirror', scent: 'bun', breeze: 'wheel', cold: 'jug' }
const nameFor = {
  tickle: 'Tickle',
  light: 'Sunshine',
  scent: 'Cinnamon',
  breeze: 'Breeze',
  cold: 'Cold drops',
}
const countWins = () => Object.keys(data.wins).length
const muteBtn = () =>
  btn(
    'mute',
    '',
    data.muted ? 'mute' : 'sound',
    data.muted ? 'gold' : '',
    false,
    data.muted ? 'Sound on · M' : 'Mute · M',
  )
const common = () =>
  muteBtn() +
  btn('help', '', 'help', '', false, 'How to play · ?') +
  btn('pause', '', 'pause', '', false, 'Pause and settings')
const row = (content) => `<div class="row">${content}</div>`
const lineUI = (content) => `<div class="line">${content}</div>`
function brand() {
  // Rounded lettering cut as two layers of painted wood.
  const wake =
    'M94 118l19 97 32-76 36 66 8-103M228 200l25-105 50 96m-66-24 47-5M345 87l7 99m2-48 54-58m-55 54 62 47M517 79h-60v101h66m-64-52h44M621 82l-6 69c-2 48 70 50 73 4l5-67M736 198l13-97c86 2 72 77-6 56M824 198l-11 20'
  const pip =
    'M217 470l-21-193c180-54 193 103 16 111M423 259v199m-35-198h70m-71 200h72M549 462l17-198c175-12 153 136-9 109M788 284l-23 111m-11 74v1'
  const letters = (d, w, fill) =>
    `<g transform="translate(0 13)">${path(d, '#301d2c', w + 24)}${path(d, '#b4502e', w + 11)}</g>` +
    path(d, '#502933', w + 21) +
    path(d, '#ffb74e', w + 10) +
    path(d, fill, w) +
    path(d, '#ffffe443', w * 0.21, 'transform="translate(-4 -6)"')
  return `<svg class="brand" role="img" aria-label="Wake Up, Pip!" viewBox="0 0 890 600">
    ${circle(448, 324, 267, '#153146', '#70332d', 26)}${circle(448, 324, 265, 'none', 'url(#pr-brass)', 16)}
    ${many(60, (i) => path(`M448 70v${i % 5 ? 12 : 28}`, '#ffa958', i % 5 ? 3 : 8, `transform="rotate(${6 * i} 448 324)"`))}
    ${letters(wake, 28, 'url(#pr-paper)')}
    ${letters(pip, 61, 'url(#pr-lemon)')}
    ${shine(94, 321, 2.4)}${shine(137, 392, 1.1)}${shine(830, 364, 1.3)}
    <path d="M108 537Q429 445 784 537L752 571l9 27Q445 517 136 598l12-35Z" fill="url(#pr-red)" stroke="#652a2d" stroke-width="8"/>
    <defs><path id="curve" d="M140 583Q446 499 756 583"/></defs>
    <text fill="#fff1bd" font-size="32" font-weight="950" letter-spacing="5"><textPath href="#curve" startOffset="50%" text-anchor="middle">TWELVE MORNINGS</textPath></text>
  </svg>`
}
function dial() {
  const hours = campaign
    .map(({ n, title }) => {
      const a = (n * Math.PI) / 6,
        done = data.wins[n],
        keys = Object.keys(done || {})
      return `<button data-action="level-${n}" aria-label="${n} · ${title}" title="${title}" class="hour ${stamped === n && !data.reduce ? 'stamp' : ''} ${done ? 'done' : ''} ${data.last === n ? 'active' : ''}" style="top:${288 - 268 * Math.cos(a)}px;left:${288 + 268 * Math.sin(a)}px">${n}${done ? picture(keys[0], n) : ''}${keys.length > 1 ? '<small>×2</small>' : ''}</button>`
    })
    .join('')
  return `<div class="dial"><div class="face"><h1>Mornings</h1><h2>${countWins()} of 12</h2>${row(countWins() === 12 ? btn('ending', 'Finale', 'play', 'gold') : btn('continue', 'Play', 'play', 'accent'))}</div>${hours}</div>`
}
function ui() {
  let hud = '',
    tray = ''
  $('box').dataset.mode = state
  $('box').classList.toggle('roomy', !!roomy())
  if (state === 'title') {
    hud =
      brand() +
      `<div class="launch row">${btn('continue', intro ? 'Skip' : data.work[data.last] ? 'Resume' : 'Play', 'play', 'play accent') + btn('dial', 'Mornings', 'clock', 'gold')}</div>`
    tray = '<div class="tag">Build a machine to wake a sleepy mouse.</div>' + lineUI(common())
    if (!TRIAL) {
      const tag = comparison
        ? (comparison === 'original' ? 'Original puzzles' : 'Revised puzzles') + ' · Practice'
        : CHALLENGE
          ? 'Challenge'
          : 'Classic'
      const links = comparison
        ? btn('compare', 'Switch puzzles', 'turn') + btn('compare-exit', 'End practice')
        : CHALLENGE
          ? btn('edition-classic', 'Classic', 'back') + btn('compare', 'Compare', 'turn')
          : btn('edition-challenge', 'Try Challenge', 'next', 'gold')
      tray = '<span class="edition">' + tag + '</span>' + lineUI(links) + lineUI(common())
    }
    if (TRIAL) {
      const trials = trialMornings.map((n) => btn('level-' + n, n + ' · ' + campaign[n - 1].title)).join('')
      tray =
        '<span class="tag">' +
        (writesBlocked ? 'Temporary trial' : 'Stage trial') +
        '</span>' +
        lineUI(trials) +
        lineUI(common())
    }
  } else if (state === 'dial') {
    hud = dial()
    tray =
      lineUI(btn('title', 'Back', 'back') + '<span class="tag">Pick an hour to play.</span>') +
      lineUI(common())
  } else if (state === 'ending') {
    hud = '<div class="finale"><h1>Good morning!</h1><h2>Now it’s the cuckoo’s turn to sleep.</h2></div>'
    const another =
      CHALLENGE && Object.keys(data.wins[12] || {}).length === 1
        ? btn('another', 'Try the other way', 'play', 'gold')
        : ''
    tray = row(
      btn('dial', 'Mornings', 'clock', 'accent') + another + btn('ending', 'Again', 'turn') + muteBtn(),
    )
  } else {
    hud = `<button class="tool" data-action="dial" title="All mornings"><b>${b.n}</b>${tinker ? 'Tinker' : b.title}${icon('clock')}</button>`
    if (roomy()) {
      const label = `Morning ${b.n} · ${b.title}${tinker ? ' · Tinker' : ''}`
      const full = clock < titleUntil && !held && !hint && editable()
      hud = `<button class="tool" data-action="dial" title="${label}" aria-label="${label} · All mornings"><b>${b.n}</b>${full ? '<span id="scene-title">' + b.title + '</span>' : ''}${tinker ? 'Tinker' : ''}${icon('clock')}</button>`
    }
    if (revealed && state === 'won') {
      hud += `<div class="success">${nameFor[sim.outcome]}! &nbsp; Pip’s awake!</div>`
      tray =
        lineUI(btn('again', 'Replay', 'turn') + btn('edit', 'Edit') + btn('tinker', 'Tinker')) +
        lineUI(
          btn(
            'next',
            finaleDue && !tinker ? 'Finale' : b.n === 12 || tinker ? 'Clock' : 'Next',
            'next',
            'accent play',
          ),
        ) +
        lineUI(btn('dial', 'Mornings', 'clock') + muteBtn())
    } else {
      const inv = stock(b, layout, tinker, data.wins)
      const pages = Math.ceil(inv.length / 4)
      const slots = inv
        .slice(page * 4, page * 4 + 4)
        .map(
          ({ kind, count }) =>
            `<button class="slot ${held?.kind === kind ? 'active' : ''}" data-action="pick-${kind}" title="${parts[kind][0]}" ${!count || !editable() ? 'disabled' : ''}>${art(kind, held?.kind === kind ? held.a : trayAngle(b, layout, kind, tinker))}${parts[kind][0]}${count > 1 ? '<small>×' + count + '</small>' : ''}</button>`,
        )
        .join('')
      const tools =
        btn('undo', '', 'undo', '', !undo.length || !editable(), 'Undo · Z') +
        btn('redo', '', 'redo', '', !redo.length || !editable(), 'Redo · Y')
      const run = editable()
        ? btn(
            'run',
            'Run',
            'play',
            'accent play' + (CHALLENGE && hint === 2 && !triedClue ? ' suggested' : ''),
          )
        : btn('stop', 'Stop', 'stop', 'gold play')
      let inventory = slots + (pages > 1 ? btn('page', '', 'next', '', !editable(), 'More pieces') : '')
      const p = held || layout.find((v) => v.id === selected)
      if (p && editable()) {
        const turn = canSwap(p)
          ? btn('swap', 'Swap weight', 'turn', 'gold')
          : angles(p).length > 1
            ? btn('turn', 'Turn', 'turn', 'gold')
            : ''
        const take =
          !p.fixed && layout.some((v) => v.id === p.id)
            ? btn('remove', p.kind === 'cord' ? 'Unhook' : 'Return', 'remove')
            : ''
        const exit =
          roomy() && !held ? btn('done', 'Done', 'done', 'accent') : btn('cancel', 'Cancel', 'cancel')
        if (roomy()) inventory = turn + take + exit
        else hud += '<div class="movebar">' + turn + take + exit + '</div>'
      }
      tray =
        `<div class="line" id="inventory">${inventory}</div>` +
        lineUI(tools + run + btn('speed', speed === 0.5 ? '½×' : speed + '×', '', '', false, 'Speed · V')) +
        lineUI(
          btn(
            'hint',
            CHALLENGE && triedClue ? 'Example' : '',
            'hint',
            (hint ? 'gold' : '') + (CHALLENGE && triedClue ? ' example-label' : ''),
            !editable(),
            CHALLENGE && triedClue ? 'Show an example' : 'Show a clue',
          ) + common(),
        )
      const routes = {
        6: [
          'Press the paddle to pop the toast up to the latch.',
          'Bounce the ball off the drum into the latch.',
        ],
        8: [
          'Tip the jug. Catch the drops below the spout.',
          'Catch the orange. Lift the lid and blow the cinnamon.',
        ],
        12: [
          'Wind the wheel. Lift the mask and aim the light.',
          'Catch the ball. Pull the quilt and turn the fan.',
        ],
      }
      const clue = CHALLENGE
        ? hint === 3
          ? plansFor(b)[exampleIndex][0] + ' · Try the glowing pieces.'
          : noticeFor(b)[Number(hint) - 1]
        : routes[b.n]?.[hint - 1] || b.hint
      const guide =
        held?.kind === 'cord'
          ? held.from
            ? 'Now pick a hook.'
            : 'Choose the part that will pull.'
          : hint
            ? clue
            : !CHALLENGE &&
                b.n === 2 &&
                !inv.length &&
                editable() &&
                !held &&
                layout[0].x === b.set[0].x &&
                layout[0].y === b.set[0].y
              ? 'Move the wheel into Pip’s breath.'
              : ''
      if (guide) hud += `<div role="status" class="clue">${guide}</div>`
    }
  }
  $('hud').innerHTML = hud
  $('tray').innerHTML = tray
  focusRing()
}
function panel(title, content) {
  const overlay = $('overlay')
  const active = overlay.contains(document.activeElement) ? document.activeElement : null
  $('overlay').innerHTML =
    `<div class="shade"><section class="panel" role="dialog" aria-modal="true" aria-label="${title}"><h1>${title}</h1>${content}</section></div>`
  const next = active?.id
    ? $(active.id)
    : overlay.querySelector('[data-action="' + active?.dataset.action + '"]')
  ;(next || overlay.querySelector('button'))?.focus({ preventScroll: true })
}
function showPanel() {
  if (!dialog) {
    $('overlay').innerHTML = ''
    return
  }
  if (dialog === 'compare') {
    panel(
      'Compare puzzles',
      '<p>Play on the same roomy stage with the same clues. Practice starts empty and never changes your pictures.</p>' +
        row(
          btn('compare-original', 'Original', 'clock') +
            btn('compare-revised', 'Revised', 'play', 'gold') +
            btn('close', 'Back'),
        ),
    )
  } else if (dialog === 'examples') {
    panel(
      'Pick an idea',
      row(
        plansFor(b)
          .map(([label, kind], i) =>
            btn(
              'example-' + i,
              art(kind) + label,
              '',
              'idea' + (i === exampleIndex ? ' gold' : ''),
              false,
              label,
            ),
          )
          .join(''),
      ) + row(btn('close', 'Back')),
    )
  } else if (dialog === 'picture') {
    const w = data.wins[chosen]
    panel(
      campaign[chosen - 1].title,
      '<p>Play a saved machine</p>' +
        Object.keys(w)
          .map((k) =>
            row(
              btn(
                'replay-' + k,
                (CHALLENGE ? picture(k, chosen) : '') + nameFor[k],
                CHALLENGE ? '' : 'play',
                'accent',
                false,
                nameFor[k],
              ) + btn('copy-' + k, 'Edit a copy', '', '', false, 'Edit a copy of ' + nameFor[k]),
            ),
          )
          .join('') +
        row(
          (data.work[chosen] ? btn('resume', 'Continue', '', 'gold') : '') +
            btn('sandbox', 'Tinker') +
            btn('fresh', 'Fresh') +
            btn('close', 'Back'),
        ),
    )
  } else if (dialog === 'help') {
    panel(
      'How to play',
      `<p>${isBoard() ? (CHALLENGE ? noticeFor(b)[0] : b.hint) : 'Choose a morning. Wake Pip with a tickle, sunshine, a breeze, cinnamon or cold drops.'}</p>
    <p>Pick a toy, then tap a peg. Tap a placed toy to move it. Use Turn to aim. For a cord, tap both glowing hooks. You can leave toys in the tray.</p>
    ${CHALLENGE ? '<p>The bulb gives two clues. Try a run, then ask for an example.</p>' : ''}
    <p>Tab changes area · Arrows or WASD move · Enter selects<br>F turns · Delete returns · Z undoes · Y redoes<br>Space runs or stops · V changes speed · M mutes<br>Esc cancels or pauses · ? shows help</p>
    ${row(btn('close', 'Got it', 'play', 'accent'))}`,
    )
  } else if (dialog === 'restore') {
    panel(
      'Load this backup?',
      row(
        btn(
          'confirm',
          CHALLENGE
            ? 'Replace Challenge progress'
            : TRIAL
              ? 'Replace trial progress'
              : 'Replace local progress',
          '',
          'gold',
        ) + btn('close', 'Cancel'),
      ),
    )
  } else {
    panel(
      comparison
        ? 'Practice · No saves'
        : CHALLENGE
          ? 'Challenge'
          : TRIAL
            ? writesBlocked
              ? 'Temporary trial'
              : 'Stage trial'
            : 'Take a break',
      `<label>Music <input id="music" type="range" min="0" max="100" value="${Math.round(data.music * 100)}"></label>
    <label>Effects <input id="effects" type="range" min="0" max="100" value="${Math.round(data.effects * 100)}"></label>
    ${row(btn('mute', data.muted ? 'Sound off' : 'Sound on', data.muted ? 'mute' : 'sound') + btn('reduce', data.reduce ? 'Reduced motion' : 'Full motion') + btn('help', 'Help', 'help'))}
    ${row((comparison ? btn('compare-exit', 'End practice') : btn('backup', TRIAL ? 'Save trial backup' : 'Save backup') + btn('load', 'Load backup')) + (isBoard() ? btn('reset', 'Start over') : '') + btn('dial', 'Clock', 'clock'))}
    ${originalSave != null ? row(btn('original', 'Download original save')) : ''}
    <p style="margin-top:24px">${canLeave ? 'Q goes back to Game Vibes.' : 'Home returns to the clock. Close the window to quit.'}</p>
    ${row(btn('close', 'Resume', 'play', 'accent') + btn('leave', canLeave ? 'Leave' : 'Home', 'back'))}`,
    )
  }
}
