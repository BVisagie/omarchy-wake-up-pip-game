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
    <radialGradient id="sun-halo">
      <stop stop-color="#fffdd5"/>
      <stop offset=".22" stop-color="#ffe995" stop-opacity=".73"/>
      <stop offset=".55" stop-color="#ffbf52" stop-opacity=".32"/>
      <stop offset="1" stop-color="#ff943b" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sun-shaft" x2="0" y2="1">
      <stop stop-color="#ffb02e" stop-opacity="0"/>
      <stop offset=".23" stop-color="#ffca54" stop-opacity=".34"/>
      <stop offset=".5" stop-color="#fff1a1" stop-opacity=".85"/>
      <stop offset=".77" stop-color="#ffd867" stop-opacity=".37"/>
      <stop offset="1" stop-color="#ffae4e" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="sun-fan">
      <stop stop-color="#fffde1" stop-opacity=".85"/>
      <stop offset=".5" stop-color="#ffea93" stop-opacity=".52"/>
      <stop offset="1" stop-color="#ffbc41" stop-opacity=".12"/>
    </linearGradient>
    <linearGradient id="sun-falloff">
      <stop stop-color="white" stop-opacity="0"/>
      <stop offset=".1" stop-color="white"/>
      <stop offset=".86" stop-color="white"/>
      <stop offset="1" stop-color="white" stop-opacity="0"/>
    </linearGradient>
    <mask id="sun-ends" maskUnits="userSpaceOnUse" x="0" y="-104" width="600" height="208">
      <rect y="-104" width="600" height="208" fill="url(#sun-falloff)"/>
    </mask>
    <g id="sunlight" mask="url(#sun-ends)">
      <path d="M0 -46L600 -101V101L0 46Z" fill="url(#sun-shaft)" opacity=".72"/>
      <g fill="url(#sun-fan)">
        <path d="M0 -21L600 -62V62L0 21Z" opacity=".36"/>
        <path d="M0 -11L600 -42V14L0 11Z" opacity=".6"/>
        <path d="M0 4L600 15V33L0 12Z" opacity=".52"/>
        <path d="M0 -19L600 -63V-53L0 -15Z" opacity=".38"/>
        <path d="M0 15L600 50V62L0 19Z" opacity=".28"/>
      </g>
      <path d="M0 -5L600 -15V15L0 5Z" fill="url(#sun-shaft)" opacity=".66"/>
    </g>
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
  const quiet = isBoard()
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
  $('wall').innerHTML = wall + '<g id="drafts"></g>'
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
  // Keep the five right-hand orange paths clear between the basket's stays.
  if (b.n === 8 && p.fixed)
    return [-1, 1]
      .map((side) => {
        const u = x + side * 126
        return rod(`M${u} 373V${y + 13}h${-side * 40}`, 6) + screw(u, 373)
      })
      .join('')
  const mount =
    b.n === 5 && p.fixed
      ? rod('M130 251h120', 11) + screw(130, 251) + screw(250, 251) + spring(x, top - 250, 250)
      : spring(x, top)
  return mount + string(`M${x - 88} ${y + 9}L${x} ${top}L${x + 88} ${y + 9}`) + screw(x, top)
}
// A forked paper streamer is still readable when motion and sound are off.
function streamer(x, y, a, flutter, size = 1) {
  const bend = 9 * flutter
  return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${size})">
    <path d="M0 -7Q19 -14 33 ${bend - 7}T66 -8L55 1L67 11Q46 17 33 ${bend + 9}T0 8Z"
      stroke="#442636" stroke-width="3.5" fill="url(#pr-red)"/>
    ${path(`M5 -2Q19 -8 33 ${bend - 2}T52 -3`, '#fff0ad', 4)}
    ${circle(0, 0, 6, 'url(#pr-rivet)', '#612c2a')}</g>`
}
function ratchet(p) {
  const { x, y, clicks = 0 } = p
  return `<g transform="translate(${x} ${y + 90})">
    <rect x="-45" y="-13" width="90" height="27" rx="12" fill="#16293d" stroke="#ad6a3d" stroke-width="3"/>
    ${many(
      3,
      (i) => `<g transform="translate(${25 * (i - 1)} 0)">
      <path d="M-9 7V-2L7 -9V7Z" stroke="#ffd785" stroke-width="2.5" fill="${i < clicks ? '#fff099' : '#244759'}"/>
      ${i < clicks ? path('M-3 -17v-6', '#fff2a1', 4) : ''}</g>`,
    )}
    </g>`
}
function piece(p, t) {
  const { kind: k, x, y, down = 0, flash = 0 } = p
  const a = angles(p)[p.a] || 0
  switch (k) {
    case 'drum': {
      const nudge = b.n === 4 && !p.fixed && a < 0 && state === 'miss'
      const recoil = data.reduce ? 0 : flash
      const spring = nudge ? (data.reduce ? 9 : 13 * Math.sin(age * 8) ** 2) : 0
      const arrow = `M0 29V${-32 - spring}m-16 16l16 -16 16 16`
      return `<g transform="translate(${x} ${y})">
        <g transform="translate(0 ${19 * recoil}) scale(1 ${1 - 0.22 * recoil})">${use(k)}</g>
        <g transform="rotate(${(p.kick || a) * 32}) translate(0 ${12 * recoil})">
          ${path(arrow, '#562839', 14)}${path(arrow, '#fff3aa', 7)}
        </g></g>`
    }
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
        use('blades', x, y, data.reduce ? 0 : t * 233) +
        `<g transform="translate(${x} ${y}) rotate(${a})">${streamer(52, -32, 0, Math.sin(t * 16), 0.7)}</g>` +
        path(`M${x + 68} ${y}h28l-12 -11m12 11l-12 11`, '#bcffce', 6, `transform="rotate(${a} ${x} ${y})"`)
      )
    case 'wheel':
      return use(k, x, y, data.reduce ? 30 * (p.clicks || 0) : p.turn || 0) + ratchet(p)
    case 'toaster': {
      const top = y + paddle.top + paddle.travel * down
      return (
        (p.toast ? use('toast', ...p.toast) : use('toast', x, y - 38)) +
        rod(`M${x + paddle.left + 10} ${top + 10}H${x - 60}`, 14) +
        path(`M${x + paddle.left + 8} ${top + 10}h44`, '#ea5d40', 14) +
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
// Keep the light behind Pip and the toys. Only the reflection and warm spill
// sit in front. Every shaft uses the same endpoints as the chalk guide.
const halo = (x, y, r) => circle(x, y, r, 'url(#sun-halo)')
function sunlight(s, t) {
  const throughBlind = b.n === 2
  const pts = throughBlind
    ? [
        [526, 231],
        [1047, 520],
      ]
    : s.ray.length
      ? s.ray
      : sunbeam(s).points
  // The blind rises in thirds. Let the glow spread during the last lift.
  const opening = throughBlind ? clamp((s.blind - 0.72) / 0.26) : 1
  if (!opening) return { back: '', front: '' }
  const lit = throughBlind || ((b.n === 12 || s.shutter > 0.9) && s.t > 0)
  if (!lit) return { back: line(pts, '#ffec9aac', 4, 'stroke-dasharray="9 13"'), front: '' }
  const [x, y] = pts[0]
  let back = '',
    front = ''
  for (let i = 1; i < pts.length; i++) {
    const [u, v] = pts[i - 1],
      [ex, ey] = pts[i]
    const len = Math.hypot(ex - u, ey - v)
    if (len < 0.01) continue
    const a = (Math.atan2(ey - v, ex - u) * 180) / Math.PI
    const spread = throughBlind ? 1 : 0.62
    back += `<use href="#sunlight" transform="translate(${u} ${v}) rotate(${a}) scale(${len / 600} ${spread})"/>`
    if (i > 1) front += halo(u, v, 54) + shine(u, v, 1.24 + 0.15 * Math.sin(t * 4))
    // Fixed phases keep dust still in reduced motion and leave gameplay RNG untouched.
    const count = Math.floor(len / 30)
    back +=
      `<g transform="translate(${u} ${v}) rotate(${a})">` +
      many(count, (j) => {
        const phase = j * 2.4 + i,
          drift = t * 0.83 + phase
        const px = (len * (j + 0.5)) / count + Math.sin(drift) * 6
        const py = (Math.sin(phase * 1.7) * (21 + (32 * j) / count) + Math.cos(drift) * 9) * spread
        const glow = 0.62 + 0.36 * Math.sin(phase + t * 1.85)
        return j % 5 === 1
          ? shine(px, py, 0.27 + 0.32 * glow)
          : circle(px, py, 1 + glow * 1.5, `rgba(255,251,198,${glow})`)
      }) +
      '</g>'
  }
  back += halo(x, y, throughBlind ? 115 : 73)
  if (throughBlind)
    back += many(8, (i) =>
      path('M0 -33v-10', '#fffde0', 4, `transform="translate(${x} ${y}) rotate(${i * 45})"`),
    )
  back += circle(x, y, throughBlind ? 19 : 13, '#fffef0') + shine(x, y, throughBlind ? 1.9 : 1.55)
  if (s.outcome === 'light') {
    const [ex, ey] = pts.at(-1)
    front += `<g opacity=".43">${halo(ex - 19, ey - 12, 112)}</g>`
  }
  if (opening < 1) back = `<g opacity="${opening}">${back}</g>`
  return { back, front }
}
function orangeTrack(p, open) {
  const stops = b.orangeStops
  const moving = held?.id === p.id
  const x = moving ? clamp(pointer[0], stops[0], stops.at(-1)) : p.x
  const spread = moving ? 0 : 25 * open
  return `<g transform="translate(0 ${p.y})">
    ${rod(`M${stops[0] - 18} 0H${stops.at(-1) + 18}`, 25)}
    <rect x="273" y="-13" width="318" height="26" rx="8" fill="url(#pr-teal)" stroke="#17334a" stroke-width="4"/>
    ${path('M288 -6H576', '#96dfcb', 3)}
    ${stops.map((u) => circle(u, 0, 10, '#142e43', moving ? '#aeffdb' : '#fff1ac', 3)).join('')}
    <g transform="translate(${x} 0)">
      ${rod('M-34 -32H34', 14)}
      ${[-1, 1].map((d) => rod(`M${d * 34} -29l${d * spread} 48l${-d * 13} 9`, 7) + screw(d * 34, -30)).join('')}
    </g></g>`
}
function jugArt(s, x, y, angle) {
  // The porcelain lip is (60,-51) in the drawing. At full tilt it
  // lands 65 right and 45 down from the fixed axle, exactly at the spout.
  const u = x - 65,
    v = y - 45
  if (b.n === 7) return use('jug', u, v, angle)
  const a = rad(angle - 45)
  const pin = [u - 39 * Math.cos(a) - 17 * Math.sin(a), v - 39 * Math.sin(a) + 17 * Math.cos(a)]
  return (
    rod(`M${pin.join(' ')}L${322 + 114 * Math.cos(a / 2)} ${482 - s.tilt * 28}`, 10) +
    use('jug', u, v, angle) +
    rod(`M${pin.join(' ')}L${u} ${v}`, 6) +
    screw(...pin) +
    screw(u, v)
  )
}
function birdDoor(s) {
  const { x, y } = s.arm
  return `<g>
    ${path('M700 320H1036', '#1a233e', 32)}
    ${path('M700 320H1036', '#477390', 24)}
    ${many(11, (i) => circle(704 + 32 * i, 320, 7, '#13283f', '#99c4c6', 3))}
    ${rod(`M1140 266L${x} ${y}`, 21)}
    ${rod(`M1140 266L${x} ${y - 19}`, 7)}
    ${screw(1140, 266)}
    ${circle(x, y, 16, 'url(#pr-red)', '#512738', 4)}
    ${screw(x, y)}
    </g>`
}
function skyRunner(s, t) {
  const x = 704 + 195 * s.cloud
  const vertical = !s.cloud && s.t && s.air.find((f) => airHit(f, 704, 320) && Math.abs(f.c) < 0.001)
  const tilt = vertical ? vertical.d * (6 + 4 * Math.sin(t * 17)) : -5 * s.cloud
  return `<g transform="translate(${x} 320) rotate(${tilt}) scale(${s.cloud < 0 ? -1 : 1} 1)">
    ${use('cloud')}
    ${vertical ? streamer(66, 12, 90 * vertical.d, Math.sin(t * 14), 0.84) : ''}
    ${Math.abs(s.cloud) > 0.02 ? path('M-85 -12h-30m21 19h-44m59 19h-33', '#d2fffc', 4) : ''}
    </g>`
}
// Draw cords behind the toys, then seat the hooks over the moving fabric
// and wheel hubs. Empty hooks stay visible before a cord is selected.
function connections(s, pose) {
  let back = '',
    front = ''
  const links = s.layout.filter((p) => p.kind === 'cord')
  const fitting = (x, y, attached) =>
    attached
      ? circle(x, y, 11, 'url(#pr-rivet)', '#612c2a') + path(`M${x - 5} ${y}l10 -4`, '#874322', 3)
      : circle(x, y, 21, '#11334a', '#fce89c', 3) + use('hook', x, y, 0, 1.15)
  for (const id of hooks(b)) {
    let [u, v] = hookPoint(b, id)
    if (id === 'quilt' && b.n === 11) {
      u += 130 * s.quilt
      v -= 34 * s.quilt
    } else if (id === 'quilt') {
      u += 60 * s.quilt
      v -= 60 * s.quilt
    } else if (id === 'lid') v -= 149 * s.lid
    else if (id === 'mask') v -= 73 * s.mask
    else if (id === 'shutter') u -= 124 * s.shutter
    else if (id === 'blind') v = 360 - 244 * s.blind
    if (pose && id === 'mask') {
      u += pose.faceX
      v += pose.faceY
    }
    if (pose && id === 'quilt') v += 9 * pose.sit
    const link = links.find((p) => p.to === id)
    const source = link && s.toys.find((p) => p.id === link.from)
    if (!source && state === 'won') continue
    front += fitting(u, v, !!source)
    if (!source) continue
    let [x, y] = outlet(source)
    if (source.kind === 'basket') y += source.down * 42
    if (source.kind === 'seesaw') y -= (source.side || 0) * 28 * source.down
    const slack = source.side === 1 ? source.down : 0
    const cord = `M${x} ${y}V96Q${(x + u) / 2} ${96 + slack * 154} ${u} 96V${v}`
    back +=
      string(cord) +
      path(cord, '#fff0a1', 3, 'stroke-dasharray="3 9"') +
      use('pulley', x, 96) +
      use('pulley', u, 96)
    if (id === 'quilt' || id === 'mask') front = string(`M${u} ${Math.min(v, 379)}V${v}`) + front
    front += fitting(x, y, true)
  }
  if (state !== 'won' && (b.tray.includes('cord') || tinker))
    for (const source of s.toys) {
      if (!sources.includes(source.kind) || links.some((p) => p.from === source.id)) continue
      if (source.kind === 'seesaw' && source.load && source.side < 0 && b.n === 8) continue
      const [x, y] = outlet(source)
      const dy = source.kind === 'basket' ? source.down * 42 : -(source.side || 0) * 28 * source.down
      front += fitting(x, y + dy, false)
    }
  return { back, front }
}
function scenery(s, t, light) {
  let g = ''
  for (const p of s.toys) {
    const { x, y } = p
    if (ballKinds.includes(p.kind)) {
      const a = state === 'edit' || state === 'miss' ? 0 : clamp(s.t * 8)
      if (p.kind === 'orange' && b.orangeStops) {
        g += orangeTrack(p, a)
        continue
      }
      g += path(`M${x} 0V${y - 38}`, '#102738', 25) + rod(`M${x - 40} ${y - 40}h80`, 28)
      for (const sign of [-1, 1])
        g += path(`M${x + 36 * sign} ${y - 29}l${28 * sign * a} 46l${sign * (a * 30 - 12)} 13`, '#ffca6a', 10)
    }
    if (p.kind === 'basket') g += cradle(p)
  }
  if (b.n === 1) {
    // The pinwheel waits in shadow so the rail reads first. The sneeze
    // reaches it, one blade twitches, and then it spins.
    const sneezed = state === 'won' ? age : 0
    const r = data.reduce ? 0 : clamp((sneezed - 1.06) / 1.5)
    const flinch = data.reduce ? 0 : 13 * Math.sin(Math.PI * clamp((sneezed - 0.96) / 0.12))
    g +=
      `<g opacity="${0.45 + 0.55 * clamp((sneezed - 0.98) / 0.2)}">` +
      rod('M172 707V580') +
      use('wheel', 172, 580, 1050 * (1 - (1 - r) ** 2) - flinch, 0.9) +
      '</g>'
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
    const breath = data.reduce ? 1 : Math.sin(((state === 'run' ? s.breath * 1.76 : t) * 2 * Math.PI) / 1.76)
    g += streamer(322, 501, 145 - 36 * breath, Math.sin(t * 12), 1.1)
    g += many(3, (i) =>
      circle(598 - 23 * i, 343 - h, 6, i < Math.round(3 * s.blind) ? '#fff1af' : '#173849', '#f7be6e', 2),
    )
    g += light.back
  }
  if (b.n === 3)
    g += string(`M863 ${552 - s.cap * 26}V228H1060`) + use('pulley', 863, 228)
  if (b.water) {
    const [x, y] = b.spout
    const a = 45 + (b.n === 7 ? 30 : s.tilt * 30)
    g += jugArt(s, x, y, a)
    if (s.drops < 3 && (b.n === 7 || s.tilt > 0.75)) {
      const bead = state === 'won' ? (data.reduce ? 0 : 0.68 * (1 - clamp(age / 0.18))) : 0.68 + 0.23 * Math.sin(t * 7)
      if (bead) g += use('drop', x, y, 0, bead)
    }
    g += many(b.n === 7 ? 3 : 1, (i) => {
      const u = x - 154 - i * 30,
        v = y - 47
      return (
        circle(u, v, 14, '#17364c', i < s.hits ? '#fff1ab' : '#739da9', 2) +
        `<g opacity="${i < s.hits ? 1 : 0.52}">${use('drop', u, v, 0, 0.73)}</g>`
      )
    })
  }
  if (b.food) {
    const [x, y] = b.bun || targets.bun
    g += rod(`M${x - 86} ${y + 49}h172`, 16) + use('bun', x, y)
    if (b.n !== 12) g += use('lid', x, y - 22 - 149 * s.lid, -9 * s.lid)
    if (b.n !== 12) {
      const top = y - 56 - 149 * s.lid
      const wind = s.t && s.air.find((f) => airHit(f, x, top) || airHit(f, x, top - 24))
      const angle = wind ? (Math.atan2(wind.d, wind.c) * 180) / Math.PI : 63
      g += streamer(x + 6, top, angle, wind ? Math.sin(t * 15) : 0, 0.86)
    }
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
  if (b.n === 11) g += birdDoor(s)
  if (b.ray) {
    g += circle(704, 124, 44, '#fff6c1', '#ffbc63', 10) + shine(704, 124, 2)
    if (b.cloud) g += rod('M409 320H999', 9) + screw(409, 320) + screw(999, 320)
    g += light.back
    if (b.n !== 12) g += rod(`M${642 - 124 * s.shutter} 178h124`, 25)
    if (b.n !== 12) {
      g += halo(704, 145, 33)
      g += many(3, (i) =>
        circle(
          661 + 24 * i - 124 * s.shutter,
          178,
          7,
          i < Math.round(3 * s.shutter) ? '#fff2a1' : '#693741',
          '#ffd590',
          2,
        ),
      )
    }
    if (b.cloud) g += skyRunner(s, t)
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
  const span = 37
  return (
    `<g transform="translate(${x} ${y}) rotate(${a})" opacity="${preview ? 0.42 : 0.76}">` +
    many(3, (i) =>
      path(
        `M0 ${(i - 1) * span}q${len * 0.19} -12 ${len * 0.4} 0t${len * 0.6} 0`,
        '#b4ffe8',
        4,
        `stroke-dasharray="27 45" stroke-dashoffset="${-t * 135 + i * 21}"`,
      ),
    ) +
    '</g>'
  )
}
function windArt(s, t, preview) {
  return s.air
    .map((f) =>
      f.len > 0 ? breeze(f.x, f.y, (Math.atan2(f.d, f.c) * 180) / Math.PI, f.len, t, preview) : '',
    )
    .join('')
}
function waterBead(q, s) {
  const bead = use('drop', q.x, q.y)
  if (q.rail || !q.blown || s.t - q.blown > 0.16) return bead
  const angle = (Math.atan2(q.vy, q.vx) * 180) / Math.PI
  const tail = data.reduce
    ? path('M-29 -9L-19 0L-29 9', '#245070', 10) + path('M-29 -9L-19 0L-29 9', '#c4fbff', 5)
    : many(3, (i) => circle(-22 - i * 11, 0, 5 - i, '#99f5ff', '#265577', 1.8))
  return `<g transform="translate(${q.x} ${q.y}) rotate(${angle})">${tail}</g>` + bead
}
// The editor resets the simulation on a miss. Keep a reference only while
// it owns the displayed trace. The door returns before the timeout, so
// remember its loaded pose as well. Never advance or edit the old machine.
let lastRun, doorPose, beadTrail
function stagePose(s) {
  if (!s) return s
  if (state === 'won') s = celebrationPose(s, age, data.reduce)
  if (state === 'run') {
    if (lastRun !== s) {
      doorPose = null
      beadTrail = []
    }
    lastRun = s
    // All drops follow the same route. Keep one path instead of joining
    // interleaved samples from the orange and all three drops.
    const drop = s.balls.find((q) => q.id === 'drop0' && !q.done)
    if (drop) {
      const prev = beadTrail.at(-1)
      if (!prev || Math.hypot(drop.x - prev[0], drop.y - prev[1]) >= 10) beadTrail.push([drop.x, drop.y])
      if (beadTrail.length > 50) beadTrail.shift()
    }
    if (s.door === 1 && !doorPose) doorPose = { ...s, toys: s.toys.map((p) => ({ ...p })) }
  }
  if (state === 'miss' && lastRun?.trace === trace && !held && !selected && !hint) return doorPose || lastRun
  if (held && ['mirror', 'wheel', 'fan', 'seesaw', 'basket'].includes(held.kind)) {
    const pos = dropAt(...pointer)
    if (pos) {
      const preview = { ...held, x: pos[0], y: pos[1] }
      const pieces = layout.filter((p) => p.id !== held.id)
      return machine(b, [...pieces, preview])
    }
  }
  return s
}
function missFocus(s) {
  if (b.n === 1 && s.spots.length) return s.spots.at(-1)
  if (lastContact) return lastContact
  if (b.n === 11) return [870, 320]
  if (b.water && lastRun?.trace === trace && beadTrail?.length) return beadTrail.at(-1)
  if (s.spots.length) return s.spots.at(-1)
  if (s.ribbon.length) return s.ribbon.at(-1)
  const wheel = s.toys.find((p) => p.kind === 'wheel' && !p.clicks)
  if (wheel) return [wheel.x, wheel.y]
  return s.ray.at(-1)
}
function missMarks() {
  const water = b.water && beadTrail?.length && lastRun?.trace === trace
  const points = water ? beadTrail : trace
  let g = ''
  if (lastContact) g += ring(...lastContact, 26, '#ffe38bbb')
  if (points.length > 1) {
    const tail = points.slice(water ? -30 : -40)
    g += line(tail, water ? '#a1f2ffbb' : '#ffe38bbb', water ? 7 : 6, 'stroke-dasharray="1 17"')
    const [x, y] = tail.at(-1)
    if (water) g += use('drop', x, y, 0, 0.81)
    else if (y > 650) g += path(`M${x - 26} 711l-11 -10m27 6l-4 -14m29 15l7 -13`, '#ffda82', 5)
  }
  const toast = lastRun?.trace === trace && lastRun.toaster
  if (toast?.pluck) {
    const top = toastTop(toast.y)
    g +=
      path(`M${toast.x} ${toast.y - 56}V${top}`, '#ffebae', 6, 'stroke-dasharray="1 20"') +
      `<g opacity=".54">${use('toast', toast.x, top)}</g>`
  }
  return g
}
function cinnamon(pts, blocked) {
  const [x, y] = pts.at(-1)
  const [u, v] = pts[Math.max(0, pts.length - 4)]
  const a = (Math.atan2(y - v, x - u) * 180) / Math.PI
  const curl = blocked
    ? 'M0 0q18 5 18 27c0 49 -52 31 -38 10q8 -11 17 2'
    : 'M0 0c42 2 32 -39 11 -28q-12 9 2 14'
  return (
    `<g transform="translate(${x} ${y}) rotate(${blocked ? 0 : a})">
    ${path(curl, '#d36743', 12)}${path(curl, '#ffe6a4', 5)}</g>` +
    (pts.length > 12 ? use('bun', ...pts[Math.floor(pts.length * 0.55)], 0, 0.37) : '')
  )
}
const isBoard = () => ['edit', 'miss', 'run', 'won'].includes(state)
// Pip's drawing comes back for the finale. This time it shows the player's
// own machine from the last morning they solved, in his crayon.
function keepsake() {
  const saved = (board) => Object.values(data.wins[board.n] || {})[0]
  const n = boards.findLast(saved)?.n
  if (!n) return ''
  const design = saved(boards[n - 1])
  const at = (x, y) => [Math.round((x - 720) * 0.158), Math.round((y - 350) * 0.158)]
  const marks = {
    rail: 'M-30 3h60',
    drum: 'M-13 0h26v9h-26Z',
    fan: 'M9 0a9 9 0 1 0 -18 0a9 9 0 1 0 18 0M-5 -5l10 10m0 -10l-10 10M13 0h7m-3 -3l3 3 -3 3',
    wheel: 'M0 0l9 -9M0 0l9 9M0 0l-9 9M0 0l-9 -9M0 9v9',
    basket: 'M-16 1q16 17 32 0Z',
    seesaw: 'M-22 -1h44M0 0l-7 11h14Z',
    mirror: 'M-9 0h18',
    toaster: 'M-10 -2h20v12h-20ZM-5 -2v-7h10v7',
    feather: 'M0 0q-8 9 0 15q8 -7 0 -15',
  }
  let ink = '',
    dots = ''
  for (const p of design) {
    const [x, y] = at(p.x, p.y)
    if (p.kind === 'cord') {
      const from = design.find((v) => v.id === p.from),
        to = hookPoint(boards[n - 1], p.to)
      if (from && to) ink += `<path d="M${at(...outlet(from))}L${at(...to)}" stroke-dasharray="1 6"/>`
    } else if (ballKinds.includes(p.kind))
      dots += `<circle cx="${x}" cy="${y}" r="${p.kind === 'light' ? 4 : 5}" fill="${p.kind === 'orange' ? '#f59238' : '#e2533f'}"/>`
    else if (marks[p.kind]) {
      const a = p.kind === 'drum' ? 0 : angles(p)[p.a] || 0
      const size = p.kind === 'rail' ? 1 : 1.25
      ink += `<path d="${marks[p.kind]}" transform="translate(${x} ${y}) rotate(${a}) scale(${size})"/>`
    }
  }
  const [x, y] = at(1090, 535)
  const shown = data.reduce ? 1 : clamp((age - 1.1) / 0.5)
  return `<g id="keepsake" transform="translate(626 ${531 + 9 * (1 - shown)}) rotate(-5)" opacity="${shown}">
    <path d="M-124 -74q112 8 248 -4l4 150q-124 -6 -256 6Z" fill="#fff1bc" stroke="#2a2135" stroke-width="5" stroke-linejoin="round"/>
    <path d="M-104 -84l42 5l-3 17l-42 -5ZM70 -80l41 -6l3 17l-41 6Z" fill="#ffd27c" stroke="#2a2135" stroke-width="3" opacity=".9"/>
    <g fill="none" stroke="#824138" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      ${ink}
      <g transform="translate(${x} ${y})">
        <circle r="11"/><circle cx="-9" cy="-11" r="5"/><circle cx="9" cy="-11" r="5"/>
        <path d="M-4 -2v2m8 -2v2M-4 4q4 4 8 0"/>
      </g>
      <g stroke="#eb7739"><circle cx="-96" cy="-49" r="8" fill="#ffcb4b"/><path d="M-96 -63v-3m0 31v3m-14 -17h-3m31 0h3"/></g>
    </g>
    <g stroke="#824138" stroke-width="2.5">${dots}</g>
  </g>`
}
// The saved feather position identifies its hook. Use the actual swinging
// plume for drawing, hit testing and the selection ring.
function featherPose(
  basket,
  swing = data.reduce ? 0 : 46 * Math.sin((clock / 1.76) * Math.PI * 2),
) {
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
  const t = data.reduce || state === 'miss' ? 0 : clock,
    idle = (clock / 1.76) % 1
  const editing = editable(),
    machinePose = stagePose(sim)
  const s = isBoard() && b.n === 11
    ? hingePose(machinePose, editing ? hingeRig(machinePose.layout) : hinge, state === 'won' ? age : null, data.reduce)
    : machinePose
  const phase = state === 'run' || state === 'won' ? s.breath : idle
  const nearNose = s?.ribbon.some(([x, y]) => Math.hypot(x - 974, y - 548) < 120)
  const pose = animateActors({
    time: clock,
    breath: phase,
    mode: state,
    intro,
    age: state === 'run' ? s.t : age,
    event: s?.outcome,
    cap: s?.cap,
    mask: s?.mask,
    quilt: s?.quilt,
    door: s?.door,
    arm: s?.arm,
    contact: state === 'miss' && missFocus(s),
    sniffing: nearNose && (b.n !== 12 || s.quilt > 0.8),
    blown: b.n === 11 && s?.t && s.air.some((f) => airHit(f, 967, 481)),
    reduce: data.reduce,
  })
  if (!isBoard()) {
    // Turning motion off part-way through ends the introduction too.
    if (intro && (age > 2.8 || data.reduce)) {
      intro = false
      enter(data.last)
      return
    }
    if (state === 'ending') paint('fixtures', keepsake())
    if (state === 'ending' && age > 3 && !revealed) {
      revealed = true
      ui()
    }
    return
  }
  if (clock >= titleUntil) $('scene-title')?.remove()
  $('grid').classList.toggle('aiming', editing && (!!held || zone === 'board'))
  const links = hooks(b).length ? connections(s, pose) : { back: '', front: '' }
  const light = b.sun ? sunlight(s, t) : { front: '' }
  let rear = '',
    toys = '',
    fx = light.front,
    above = '',
    drafts = windArt(s, t, editing && !s.t)
  for (const q of s.balls)
    if (!q.done) {
      let img = use(q.kind, q.x, q.y, data.reduce ? 0 : (q.spin * 180) / Math.PI)
      if (held?.id === q.id) img = `<g opacity=".23">${img}</g>`
      if (q.fade !== undefined)
        rear += `<g opacity="${1 - q.fade}">${use(q.kind, q.x, q.y, (q.spin * 180) / Math.PI, 1 - q.fade * 0.65)}</g>`
      else if (q.kind === 'drop') above += waterBead(q, s)
      else if (b.n === 6 || (q.kind === 'orange' && !q.held)) above += img
      else toys += img
    }
  paint('fixtures', rear + scenery(s, t, light) + links.back)
  const toyTime = state === 'won' ? s.t + (data.reduce ? 0 : age) : state === 'run' ? s.t : t * 0.23
  for (const p of (held ? sim : s).toys) {
    if (ballKinds.includes(p.kind) || p.kind === 'feather') continue
    let img = piece(p, toyTime)
    if (p.bump && !data.reduce && s.t - p.bump < 0.32) {
      const u = (s.t - p.bump) / 0.32
      fx += many(5, (i) =>
        shine(p.x + (i - 2) * (14 + 26 * u), 14 + u * u * (48 + 12 * (i % 2)), 0.73 * (1 - u)),
      )
    }
    if (p.kind === 'basket' && ((b.plume && p.fixed) || s.toys.some((v) => v.parent === p.id))) {
      const drift = data.reduce ? 0 : 46 * Math.sin(phase * Math.PI * 2)
      const swing =
        p.swing === undefined
          ? drift
          : state === 'run' && s.t < 0.15 && !data.reduce
            ? p.swing + (idleSwing - p.swing) * (1 - s.t / 0.15)
            : p.swing
      const { x, y } = featherPose(p, swing)
      img += string(`M${x} ${y - 46}v46`) + use('feather', x, y, -swing) + screw(x, y)
    }
    if (held?.id === p.id) img = `<g opacity=".23">${img}</g>`
    if (p.kind === 'basket') above += img
    else toys += img
  }
  if ([1, 2, 4, 9, 10, 12].includes(b.n) || s.toys.some((p) => p.kind === 'wheel')) {
    const still = data.reduce || state === 'miss'
    const ex = still || phase > 0.5,
      frac = still ? 0.48 : (phase * 2) % 1,
      len = [1, 4].includes(b.n) ? 199 : 648
    if (state !== 'won') {
      let breath =
        `<g opacity="${0.38 + Math.sin(frac * Math.PI) * 0.52}">` +
        path(
          `M948 548q-56 17 -104 0t-${len - 104} -4`,
          '#b6eee4',
          5,
          `stroke-dasharray="18 29" stroke-dashoffset="${(ex ? -1 : 1) * frac * 200}"`,
        ) +
        '</g>'
      if (ex)
        breath += many(3, (i) => {
          const u = (frac + i / 3) % 1
          return circle(945 - len * u, 544, 6 + u * 46, 'none', `rgba(174,245,219,${0.45 * (1 - u)})`, 4)
        })
      drafts += breath
    }
  }
  paint('drafts', drafts)
  if (b.n === 7 && s.hits && s.hits < 3 && s.t - s.lastDrop < 0.32) {
    const u = data.reduce ? 0.92 : Math.sin(((s.t - s.lastDrop) * Math.PI) / 0.32)
    fx +=
      path(`M1018 575q-12 ${8 * u} ${-53 * u} -6`, '#602839', 17) +
      path(`M1018 575q-12 ${8 * u} ${-53 * u} -6`, '#ff8480', 10)
    fx += use('drop', 974, 556, 0, u * 0.68)
  }
  if (b.n === 3 && s.cap > 0.5) fx += breeze(865, 467, 0, 251, t)
  if (b.n === 3) {
    // The cord runs from its pulley to a pin on the hem of the ear flap,
    // and folds the flap upward.
    const [x, y] = pose.pin
    fx += string(`M1060 228L${x} ${y}`) + use('pulley', 1060, 228) + screw(x, y)
    if (s.cap > 0 && s.cap < 0.4) fx += path(`M${x - 24} ${y - 14}l-13 -9m19 -3l-4 -16`, '#fff1aa', 5)
  }
  if (b.n === 6) {
    if (s.latchHit) fx += shine(s.latchHit, latchBar.y, 1.65)
    else if (s.t) fx += path('M446 512q-18 -9 -12 -24m12 78q-17 11 -12 24', '#b4ffe8', 5)
  }
  if (b.n === 12 && s.t && s.mask < 0.88 && sunbeam(s).hit)
    fx += circle(1044, 522, 35, '#ffe86e66') + shine(1044, 522, 1.55)
  if (s.ribbon.length > 1) {
    const stop =
      b.n === 12 && s.quilt <= 0.8
        ? s.ribbon.findIndex(([x, y]) => Math.hypot(x - 974, y - 548) < 44)
        : -1
    const ribbon = stop < 0 ? s.ribbon : s.ribbon.slice(0, stop + 1)
    // Smell drifts in lazy waves that settle toward Pip. It starts broad
    // and warm at the bun, so it never reads as a taut cord.
    const pts = ribbon.map(([x, y], i) => {
      const sway = 1.9 - 0.9 * clamp(i / 60)
      return [x + Math.sin(i * 0.22 - t * 4) * 6 * sway, y + Math.sin(i * 0.24 - t * 4) * 8 * sway]
    })
    const [x, y] = pts[0]
    fx +=
      line(pts.slice(0, 26), '#f09a5238', 38) +
      line(pts, '#e2774e77', 21) +
      line(pts, '#ffe8a5', 6) +
      `<g transform="translate(${x} ${y})">${path('M-19 3c-3 -30 41 -27 37 0c-3 20 -30 15 -24 0q4 -9 12 -3', '#ffe8a5', 5)}</g>`
    fx += many(Math.floor(pts.length / 10), (i) => shine(...pts[i * 10], 0.58))
    if (pts.length > 4) fx += cinnamon(pts, stop >= 0)
  }
  if (trace.length && editing) {
    fx += missMarks()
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
    // A few marks where the wake-up landed, then a small cheer once Pip
    // is up. His eyes, paws and the thing that woke him stay in the clear.
    if (age < 0.5) {
      const [x, y] = { light: [1044, 522], breeze: [1164, 458] }[s.outcome] || [974, 548]
      const u = data.reduce ? 1 : clamp(age / 0.2)
      const ticks = [-2.5, -1.57, -0.64]
        .map((a) => {
          const c = Math.cos(a),
            d = Math.sin(a)
          return `M${x + (32 + 9 * u) * c} ${y + (32 + 9 * u) * d}l${(9 + 9 * u) * c} ${(9 + 9 * u) * d}`
        })
        .join('')
      fx += `<g opacity="${clamp((0.5 - age) / 0.18)}">${path(ticks, '#fff1aa', 6)}</g>`
    }
    const cheer = (age - pose.up) / 0.85
    if (!data.reduce && cheer > 0 && cheer < 1)
      fx += many(5, (i) => {
        const a = rad(-168 + 23 * i),
          r = 158 + 42 * cheer
        return shine(
          1104 + pose.faceX + r * Math.cos(a),
          512 + pose.faceY + 0.9 * r * Math.sin(a),
          (0.8 + 0.14 * (i % 2)) * Math.sin(Math.PI * cheer),
        )
      })
    if (!revealed && age > 2.42) revealWin()
  }
  paint('toys', toys + above + links.front)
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
    if (held?.id === p.id) continue
    if (p.rotate || p.move || p.kind === 'mirror') {
      const x = p.x + 49,
        y = p.y - 51
      g +=
        circle(x, y, 21, '#96edba', '#123849', 4) +
        path(
          p.kind === 'orange' && b.orangeStops
            ? `M${x - 13} ${y}h26m-7 -7l7 7 -7 7m-12 0l-7 -7 7 -7`
            : p.move
              ? `M${x} ${y - 12}v24m-11 -12h22`
              : `M${x + 8} ${y + 5}a10 10 0 1 1 0 -12l-6 3h10v-10`,
          '#173846',
          4,
        )
    }
  }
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
  if (hint && hint < 3) {
    const target = noticeFor(b)[hint + 1]
    const focus = typeof target === 'string' ? layout.findLast((p) => p.kind === target) : null
    const [x, y] = focus ? [focus.x, focus.y] : target
    const r = 46 + (data.reduce ? 0 : 5 * Math.sin(clock * 5))
    g += '<g id="look-here">' + ring(x, y, r, '#ffec91') + shine(x + 34, y - 35, 0.86) + '</g>'
  } else if (hint) {
    const example = plansFor(b)[exampleIndex].slice(3)
    g += '<g id="example-pieces">'
    for (const [k, x, y, a = 0] of example) {
      if (k === 'cord') {
        const planned = example.find(([kind]) => kind === x)
        const src = planned ? makePiece(x, planned[1], planned[2]) : layout.find((p) => p.kind === x)
        if (src) {
          const start = outlet(src),
            end = hookPoint(b, y)
          g += line([start, end], '#ffda79', 6, 'stroke-dasharray="9 11"')
          g += ring(...start, 24) + ring(...end, 24)
        }
      } else if (!layout.some((p) => p.kind === k && p.x === x && p.y === y && p.a === a)) {
        g += `<g opacity=".44">${piece(makePiece(k, x, y, k, { a }), 0)}</g>` + ring(x, y)
      }
    }
    g += '</g>'
  }
  if (held && held.kind !== 'cord') {
    if (ballKinds.includes(held.kind) && !(held.kind === 'orange' && b.orangeStops))
      g += many(b.n === 3 ? 10 : 25, (i) => ring(96 + i * 32, 160, 8, '#85ffc9'))
    const pos = dropAt(...pointer)
    const [x, y] = pos || pointer
    if (held.kind === 'toaster' && !pos) {
      const label = toasterObstacle(snap(x), snap(y)) || 'Try a free peg'
      const tx = clamp(x, 225, 1215),
        ty = y < 200 ? y + 100 : y - 122
      g += `<g transform="translate(${tx} ${ty})">
        <rect x="-195" y="-25" width="390" height="50" rx="22" fill="#271e2f" stroke="#ffac84" stroke-width="3"/>
        <text fill="#ffe1ba" font-size="23" text-anchor="middle" y="8">${label}</text></g>`
    }
    if (held.kind === 'toaster' && pos) {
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
