const $ = (id) => document.getElementById(id)
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const use = (kind, x = 0, y = 0, a = 0, s = 1) =>
  `<use href="#toy-${kind}" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`
const path = (d, c, w, attrs = '') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${attrs}/>`
const circle = (x, y, r, c, stroke = 'none', w = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`
const line = (pts, c, w, attrs) => path('M' + pts.map((p) => p.join(' ')).join('L'), c, w, attrs)
const rod = (d, w = 9) => path(d, '#522c36', w + 7) + path(d, '#d47739', w) + path(d, '#ffc471', w * 0.42)
const shine = (x, y, r = 1) =>
  `<path transform="translate(${x} ${y}) scale(${r})" fill="#fff2b0" d="M0 -13Q1 -2 10 0Q1 2 0 13Q-1 2 -10 0Q-1 -2 0 -13"/>`
const screw = (x, y) =>
  circle(x, y, 10, 'url(#pr-rivet)', '#703231') + path(`M${x - 5} ${y + 3}l10 -6`, '#9b4626', 3)
const string = (d) => path(d, '#33243a', 7) + path(d, '#ffc471', 4)
const ring = (x, y, r = 35, c = '#fff1aa') => circle(x, y, r, '#aadfff16', c, 4)
let renderer,
  scene,
  camera,
  gears = [],
  animateActors,
  prevClock = -1
function fallbackClock() {
  let last = performance.now()
  return {
    getDelta() {
      const now = performance.now(),
        dt = (now - last) / 1000
      last = now
      return dt
    },
  }
}
function buildStage() {
  $('symbols').innerHTML =
    propDefs() +
    `<defs>
    <pattern id="pegs" width="32" height="32" x="-4" y="-4" patternUnits="userSpaceOnUse">${circle(4, 5, 3, '#87d7cc', 'none')}${circle(4, 3.8, 3, '#051c2d')}</pattern>
    ${[...Object.keys(parts), 'orange', 'jug', 'lid', 'bun', 'drop', 'blades', 'toast', 'cloud', 'pulley', 'hook'].map((k) => `<g id="toy-${k}">${prop(k)}</g>`).join('')}
  </defs>`
  if (!window.THREE) return
  const canvas = $('works'),
    context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return
  renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setSize(1440, 728, false)
  scene = new THREE.Scene()
  camera = new THREE.OrthographicCamera(0, 1440, 728, 0, 0.1, 600)
  camera.position.z = 300
  scene.add(new THREE.HemisphereLight(PALETTE.cyan, PALETTE.background, 1.35))
  const sun = new THREE.DirectionalLight(PALETTE.yellow, 2.1)
  sun.position.set(-100, 300, 220)
  scene.add(sun)
  const metal = new THREE.MeshStandardMaterial({
    color: new THREE.Color(PALETTE.muted).lerp(new THREE.Color('#092437'), 0.8),
    roughness: 0.7,
  })
  const box = new THREE.BoxGeometry(1, 1, 1)
  const rim = new THREE.TorusGeometry(93, 7, 8, 90)
  const boss = new THREE.CylinderGeometry(21, 24, 16, 24).rotateX(Math.PI / 2)
  for (const [x, y, size] of [
    [68, 550, 2],
    [307, 740, 1.02],
    [440, -59, 1.75],
    [733, 0, 1.04],
    [848, 816, 2.65],
    [1477, 480, 2.12],
  ]) {
    const g = new THREE.Group()
    g.position.set(x, 728 - y, 0)
    g.scale.setScalar(size)
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(box, metal)
      m.rotation.z = (i * Math.PI) / 12
      m.position.set(Math.sin(-m.rotation.z) * 103, Math.cos(m.rotation.z) * 103, 0)
      m.scale.set(10, 18, 10)
      g.add(m)
    }
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(box, metal)
      m.rotation.z = (i * Math.PI) / 3
      m.scale.set(185, 8, 8)
      g.add(m)
    }
    g.add(new THREE.Mesh(rim, metal), new THREE.Mesh(boss, metal))
    scene.add(g)
    gears.push(g)
  }
}
function roomArt() {
  $('room').className = 'room' + b.room
  const quiet = roomy()
  let wall = ''
  if (b.room === 1) {
    wall += many(
      7,
      (i) =>
        `<rect x="${i * 213 - 24}" y="-66" width="206" height="796" rx="76" stroke="#fdd587" fill="#172036" stroke-width="8" opacity="${quiet ? 0.045 : 0.11}"/>`,
    )
    wall += many(23, (i) =>
      path(`M${i * 64} -4v34a32 32 0 0 0 64 0v-34`, i % 2 ? '#ec7655' : '#ffd893', 32, 'opacity=".45"'),
    )
    if (!quiet)
      wall += many(13, (i) => circle(i * 117 + 12, 687, 26, '#ed935624') + shine(i * 117 + 12, 687, 0.55))
  } else if (b.room === 2) {
    for (let i = 0; i < 3; i++)
      wall += path(`M${70 + i * 465} 728V250a190 190 0 0 1 380 0v478`, '#d59bc2', 28, 'opacity=".1"')
    wall += many(60, (i) =>
      path(
        `M720 16v${i % 5 ? 14 : 35}`,
        '#ffecb4',
        i % 5 ? 3 : 9,
        `transform="rotate(${6 * i} 720 451)" opacity=".27"`,
      ),
    )
  }
  wall += `<rect id="grid" width="1440" height="728" fill="url(#pegs)" opacity="${state === 'title' || state === 'dial' ? 0.13 : 0.41}"/>`
  wall += many(quiet ? 7 : 49, (i) =>
    shine(35 + random() * 1370, 30 + random() * 650, 0.12 + random() ** 3 * 0.62),
  )
  wall += many(quiet ? 18 : 110, (i) => circle(random() * 1440, random() * 728, random() * 1.8, '#ffedab83'))
  for (const x of [6, 1434]) wall += rod(`M${x} -25V760`, 22)
  $('wall').innerHTML = wall
  animateActors = createActors($('cast'), b.n)
  $('cast').setAttribute('transform', ['title', 'ending'].includes(state) ? 'translate(-100 -3)' : '')
}
function spring(x, y, start = 0) {
  const count = Math.max(2, Math.round((y - 28) / 25)),
    dy = (y - 28) / count
  const d =
    `M${x} ${start - 10}V${start + 28}` + many(count, () => `c124 ${dy * 0.5} -124 ${dy * 0.5} 0 ${dy}`)
  return path(d, '#552a33', 12) + path(d, '#ffc166', 6)
}
function cradle(p) {
  const { x } = p,
    y = p.y + 42 * p.down
  const top = Math.max(52, y - 100)
  const mount =
    b.n === 5 && p.fixed
      ? rod('M130 251h120', 11) + screw(130, 251) + screw(250, 251) + spring(x, top - 250, 250)
      : spring(x, top)
  return mount + string(`M${x - 88} ${y + 9}L${x} ${top}L${x + 88} ${y + 9}`) + screw(x, top)
}
function piece(p, t) {
  const { kind: k, x, y, down = 0, flash = 0 } = p
  const a = angles(p)[p.a] || 0
  switch (k) {
    case 'drum':
      return `<g transform="translate(${x} ${y}) scale(1 ${1 - 0.22 * flash})">${use(k)}${path('M0 33v-58m-15 14L0 -25l15 14', '#fff7bf', 7, `transform="rotate(${(p.kick || a) * 27})"`)}</g>`
    case 'basket':
      return use(k, x, y + 42 * down)
    case 'seesaw':
      return (
        `<path d="M${x} ${y - 5}l-47 78h94Z" fill="url(#pr-teal)" stroke="#172943" stroke-width="5"/>` +
        use(k, x, y, (p.side || 0) * 14 * down)
      )
    case 'fan':
      return (
        use(k, x, y) +
        use('blades', x, y, t * 233) +
        path(`M${x + 68} ${y}h28l-12 -11m12 11l-12 11`, '#bcffce', 6, `transform="rotate(${a} ${x} ${y})"`)
      )
    case 'wheel':
      return (
        use(k, x, y, p.turn || 0) +
        many(3, (i) => circle(x - 22 + 22 * i, y + 88, 8, i < p.clicks ? '#ffe481' : '#1c3745', '#e8a962'))
      )
    case 'toaster': {
      const top = y + paddle.top + paddle.travel * down
      return (
        (p.toast ? use('toast', ...p.toast) : use('toast', x, y - 38)) +
        rod(`M${x + paddle.left + 10} ${top + 10}H${x - 60}`, 14) +
        path(`M${x + paddle.left + 9} ${top + 5}H${x + paddle.right}`, '#fff3b3', 5) +
        use(k, x, y)
      )
    }
    case 'cord':
      return ''
    default:
      return use(k, x, y, a, scaleOf(b, p))
  }
}
function beam(pts, lit) {
  return lit
    ? line(pts, '#ffe46635', 64) + line(pts, '#ffed8a85', 36) + line(pts, '#fff6b8', 9)
    : line(pts, '#ffec9aac', 4, 'stroke-dasharray="9 13"')
}
function scenery(s, t) {
  let g = ''
  for (const p of s.toys) {
    const { x, y } = p
    if (ballKinds.includes(p.kind)) {
      const a = state === 'edit' || state === 'miss' ? 0 : clamp(s.t * 8)
      g += path(`M${x} 0V${y - 38}`, '#102738', 25) + rod(`M${x - 40} ${y - 40}h80`, 28)
      for (const sign of [-1, 1])
        g += path(`M${x + 36 * sign} ${y - 29}l${28 * sign * a} 46l${sign * (a * 30 - 12)} 13`, '#ffca6a', 10)
    }
    if (p.kind === 'basket') g += cradle(p)
  }
  if (b.n === 1) {
    const r = state === 'won' ? clamp((age - 1.06) / 1.5) : 0
    g += rod('M172 707V580') + use('wheel', 172, 580, 1050 * (1 - (1 - r) ** 2), 0.9)
  }
  if (b.n === 2) {
    const h = 244 * s.blind
    g += `<rect x="436" y="106" width="179" height="248" rx="26" fill="#ffe1a0" stroke="#692f31" stroke-width="13"/>`
    g += many(
      3,
      (i) => circle(526, 155 + i * 76, 25, '#fff5b0', '#ffb253', 5) + shine(526, 155 + i * 76, 1.25),
    )
    g += `<rect x="428" y="91" width="196" height="${272 - h}" rx="14" fill="url(#pr-teal)" stroke="#133348" stroke-width="6"/>`
    g +=
      many(3, (i) => path(`M456 ${100 + ((i + 1) * (247 - h)) / 3}h139`, '#77c1b6', 5)) +
      rod(`M421 ${360 - h}H633`, 18)
    if (s.blind > 0.96)
      g += beam(
        [
          [536, 228],
          [1047, 520],
        ],
        true,
      )
  }
  if (b.n === 3)
    g +=
      string(`M863 ${552 - s.cap * 26}V228H1060V${398 - s.cap * 86}`) +
      use('pulley', 863, 228) +
      use('pulley', 1060, 228)
  if (b.water) {
    const [x, y] = b.spout
    const a = 45 + (b.n === 7 ? 30 : s.tilt * 30)
    g += use('jug', x - 70, y - 38, a)
    if (b.n === 8) g += rod(`M436 ${482 - s.tilt * 28}V374`)
    if (s.drops < 3 && (b.n === 7 || s.tilt > 0.75)) g += use('drop', x, y, 0, 0.68 + 0.23 * Math.sin(t * 7))
    if (state !== 'run' && state !== 'won')
      for (const [x, y] of [
        [320, 288],
        [640, 416],
      ])
        g += ring(x, y, 16, '#95ecff') + circle(x, y, 6, '#a4eaff')
    if (s.hits)
      g += many(3, (i) => circle(918 + i * 26, 636, 9, i < s.hits ? '#93ecff' : '#163849', '#b1eeff'))
  }
  if (b.food) {
    const [x, y] = b.bun || targets.bun
    g += rod(`M${x - 86} ${y + 49}h172`, 16) + use('bun', x, y)
    if (b.n !== 12) g += use('lid', x, y - 22 - 149 * s.lid, -9 * s.lid)
  }
  if (b.n === 6) {
    const { left, right, y, radius } = latchBar
    g +=
      string(`M690 230H460V${478 - 165 * s.open}`) +
      use('pulley', 460, 230) +
      rod(`M${left} ${y}H${right}`, radius * 2 - 7) +
      screw(690, y)
    g +=
      rod(`M460 ${458 - 165 * s.open}v163`, 26) +
      many(4, (i) => path(`M449 ${478 + i * 40 - 165 * s.open}h22`, '#ffdfa0', 6))
  }
  if (b.n === 11) g += rod(`M1140 266L870 ${260 + 78 * s.door}`, 22) + screw(1140, 266)
  if (b.ray) {
    g += circle(704, 124, 44, '#fff6c1', '#ffbc63', 10) + shine(704, 124, 2)
    if (b.cloud) g += rod('M621 319H962', 9)
    const rays = s.ray.length ? s.ray : sunbeam(s).points
    g += beam(rays, (b.n === 12 || s.shutter > 0.9) && state !== 'edit' && state !== 'miss')
    if (b.n !== 12) g += rod(`M${642 - 124 * s.shutter} 178h124`, 25)
    if (b.cloud) g += use('cloud', 704 + s.cloud * 195, 320)
  }
  for (const p of s.layout
    .filter((p) => p.kind === 'cord')
    .concat(b.auto ? [{ from: s.toys.find((p) => p.kind === 'wheel')?.id, to: 'shutter' }] : [])) {
    const source = s.toys.find((v) => v.id === p.from)
    if (!source) continue
    let [x, y] = outlet(source),
      [u, v] = hookPoint(b, p.to)
    y += source.down * (source.kind === 'wheel' ? 0 : source.kind === 'seesaw' ? -source.side * 28 || 0 : 42)
    v -= (s[p.to] || 0) * ({ lid: 149, blind: 123, quilt: 90, mask: 75 }[p.to] || 0)
    if (p.to === 'shutter') u -= 124 * s.shutter
    if (p.to === 'quilt' && b.n === 11) {
      u = 1120 + 130 * s.quilt
      v = 449 - 34 * s.quilt
    }
    if (p.to === 'blind') v = 360 - 244 * s.blind
    const h = 96
    g +=
      string(`M${x} ${y}V${h}H${u}V${v}`) +
      use('pulley', x, h) +
      use('pulley', u, h) +
      use('hook', x, y) +
      use('hook', u, v)
  }
  return g
}
function paint(id, html) {
  const node = $(id)
  if (node.previousMarkup !== html) {
    node.innerHTML = html
    node.previousMarkup = html
  }
}
function breeze(x, y, a, len, t, preview = false) {
  return (
    `<g transform="translate(${x} ${y}) rotate(${a})" opacity="${preview ? 0.42 : 0.76}">` +
    many(3, (i) =>
      path(
        `M0 ${i * 24 - 24}q${len * 0.19} -12 ${len * 0.4} 0t${len * 0.6} 0`,
        '#b4ffe8',
        4,
        `stroke-dasharray="27 45" stroke-dashoffset="${-t * 135 + i * 21}"`,
      ),
    ) +
    '</g>'
  )
}
const isBoard = () => ['edit', 'miss', 'run', 'won'].includes(state)
// The saved feather position identifies its hook. Use the actual swinging
// plume for drawing, hit testing and the selection ring.
function featherPose(basket, swing = 46 * Math.sin((clock / 1.76) * Math.PI * 2)) {
  const x = basket.x - 12,
    y = basket.y + 104 + 42 * (basket.down || 0)
  const dx = Math.sin(rad(swing)),
    dy = Math.cos(rad(swing))
  return { x, y, dx, dy, swing, center: [x + dx * 48, y + dy * 48] }
}
function draw() {
  if (renderer && (prevClock < 0 || (!data.reduce && clock - prevClock > 0.065))) {
    gears.forEach((g, i) => (g.rotation.z = ((i % 2 ? -1 : 1) * clock * 0.032) / g.scale.x))
    renderer.render(scene, camera)
    prevClock = clock
  }
  const t = data.reduce ? 0 : clock,
    idle = (clock / 1.76) % 1
  const editing = editable(),
    s = sim
  const phase = state === 'run' || state === 'won' ? s.breath : idle
  const returning = state === 'won' ? clamp((age - 0.56) * 1.9) : 0
  if (b.n === 11 && state === 'won') {
    s.door = 1 - returning
    for (const lever of s.toys) if (lever.kind === 'seesaw' && lever.load) lever.down = s.door
  }
  animateActors({
    time: clock,
    breath: phase,
    mode: state,
    age: state === 'run' ? s.t : age,
    event: s?.outcome,
    cap: s?.cap,
    mask: s?.mask,
    quilt: s?.quilt,
    door: s?.door,
    reduce: data.reduce,
  })
  if (!isBoard()) {
    if (intro && age > 2.8) {
      intro = false
      enter(data.last)
      return
    }
    if (state === 'ending' && age > 3 && !revealed) {
      revealed = true
      ui()
    }
    return
  }
  if (b.roomy) {
    if (clock >= titleUntil) $('scene-title')?.remove()
    $('grid').classList.toggle('aiming', editing && (!!held || zone === 'board'))
  }
  paint('fixtures', scenery(s, t))
  let toys = '',
    fx = '',
    above = ''
  for (const q of s.balls)
    if (!q.done) {
      const img = use(q.kind, q.x, q.y, (q.spin * 180) / Math.PI)
      if (b.n === 6) above += img
      else toys += img
    }
  for (const p of s.toys) {
    if (ballKinds.includes(p.kind) || p.kind === 'feather') continue
    let img = piece(p, state === 'won' ? s.t : state === 'run' ? s.t : t * 0.23)
    if (p.bump && !data.reduce && s.t - p.bump < 0.32) {
      const u = (s.t - p.bump) / 0.32
      fx += many(5, (i) =>
        shine(p.x + (i - 2) * (14 + 26 * u), 14 + u * u * (48 + 12 * (i % 2)), 0.73 * (1 - u)),
      )
    }
    if (p.kind === 'basket' && ((b.plume && p.fixed) || s.toys.some((v) => v.parent === p.id))) {
      const drift = 46 * Math.sin(phase * Math.PI * 2)
      const swing =
        p.swing === undefined
          ? drift
          : state === 'run' && s.t < 0.15
            ? p.swing + (idleSwing - p.swing) * (1 - s.t / 0.15)
            : p.swing
      const { x, y } = featherPose(p, swing)
      img += string(`M${x} ${y - 46}v46`) + use('feather', x, y, -swing) + screw(x, y)
    }
    if (p.kind === 'fan') {
      const f = s.air.find((f) => Math.hypot(f.x - p.x, f.y - p.y) < 52)
      const len = f ? f.len + 49 : b.n === 6 ? 247 : Math.min(880, 970 - p.x)
      fx += breeze(p.x, p.y, p.angle, len, t, editing)
    }
    if (b.roomy && held?.id === p.id) img = `<g opacity=".23">${img}</g>`
    if (p.kind === 'basket') above += img
    else toys += img
  }
  if ([1, 2, 4, 9, 12].includes(b.n) || s.toys.some((p) => p.kind === 'wheel')) {
    const ex = phase > 0.5,
      frac = (phase * 2) % 1,
      len = [1, 4].includes(b.n) ? 199 : 648
    if (state !== 'won') {
      fx +=
        `<g opacity="${0.38 + Math.sin(frac * Math.PI) * 0.52}">` +
        path(
          `M948 548q-56 17 -104 0t-${len - 104} -4`,
          '#b6eee4',
          5,
          `stroke-dasharray="18 29" stroke-dashoffset="${(ex ? -1 : 1) * frac * 200}"`,
        ) +
        '</g>'
      if (ex)
        fx += many(3, (i) => {
          const u = (frac + i / 3) % 1
          return circle(945 - len * u, 544, 6 + u * 46, 'none', `rgba(174,245,219,${0.45 * (1 - u)})`, 4)
        })
    }
  }
  if (b.n === 7 && s.hits && s.hits < 3 && s.t - s.lastDrop < 0.32) {
    const u = Math.sin(((s.t - s.lastDrop) * Math.PI) / 0.32)
    fx +=
      path(`M1018 575q-12 ${8 * u} ${-53 * u} -6`, '#602839', 17) +
      path(`M1018 575q-12 ${8 * u} ${-53 * u} -6`, '#ff8480', 10)
    fx += use('drop', 974, 556, 0, u * 0.68)
  }
  if (b.n === 3 && s.cap > 0.5) fx += breeze(865, 467, 0, 251, t)
  if (s.ribbon.length > 1) {
    const pts = s.ribbon.map(([x, y], i) => [
      x + Math.sin(i * 0.22 - t * 4) * 6,
      y + Math.sin(i * 0.24 - t * 4) * 8,
    ])
    fx += line(pts, '#e2774e77', 21) + line(pts, '#ffe8a5', 6)
    fx += many(Math.floor(pts.length / 10), (i) => shine(...pts[i * 10], 0.58))
  }
  if (trace.length && editing) {
    if (lastContact) fx += ring(...lastContact, 29, '#ffe38b99')
    fx += many(trace.length, (i) => (i % 2 ? '' : circle(...trace[i], 4, '#ffe38b99')))
    if (state === 'miss' && age > 1.3) {
      state = 'edit'
      ui()
    }
  }
  if (state === 'miss' && !trace.length && age > 1.3) {
    state = 'edit'
    ui()
  }
  if (state === 'won') {
    if (s.latchHit && !data.reduce && age < 0.4) {
      const u = age / 0.4
      fx += many(3, (i) =>
        shine(s.latchHit + (i - 1) * (18 + 34 * u), latchBar.y - 28 - (i === 1 ? 52 : 30) * u, 1 - u),
      )
    }
    if (b.n === 1 && age > 1 && age < 1.6 && !data.reduce) {
      const x = 946 - 1300 * (age - 1)
      fx += many(4, (i) => path(`M${x + i * 19} ${520 + 24 * i}q60 22 150 0`, '#defaff92', 5))
    }
    if (!data.reduce && age < 2.1)
      fx += many(21, (i) => {
        const a = i * 2.39,
          r = (104 + i * 7) * clamp(age)
        return shine(1090 + r * Math.cos(a), 477 + 0.5 * r * Math.sin(a) - 70 * age, Math.sin(age * 1.49))
      })
    if (!revealed && age > 2.42) revealWin()
  }
  paint('toys', toys + above)
  paint('motion', fx)
  paint('cursor', editing ? markers() : '')
}
function markers() {
  let g = ''
  for (const p of layout) {
    if (!movable(p) || p.kind === 'cord') continue
    if (selected === p.id) {
      const center =
        p.kind === 'feather'
          ? featherPose(layout.find((basket) => basket.id === p.parent)).center
          : [p.x, p.y]
      g += ring(...center, 51)
    }
    if (p.rotate || p.move || p.kind === 'mirror') {
      const x = p.x + 49,
        y = p.y - 51
      g +=
        circle(x, y, 21, '#96edba', '#123849', 4) +
        path(
          p.move ? `M${x} ${y - 12}v24m-11 -12h22` : `M${x + 8} ${y + 5}a10 10 0 1 1 0 -12l-6 3h10v-10`,
          '#173846',
          4,
        )
    }
  }
  for (const port of portsFor()) if (!held && zone !== 'hooks') g += use('hook', port.x, port.y)
  if (held?.kind === 'cord' || zone === 'hooks') {
    const ports = portsFor()
    if (held?.from) {
      const [x, y] = outlet(layout.find((p) => p.id === held.from))
      g += line([[x, y], pointer], '#ffe485', 4, 'stroke-dasharray="9 12"')
    }
    ports.forEach(
      ({ x, y }, i) =>
        (g += ring(x, y, i === focusIndex.hooks ? 45 : 33, '#89ffbc') + use('hook', x, y, 0, 1.5)),
    )
  }
  if (hint) {
    for (const [k, x, y, a = 0] of hint === 2 ? secondHints[b.n] : hints[b.n - 1]) {
      if (k === 'cord') {
        const src = layout.find((p) => p.kind === x)
        if (src) g += line([outlet(src), hookPoint(b, y)], '#ffda79', 6, 'stroke-dasharray="9 11"')
      } else if (!layout.some((p) => p.kind === k && p.x === x && p.y === y && p.a === a)) {
        g += `<g opacity=".44">${piece(makePiece(k, x, y, k, { a }), 0)}</g>` + ring(x, y)
      }
    }
  }
  if (held && held.kind !== 'cord') {
    if (held.kind === 'fan') g += breeze(...pointer, angles(held)[held.a], 404, 0, true)
    if (ballKinds.includes(held.kind))
      g += many(b.n === 3 ? 10 : 25, (i) => ring(96 + i * 32, 160, 8, '#85ffc9'))
    const pos = dropAt(...pointer)
    const [x, y] = pos || pointer
    if (b.roomy && held.kind === 'toaster' && !pos) {
      const label = toasterObstacle(snap(x), snap(y)) || 'Try a free peg'
      const tx = clamp(x, 225, 1215),
        ty = y < 200 ? y + 100 : y - 122
      g += `<g transform="translate(${tx} ${ty})">
        <rect x="-195" y="-25" width="390" height="50" rx="22" fill="#271e2f" stroke="#ffac84" stroke-width="3"/>
        <text fill="#ffe1ba" font-size="23" text-anchor="middle" y="8">${label}</text></g>`
    }
    if (b.roomy && held.kind === 'toaster' && pos) {
      const top = toastTop(y)
      g +=
        '<g id="toast-guide">' +
        path(`M${x} ${y - 55}V${top}`, '#ffebae', 7, 'stroke-dasharray="1 19"') +
        `<g opacity=".42">${use('toast', x, top)}</g>` +
        ring(x + paddle.seat, y + paddle.top + 10, 22, '#acffd4') +
        '</g>'
    }
    if (pos && held.kind === 'feather') {
      const pose = featherPose(layout.find((basket) => basket.id === pos[2]))
      if (held.parent !== pos[2]) g += `<g opacity=".76">${use('feather', pose.x, pose.y, -pose.swing)}</g>`
      g += ring(...pose.center, 40, '#bcffc9')
    } else
      g += `<g opacity=".76">${piece({ ...held, x, y }, 0)}</g>` + ring(x, y, 36, pos ? '#bcffc9' : '#ff7769')
    if (!pos) g += path(`M${x - 11} ${y - 11}l22 22m-22 0l22 -22`, '#ffb49a', 6)
  } else if (zone === 'board') g += ring(...pointer, 24) + circle(...pointer, 5, '#fff5b4')
  return g
}
