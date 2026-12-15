// Clock theatre puppets. All poses are sampled from the host's clock.
function createActors(group, level) {
  const n = Number(level?.n ?? level?.id ?? level) || 1
  const kitchen = n >= 5 && n <= 8
  const tower = n >= 9
  const ink = '#532b32'
  const wool = tower
    ? ['#b2a1ed', '#7358a1', '#443463']
    : kitchen
      ? ['#87e2cc', '#3fa49f', '#23526d']
      : ['#86bad5', '#5178b5', '#2a4278']
  const grad = (id, stops, horizontal = false) =>
    `<linearGradient id="act-${id}" ${horizontal ? '' : 'x2="0" y2="1"'}>${stops
      .map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`)
      .join('')}</linearGradient>`
  const star = (x, y, s) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -14Q2 -2 12 0Q2 2 0 14Q-2 2 -12 0Q-2 -2 0 -14" fill="#fff1ba" stroke="none"/>`
  const bolt = (x) => `<g transform="translate(${x} 687)">
    <circle r="11" fill="url(#act-brass)" stroke="#652f29" stroke-width="3"/><path d="M-5 3L6 -4" stroke="#8c4026" stroke-width="3"/>
  </g>`
  const windowFrame = `
    <path d="M1100 270V158a130 130 0 0 1 260 0v112Z" fill="#783d31" stroke="#122c3a" stroke-width="8"/>
    <path d="M1107 190V159a123 123 0 0 1 246 0v31" fill="none" stroke="#d57a40" stroke-width="5"/>
    <path d="M1117 264V157a113 113 0 0 1 226 0v107Z" fill="url(#act-sky)" stroke="#f09b52" stroke-width="9"/>
    <path d="M1120 152A110 110 0 0 1 1254 49" stroke="#ffda87" stroke-width="5" fill="none"/>
    <circle cx="1239" cy="174" r="87" fill="#fff9ba" opacity=".26"/>
    <circle cx="1239" cy="174" r="77" fill="#fff6ae"/>
    <path d="M1133 134q7 -10 18 -10q17 -27 36 0q16 -1 18 10ZM1262 96q4 -7 12 -7q12 -23 28 0q9 0 11 7Z" fill="#fff4c4" opacity=".8"/>
    <path d="M1122 181Q1168 140 1229 205Q1270 158 1338 146V261H1122" fill="#ed956e"/>
    <path d="M1122 210Q1172 180 1236 224Q1279 188 1338 197V268H1122" fill="#755678"/>
    <path d="M1256 222l22 -24v-10h8v8l11 -10 27 26v28h-68" fill="#755678"/>
    <path d="M1322 218v-20m-6 10l12 -7m-12 0l12 7" fill="none" stroke="#ffe6aa" stroke-width="3"/>
    <path d="M1095 257h268q19 0 19 14t-19 14h-268q-19 0-19-14t19-14Z" fill="url(#act-wood)" stroke="#4f2c30" stroke-width="6"/>
    <path d="M1095 262h256" stroke="#ffdf92" stroke-width="4"/>
    <ellipse data-act="perch" cx="1227" cy="258" rx="53" ry="5" fill="#622337" opacity=".35"/>`
  const bed = `
    <path d="M910 677H1398V728H896Z" fill="#53303a"/>
    <rect x="875" y="662" width="541" height="48" rx="22" fill="url(#act-wood)" stroke="#4e2c32" stroke-width="7"/>
    <path d="M936 689q53 -7 94 0t126 0t119 0t68 -2M963 698q31 -4 75 0m188 -3q45 -3 78 1" stroke="#a34129" stroke-width="3" opacity=".6" fill="none"/>
    ${bolt(905)}${bolt(1386)}
    <path d="M919 584Q868 581 891 627Q871 668 939 666H1365Q1424 657 1392 616Q1416 562 1347 577Z" fill="url(#act-cloth)" stroke="#142a42" stroke-width="7"/>
    <path d="M893 629q9 -5 19 -5m468 -12l12 4M904 593q23 -4 45 -2" stroke="#ccedee" stroke-width="5" opacity=".55" fill="none"/>
    <path d="M903 634Q1097 659 1379 629" stroke="#cdf5ed" opacity=".75" stroke-width="4" stroke-dasharray="8 12" fill="none"/>
    <ellipse data-act="shadow" cx="1176" cy="609" rx="204" ry="27" fill="#182042" opacity=".46"/>`
  const bird = `
    <g data-act="bird" stroke="#382f39" stroke-width="5" fill="none">
      <path data-act="legA"/><path data-act="legB"/>
      <g data-act="birdBody">
        <g data-act="tailFeathers">
          <path d="M27 -4l59 -34 -13 29 15 3 -50 24" fill="#167779"/>
          <path d="M58 -15l16 -10 -4 9" stroke="#55cda2" stroke-width="4"/>
        </g>
        <path data-act="farWing" d="M-27 4Q-64 8 -76 46Q-30 47 -22 20Z" fill="#20777a"/>
        <path d="M-44 12C-62 -62 -6 -76 24 -34L57 11Q46 47 -1 49Q-40 48 -44 12Z" fill="url(#act-jade)"/>
        <path d="M-43 5Q-19 -5 -6 21L11 46Q-30 52 -43 5" fill="#ffefc0" stroke="none"/>
        <path d="M-30 13l4 4 4 -5m2 12l4 3 3 -4" stroke="#f1bb72" stroke-width="3"/>
        <path d="M-41 -25Q-37 -45 -19 -48" stroke="#ccffb9" stroke-width="4"/>
        <path data-act="crest" d="M-7 -50Q22 -87 21 -62L11 -48 32 -58Q43 -58 32 -45L15 -38" fill="#2c9188"/>
        <path data-act="beakBottom" d="M-46 -10L-70 -6 -45 6Z" fill="#de6734"/>
        <path data-act="beakTop" d="M-46 -20L-73 -6 -45 -5Z" fill="#ffba45"/>
        <ellipse cx="-17" cy="-6" rx="10" ry="5" fill="#ffac77" stroke="none"/>
        <g data-act="birdEye" transform="translate(-28 -22)">
          <ellipse rx="11" ry="12" fill="#fffae4" stroke-width="3"/>
          <g data-act="birdPupil" stroke="none">
            <circle r="8" fill="#242739"/><circle cx="-2" cy="-3" r="3" fill="white"/>
          </g>
        </g>
        <path data-act="birdLid" d="M-37 -21Q-29 -13 -20 -21"/>
        <path data-act="birdBrow" d="M-19 -39Q-31 -45 -37 -39"/>
        <g data-act="wing">
          <path d="M-5 -3Q17 -19 48 7Q28 44 2 26Z" fill="#228184"/>
          <path d="M4 10Q12 21 29 19" stroke="#85ebbc"/><path d="M9 2l12 6" stroke="#4ac9aa" stroke-width="4"/>
        </g>
        ${n === 9 ? `<g data-act="shades"><path d="M-49 -27Q-36 -30 -11 -25Q-13 -6 -30 -7Q-44 -8 -49 -27Z" fill="#262b4e"/><path d="M-13 -23L6 -24"/><path d="M-37 -15l8 -8m0 9l8 -8" stroke="#77d7e6" stroke-width="3"/></g>` : ''}
        ${n === 8 ? `<g data-act="napkin"><path d="M0 0Q13 14 43 12L37 51Q7 41 -5 41Z" fill="#fff3cd"/><path d="M2 32l34 9" stroke="#d86558" stroke-width="4"/></g>` : ''}
        ${
          n === 10
            ? `<g data-act="umbrella">
          <path d="M44 16v-108" stroke="#713748"/><path data-act="parasol" fill="url(#act-hat)"/>
          <circle cx="44" cy="-94" r="5" fill="#ffdb72" stroke-width="3"/>
        </g>`
            : ''
        }
      </g>
    </g>`

  const eye = (side) => `<g data-act="${side}">
    <g data-act="${side}Open">
      <ellipse rx="15" ry="19" fill="#fff5c9" stroke-width="4"/>
      <g data-act="${side}Pupil" stroke="none">
        <ellipse rx="11.5" ry="15" fill="#352336"/>
        <ellipse cy="8" rx="7" ry="4" fill="#884337"/>
        <circle cx="-4" cy="-6" r="4.3" fill="#fffdf3"/>
        <circle cx="4" cy="3" r="2" fill="#ffc985"/>
      </g>
    </g>
    <path data-act="${side}Lid" fill="none" stroke-width="7.5"/>
    <path data-act="${side}Brow" d="M-13 -26Q-1 -35 10 -30" fill="none" stroke-width="5"/>
  </g>`
  const arm = (side) => `
    <g stroke-width="39" fill="none">
      <path data-act="${side}ArmOutline"/>
      <path data-act="${side}Arm" stroke-width="28" stroke="#dc733c"/>
    </g>
    `
  const paw = (side) => `<g data-act="${side}Paw">
      <path d="M-28 1Q-7 -26 22 -10Q43 14 -5 19Q-42 20 -28 1Z" fill="url(#act-paw)"/>
      <path d="M-13 15l4 -11M3 16l5 -12" stroke-width="4" fill="none"/>
      <path d="M-15 -4q9 -7 18 -6" stroke="#ffe4a4" stroke-width="4" fill="none"/>
  </g>`
  const cap = `
    <g data-act="cap">
      <path d="M1013 461Q1051 368 1150 400C1188 413 1205 368 1244 360C1247 427 1184 492 1152 493Z" fill="url(#act-hat)"/>
      <path d="M1043 423Q1112 404 1178 446" stroke="#ffbb70" stroke-width="11" fill="none"/>
      <path d="M1191 409q25 -16 29 -24" stroke="#ffb170" stroke-width="6" fill="none"/>
      <g data-act="pom">
        <circle cx="1245" cy="356" r="23" fill="url(#act-cream)"/>
        <path d="M1231 353q2 -9 12 -11" stroke="#fffbed" fill="none" stroke-width="5"/>
      </g>
      <path d="M1001 457Q1077 410 1177 466L1160 499Q1079 449 1008 491Q988 488 1001 457Z" fill="url(#act-cream)"/>
      <path d="M1010 466Q1081 427 1165 474" stroke="#fff8d5" stroke-dasharray="3 10" stroke-width="5" fill="none"/>
    </g>`
  const ear = `<g data-act="ear">
    <circle cx="1164" cy="492" r="57" fill="url(#act-ear)"/>
    <circle cx="1164" cy="492" r="36" fill="url(#act-inner)" stroke="#ae4e40" stroke-width="5"/>
    <path d="M1142 495Q1156 468 1178 483" stroke="#ffbf94" fill="none"/>
    <path d="M1126 462q18 -22 44 -18" stroke="#ffdd87" fill="none" stroke-width="5"/>
  </g>`
  const head = `
    <g data-act="head">
      <g data-act="otherEar">
        <circle cx="1047" cy="476" r="50" fill="#d57340"/>
        <circle cx="1047" cy="476" r="31" fill="#ee7e62" stroke="#9e413d" stroke-width="4"/>
      </g>
      <path data-act="face" fill="url(#act-fur)"/>
      <path data-act="muzzle" stroke="none" fill="url(#act-cream)"/>
      ${cap}${ear}
      ${
        n === 3
          ? `<g data-act="flap">
        <path data-act="flapCloth"/>
        <path data-act="flapTrim" fill="url(#act-cream)"/>
        <path data-act="flapStitch" stroke-dasharray="4 10" stroke="#fff9db" stroke-width="6" fill="none"/>
        <path d="M1098 449Q1152 439 1205 447" stroke="#ffdaa1" stroke-dasharray="4 8" stroke-width="4" fill="none"/>
      </g>`
          : ''
      }
      <ellipse data-act="blush" rx="23" ry="11" stroke="none" fill="#f46c5b"/>
      <g data-act="freckles" fill="#b9483a" stroke="none">
        <circle cx="-6" cy="-2" r="2.3"/><circle cx="3" cy="2" r="2"/><circle cx="9" cy="-4" r="2"/>
      </g>
      ${eye('far')}${eye('near')}
      <g data-act="mouth">
        <path data-act="smile" fill="#682736" stroke-width="5"/>
        <path data-act="tongue" fill="#ff8d80" stroke="none"/>
      </g>
      <g data-act="whiskers" fill="none" stroke-width="4" stroke="#ffe4aa">
        <path d="M994 568L941 582M996 578L959 603"/>
      </g>
      <g data-act="farWhiskers" fill="none" stroke-width="4" stroke="#ffe4aa">
        <path d="M1080 570l50 6m-49 4l46 17"/>
      </g>
      ${
        n === 12
          ? `<g data-act="mask">
        <path d="M1092 512l53 -11" fill="none" stroke="#323265" stroke-width="16"/>
        <path d="M997 499Q1020 482 1051 493Q1117 482 1101 530Q1091 564 1054 539Q1046 532 1038 541Q996 561 997 499Z" fill="url(#act-cloth)" stroke="#29274b"/>
        <path d="M1014 521q9 12 20 1m27 0q11 13 23 -1" stroke="#ffedb9" stroke-width="5" fill="none"/>
        ${star(1044, 507, 0.62)}
      </g>`
          : ''
      }
      <g data-act="nose">
        <path d="M-17 -3Q-18 -18 6 -14Q32 -2 5 13Q-9 16 -17 -3Z" fill="url(#act-nose)" stroke-width="5"/>
        <ellipse cx="-5" cy="-7" rx="6" ry="3" transform="rotate(-12)" fill="#ffbc96" stroke="none"/>
        <g data-act="bead" stroke="#22455d" stroke-width="3">
          <path d="M0 -39Q19 -14 0 -12Q-19 -14 0 -39Z" fill="#6eddef"/>
          <path d="M-5 -21l2 -5" stroke="white"/>
        </g>
      </g>
    </g>`
  const foot = `<g data-act="foot">
    <path d="M1103 532Q1042 561 1008 536C963 506 943 587 992 608Q1027 621 1107 585Z" fill="url(#act-paw)"/>
    <ellipse cx="1002" cy="581" rx="21" ry="14" fill="#f48066" stroke="none"/>
    ${[0, 1, 2].map((i) => `<g data-act="toe${i}"><ellipse rx="${14 - i}" ry="${16 - i}" fill="#ffcd91" stroke-width="5"/><ellipse cy="2" rx="7" ry="7" stroke="none" fill="#ef8067"/></g>`).join('')}
  </g>`

  const plaid = `<g data-act="blanket" stroke="#1b2f48">
    <path d="M1160 472Q1192 409 1272 448Q1366 480 1368 587Q1338 642 1161 614Q1116 572 1160 472Z" fill="url(#act-cloth)"/>
    <path d="M1227 443Q1170 524 1218 620M1295 468Q1258 550 1296 620M1150 499Q1242 480 1342 521M1140 572Q1240 549 1361 575" fill="none" stroke="#172c53" stroke-width="6" opacity=".34"/>
    <path d="M1223 443Q1166 524 1214 620M1291 468Q1254 550 1292 620M1150 495Q1242 476 1342 517M1140 568Q1240 545 1361 571" fill="none" stroke="#bce3ee" stroke-width="3" opacity=".34"/>
    <path d="M1191 444Q1125 516 1174 611" stroke="#d3edf2" stroke-width="5" stroke-dasharray="6 10" fill="none"/>
    ${star(1250, 525, 0.96)}${star(1322, 591, 0.68)}${star(1260, 590, 0.52)}
  </g>`
  const cover = `<g data-act="cover" stroke="#1b2944">
    <path data-act="fold" fill="url(#act-cloth)"/>
    <path data-act="hem" stroke="#b2ecf0" stroke-width="12" fill="none"/>
    <path data-act="seam" stroke="#f8ffff" stroke-width="3" stroke-dasharray="6 10" fill="none"/>
    <g data-act="patch">${star(0, 0, 1.05)}${star(23, 18, 0.5)}</g>
  </g>`
  const paper = `<g data-act="paper" stroke-width="5">
    <path d="M-68 -53q60 5 132 -3l3 106q-66 -4 -135 4Z" fill="#fff1bc"/>
    <g stroke="#824138" stroke-width="4" fill="none">
      <circle cx="-24" cy="-19" r="13"/><circle cx="21" cy="-18" r="13"/>
      <path d="M-28 1q-3 -38 28 -28q28 -8 26 28q-30 27 -54 0ZM-16 8l-24 17m53 -17l22 17M-9 13l-6 23m24 -23l6 23"/>
      <path d="M-12 -11v3m22 -3v3M-6 0q5 9 10 0"/>
      <circle cx="46" cy="-29" r="9" stroke="#eb7739" fill="#ffcb4b"/>
      <path d="M46 -46v3m0 29v4m-18 -19h4m28 0h1" stroke="#eb7739"/>
    </g>
  </g>`
  const plume = `<g data-act="down" stroke="#163044" stroke-width="5">
    <path d="M0 -15C-48 -52 -20 -99 0 -115Q25 -94 27 -70L14 -65L27 -63Q28 -34 0 -15Z" fill="url(#act-jade)"/>
    <path d="M0 10Q-6 -47 1 -105M-2 -45l-13 -13M-2 -62l15 -16" stroke="#fff4b8" fill="none"/>
  </g>`
  const tail = 'M1262 485C1381 475 1403 607 1316 617C1246 627 1240 549 1289 543Q1337 538 1327 582'
  group.innerHTML = `<defs>
    ${grad('sky', tower ? ['#6c83c5', '#fda994', '#ffe395'] : ['#ff907a', '#ffca73', '#fff6ae'])}
    ${grad('wood', ['#ffd787', '#da7838', '#953824'])}
    ${grad('brass', ['#b05325', '#ffbf44', '#fff7a4', '#ffbf3e', '#d76226'], true)}
    ${grad('cloth', wool)}
    ${grad('jade', ['#9af2ae', '#54c99b', '#1f8786'])}
    ${grad('hat', ['#ff9866', '#f55340', '#b32639'])}
    ${grad('cream', ['#fff5c3', '#ffdb93'])}
    ${grad('fur', ['#ffc86a', '#f89745', '#c75328'])}
    ${grad('ear', ['#ffbf63', '#ee8a45'])}
    ${grad('inner', ['#d7554c', '#f78873', '#ffac76'])}
    ${grad('paw', ['#ffdb9a', '#f1985b'])}
    ${grad('nose', ['#8e3b46', '#4d2638', '#352132'])}
  </defs>
  <g stroke-linecap="round" stroke-linejoin="round" pointer-events="none">
    ${windowFrame}${bed}
    <g stroke="${ink}" stroke-width="7">
      <g data-act="body">
        <path d="M1096 575C1116 416 1248 408 1318 488Q1375 573 1294 609Q1190 641 1096 575Z" fill="url(#act-fur)"/>
        <path d="M1184 457q41 -25 93 5" stroke="#ffd774" stroke-width="9" fill="none"/>
      </g>
      ${plaid}
      <g data-act="tail" fill="none">
        <path d="${tail}" stroke-width="21"/>
        <path d="${tail}" stroke-width="11" stroke="#ffad7e"/>
        <path d="M1274 482q48 0 74 31" stroke="#ffd7a3" stroke-width="4"/>
      </g>
      ${arm('left')}
      ${head}
      ${n === 4 ? foot : ''}
      ${[11, 12].includes(n) ? cover : ''}
      ${arm('right')}${paper}${plume}${paw('left')}${paw('right')}
    </g>
    ${bird}
    ${n === 4 ? cover : ''}
  </g>`

  // Only write changes, and keep the paths and groups mounted between frames.
  const nodes = Object.fromEntries(
    Array.from(group.querySelectorAll('[data-act]'), (el) => [el.getAttribute('data-act'), el]),
  )
  const set = (key, attr, value) => {
    const node = nodes[key]
    if (node.getAttribute(attr) !== value) node.setAttribute(attr, value)
  }
  const move = (key, transform) => set(key, 'transform', transform)
  const opacity = (key, alpha) => set(key, 'opacity', String(round(clamp(alpha))))
  const path = (key, d) => set(key, 'd', d)
  const clamp = (x) => Math.max(0, Math.min(1, x))
  const round = (x) => Math.round(x * 1000) / 1000
  const tr = (x, y = 0) => `translate(${round(x)} ${round(y)})`
  const rot = (a, x = 0, y = 0) => `rotate(${round(a)} ${x} ${y})`
  const scale = (x, y = x) => `scale(${round(x)} ${round(y)})`
  const pivot = (x, y, sx, sy = sx) => tr(x, y) + scale(sx, sy) + tr(-x, -y)
  function smooth(x) {
    const t = clamp(x)
    return t * t * (3 - 2 * t)
  }
  const bell = (x) => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x))
  function update({
    time = 0,
    breath = 0,
    mode = 'edit',
    intro = false,
    event = '',
    age = 0,
    cap = 0,
    quilt = 0,
    mask = 0,
    door = 0,
    arm,
    reduce = false,
    contact,
    sniffing = false,
    blown = false,
  }) {
    const title = mode === 'title',
      end = mode === 'ending',
      won = mode === 'won'
    const play = !title && !end
    const opening = title && intro && !reduce
    const toe = play && n === 4
    const miss = mode === 'miss',
      run = mode === 'run'
    const now = reduce ? 0 : time
    const motion = reduce ? 0 : 1
    const ease = (start, duration) => smooth((age - start) / duration)
    const pulse = (start, duration) => bell((age - start) / duration)
    const beat = (start, stop, fade = 0.17) => ease(start, fade) - ease(stop, fade)
    const oops = miss ? beat(0, 1.28, 0.29) : 0
    const sniff = won && event === 'scent'
    const sun = won && event === 'light'
    const chill = won && event === 'cold'
    const tickle = won && event === 'tickle'
    const sneeze = tickle && !toe
    const wind = won && event === 'breeze'
    const clock = now * 2 * Math.PI
    const inhale = reduce ? 0 : 0.5 - 0.5 * Math.cos(breath * 2 * Math.PI)
    const sigh = reduce ? 0 : bell(2 * breath - 1)
    const surprise = chill ? beat(0.03, 0.85, 0.085) : 0
    // Let the nose find the scent a few frames before the head follows it.
    const sniffs = (delay) => pulse(0.02 + delay, 0.21) + pulse(0.33 + delay, 0.26)
    const wrinkle = sniff ? motion * sniffs(0) : sniffing ? 0.55 : 0
    const followNose = sniff ? motion * sniffs(0.075) : wrinkle
    const ah = sneeze ? 0.6 * pulse(0.135, 0.245) + pulse(0.471, 0.495) : 0
    const achoo = sneeze ? pulse(1.006, 0.32) : 0
    const kick = toe && tickle ? pulse(0.65, 0.46) : 0
    const twitch = wind ? pulse(0.19, 0.21) - 0.44 * pulse(0.4, 0.1) + 0.85 * pulse(0.5, 0.2) : 0
    const drawing = opening ? 1 - ease(0.91, 0.55) : 1
    const start = toe ? 0.82 : sneeze ? 1.24 : chill ? 0.13 : sniff ? 0.37 : sun ? 0.62 : 0.53
    const duration = chill ? 0.27 : sniff ? 0.85 : 0.49
    const sit = end ? 1 : title ? drawing : won ? ease(start, duration) : 0
    const bounce = won ? pulse(start + duration * 0.52, 0.49) * motion : 0
    const stretch = end ? pulse(0.04, 0.77) : 0
    const glance = end ? beat(0.48, 1.98, 0.33) : 0
    const pickUp = end ? ease(1.63, 0.67) : 0
    const shade = sun && n === 2 ? ease(0.95, 0.35) : 0
    // Two endings. Follow the smell with the mask still on, then push it
    // up by hand. In sunlight, squint and stretch out of the quilt.
    const uncover = n === 12 && sniff ? ease(0.71, 0.49) : 0
    // The paw hooks the mask, carries it up, lets go at the forehead and
    // comes back to rest on the quilt. With motion off it stays resting.
    const hook =
      n === 12 && sniff ? motion * (0.58 * ease(0.46, 0.25) + 0.42 * uncover) * (1 - ease(1.2, 0.4)) : 0
    const sunStretch = n === 12 && sun ? ease(0.78, 0.47) : 0
    const blink = reduce ? 0 : bell(((time + 1.41) % 4.18) / 0.16)
    const peek = sun ? 0.55 * beat(0.13, 0.5, 0.15) + ease(0.73, 0.38) - 0.85 * pulse(1.22, 0.16) : 0
    const awake = end
      ? 1
      : title
        ? drawing
        : sun
          ? peek
          : chill
            ? ease(0.04, 0.09)
            : sniff
              ? ease(0.96, 0.43)
              : won
                ? ease(start + 0.12, 0.21)
                : 0
    const smile = title || end ? sit : won ? ease(start + 0.18, 0.39) : 0
    const first = play && !won ? pulse(0, 0.68) * motion : 0
    const snore = opening ? pulse(1.492, 0.401) + pulse(1.986, 0.611) : 0
    const rest = 1 - sit
    const lift =
      motion * (28 * ah - 15 * achoo + 10 * followNose + 14 * bounce + 10 * stretch + 3 * inhale * rest)
    const tucked = toe ? rest : 0
    const rise = sit * (reduce && !title ? 54 : 74)
    const faceX = (end ? -31 : toe ? 106 : 60) * sit + 179 * tucked
    const faceY = -rise - lift + 6 * tucked - motion * 9 * surprise
    const tilt =
      sit * (n === 9 ? 10 : 4) +
      motion * (8 * ah - 11 * achoo + 4 * followNose + 2 * snore - 10 * glance + 3 * bounce)
    const rock = motion * rest * (first * (n % 2 ? 1 : -1) + Math.sin(clock * 0.31) * 0.42)
    move(
      'head',
      tr(faceX, faceY) +
        rot(tilt, 1090, 537) +
        pivot(1080, 597, 1 - 0.19 * tucked, 1 - 0.19 * tucked) +
        rot(rock, 974, 548),
    )
    move('shadow', tr(0, 3 * inhale) + pivot(1176, 609, 1 - 0.14 * sit, 1 - 0.28 * bounce))
    move(
      'body',
      tr(-24 * sit - 49 * tucked - (end ? 80 : 0), 0) +
        pivot(1221, 618, 1 - 0.05 * sit, 1 + 0.21 * sit + 0.048 * inhale * rest + 0.03 * ah),
    )
    move(
      'tail',
      tr(end ? -57 : 0, 0) +
        rot(motion * (2.5 * Math.sin(clock * 0.27) + 7 * ah - 6 * achoo - 10 * bounce), 1300, 578),
    )
    opacity('tail', end ? 0 : 1 - tucked)
    // Keep the study's exposed back on morning one. The other mornings
    // change how much blanket is kicked off and how the sleeper nestles in.
    const tuck = [0, 0, 20, 7, 0, 32, 8, 15, 28, 17, 28, 3, 33][n] || 0
    move(
      'blanket',
      tr(42 - tuck - 20 * sit - (end ? 90 : 0), 3 + 8 * sit) +
        pivot(1155, 618, 0.84 + 0.004 * tuck, 1 + 0.03 * inhale * rest),
    )
    opacity('blanket', n === 1 || toe || end ? 0 : 1)
    // A light ball only tugs the hem of the ear flap. The heavy one folds
    // it up over its stitched hinge, lining out, and uncovers the ear.
    let pin
    const tug = n === 3 && cap > 0 && cap < 0.3 ? 0.08 * motion * pulse(0, 0.29) : 0
    const flap = play && n === 3 ? clamp(cap + tug) : 0
    const woolLift = motion * (ah * 9 + achoo * 19 + pulse(start + 0.2, 0.43) * sit * 10)
    const lag = motion * (sneeze ? 13 * pulse(1.13, 0.37) - 6 * pulse(1.5, 0.29) : 9 * bounce)
    move(
      'cap',
      tr(0, -woolLift - 5 * flap) +
        rot(11 * sit - 3 * flap + motion * (ah * 4 + achoo * 6 + first), 1065, 447),
    )
    move('pom', tr(0.4 * lag, -0.5 * lag) + pivot(1245, 356, 1 + 0.01 * lag, 1 - 0.01 * lag))
    if (n === 3) {
      const k = 1 - 1.42 * flap
      const y = (part) => round(443 + part * k)
      const hem = `Q1165 ${y(120)} 1110 ${y(107)}`
      path(
        'flapCloth',
        `M1088 441Q1152 430 1214 439Q${round(1238 + 14 * k)} ${y(52)} 1213 ${y(104)}${hem}Q${round(1090 - 8 * k)} ${y(50)} 1088 441Z`,
      )
      path(
        'flapTrim',
        `M1097 ${y(56)}Q1150 ${y(78)} 1225 ${y(62)}Q1236 ${y(84)} 1213 ${y(104)}${hem}Q1091 ${y(82)} 1097 ${y(56)}Z`,
      )
      path('flapStitch', `M1114 ${y(77)}Q1166 ${y(95)} 1218 ${y(82)}`)
      set('flapCloth', 'fill', k < 0 ? '#ad3541' : 'url(#act-hat)')
      move('flap', tr(0, -5 * flap) + rot(11 * sit, 1065, 447))
      opacity('flap', play ? 1 : 0)
      // The cord's pin rides on the hem, wherever the head carries it.
      const turned = ([x, y], angle, cx, cy) => {
        const a = (angle * Math.PI) / 180
        return [
          cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
          cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a),
        ]
      }
      const hung = turned([1112, 443 + 105 * k], 11 * sit, 1065, 447)
      const rocked = turned([hung[0], hung[1] - 5 * flap], rock, 974, 548)
      const worn = turned(rocked, tilt, 1090, 537)
      pin = [worn[0] + faceX, worn[1] + faceY]
    }
    const hideEar = n === 12 && play ? 1 : n === 3 && play ? 1 - smooth((flap - 0.4) / 0.45) : tucked
    const foldEar = 0.48 * ah + 0.58 * achoo + 0.6 * hideEar
    move(
      'ear',
      tr(16 * foldEar + 8 * sit, -7 * sit) +
        rot(22 * foldEar + 22 * twitch, 1126, 539) +
        pivot(1130, 530, 1 - 0.42 * foldEar, 1 - 0.66 * foldEar + 0.16 * twitch),
    )
    opacity('ear', n === 3 && play ? 1 : 1 - hideEar)
    move('otherEar', tr(-22 * sit, -16 * sit) + pivot(1047, 476, 1 - 0.23 * foldEar, 1 - 0.23 * foldEar))
    opacity('otherEar', 1 - hideEar)
    if (n === 12) {
      opacity('mask', play ? 1 : 0)
      const raised = Math.max(mask, uncover)
      move('mask', tr(0, -73 * clamp(raised)) + rot(-8 * raised, 1055, 508))
    }
    // The sleeping profile turns into a three-quarter view. The curve of the
    // snout stays attached to the eye ridge throughout the turn.
    const turn = sit
    path(
      'face',
      `M${1002 - 20 * turn} 522Q${1020 - 17 * turn} 448 1103 454C1232 462 1210 600 1122 612Q1014 632 ${968 + 16 * turn} 556Z`,
    )
    path(
      'muzzle',
      `M${982 + 5 * turn} 555Q${1015 + 7 * turn} ${536 - 16 * turn} ${1054 + 16 * turn} ${557 - 4 * turn}Q1096 580 1145 568Q1132 610 1066 609Q1016 604 ${982 + 5 * turn} 555Z`,
    )
    const nosePulse =
      1 + 0.115 * wrinkle + 0.17 * surprise + motion * (0.03 * inhale + 0.1 * Math.sin(age * 38) * ah)
    move('nose', tr(974 + 60 * turn - 5 * wrinkle, 548 - 6 * wrinkle + 3 * snore) + scale(nosePulse))
    // The third drop stays on the nose as one cold bead, then slips off.
    const slip = chill ? motion * ease(1.25, 0.34) : 0
    move('bead', tr(-7 * slip, 20 * slip) + scale(1 - 0.35 * slip + 0.1 * motion * surprise))
    opacity('bead', chill ? ease(0.01, 0.19) - ease(1.38, 0.2) : 0)
    const reach = miss && n === 1 ? pulse(0, 0.71) - 0.6 * pulse(0.75, 0.73) : 0
    move(
      'whiskers',
      tr(17 * turn, 0) +
        rot(motion * (29 * reach + 6 * inhale - 9 * sigh + 20 * surprise - 28 * achoo), 994, 568),
    )
    move('farWhiskers', rot(-13 * surprise, 1080, 570))
    opacity('farWhiskers', turn)
    move('blush', tr(1059 + 35 * turn, 558 - 4 * smile) + scale(1 + 0.12 * ah, 1 + 0.3 * smile))
    move('freckles', tr(1059 + 35 * turn, 558 - 4 * smile))
    const squeeze = clamp(ah * 1.7 + achoo * 3 + kick + snore)
    // While drawing, Pip glances up from the page now and then.
    const lookUp = opening ? beat(0.44, 1.2) : title ? motion * bell(((time % 6.2) - 4.3) / 1.4) : 0
    const gazeX = end ? 3 * glance : title ? 3 * lookUp : sniff ? -3 : -1.5
    const gazeY = end ? 3 * glance : title ? 3 - 6 * lookUp : sun ? -4 : sniff ? 2 : -1
    function look(side, x, y, open, cross) {
      open = clamp(open * (1 - blink))
      move(side, tr(x, y) + scale(side === 'near' ? 1 : 0.85, 1 + 0.17 * surprise))
      move(side + 'Open', scale(1, Math.max(0.03, open)))
      opacity(side + 'Open', open * 5)
      move(side + 'Pupil', tr(gazeX + cross * surprise, gazeY + 6 * surprise))
      const lid = side + 'Lid'
      path(
        lid,
        squeeze > 0.05
          ? `M-16 ${3 - 15 * squeeze}L${15 * squeeze} 3L-16 ${6 + 5 * squeeze}`
          : 'M-17 3Q-2 20 17 0',
      )
      opacity(lid, 1 - open * 5)
      opacity(side + 'Brow', 0.22 + 0.78 * awake)
      move(side + 'Brow', tr(0, -6 * surprise + 4 * squeeze) + rot(-10 * glance + 14 * squeeze, 0, -29))
    }
    look('near', 1044 + 39 * turn, 522 - 3 * smile, awake, -4)
    look('far', 1008, 521, awake * (1 - shade), 4)
    opacity('far', smooth((turn - 0.44) / 0.54))
    const laugh = smile * (0.55 + 0.45 * motion * pulse(start + 0.5, 0.43))
    const gasp = clamp(ah + achoo + surprise + snore + 0.35 * sigh * rest)
    move(
      'mouth',
      tr(1031 + 14 * turn - 5 * wrinkle, 573 + 2 * rest) + scale(1 - 0.42 * gasp + 0.23 * smile, 1),
    )
    path('smile', `M-14 -3Q0 ${9 - 31 * gasp - 7 * laugh} 14 -3Q1 ${10 + 21 * smile + 21 * gasp} -14 -3Z`)
    path('tongue', 'M-8 7Q0 3 8 7Q0 14 -8 7')
    opacity('tongue', clamp(2 * laugh - 1.6 * gasp))
    if (n === 4) {
      opacity('foot', tucked)
      move('foot', rot(motion * (29 * kick + 7 * oops), 1080, 575) + tr(12 * sit, 0))
      for (let i = 0; i < 3; i++) {
        const curl = tickle ? pulse(0.1 + i * 0.131, 0.22) : 0
        move(
          'toe' + i,
          tr(974 + 22 * i, 548 - (i === 1 ? 10 : 4 * i) + 9 * curl) +
            rot(-19 + 22 * curl) +
            scale(1, 1 - 0.28 * curl),
        )
      }
    }
    const flight = toe && tickle ? ease(0.82, 0.655) : 0
    // With motion off the quilt fades from the bed and reappears on the bird.
    const sail = reduce ? Math.round(flight) : flight
    const settle = toe && tickle ? motion * pulse(1.4, 0.34) : 0
    if (nodes.cover) {
      // The quilt is hinged at the foot of the bed. The corner moves with
      // the cord while the hem and hand stitching follow its changing curve.
      const pull = clamp(quilt)
      const x = toe ? 1040 : n === 11 ? 1120 + 130 * pull : 970 + 227 * pull
      const y = toe ? 498 : n === 11 ? 449 - 34 * pull : 565 - 65 * pull - 3 * inhale
      const mid = (x + 1340) / 2,
        sag = n === 11 ? 34 : 24
      const tuckFace = toe ? 1 - sail : 0
      const edge = toe
        ? `M1040 498C${1170 - 44 * tuckFace} ${482 - 65 * tuckFace} 1138 ${482 + 134 * tuckFace} 1243 ${488 + 123 * tuckFace}Q1325 ${495 + 104 * tuckFace} 1340 514`
        : `M${x} ${y}Q${mid} ${y - sag} 1340 ${y + 16}`
      path('fold', `${edge}Q1396 630 1278 ${625 + 19 * tuckFace}L${x + 48} 623Q${x - 4} 609 ${x} ${y}Z`)
      path('hem', edge)
      path('seam', edge)
      move('seam', tr(0, 17))
      move('patch', tr(mid - 104 * tuckFace, Math.min(y + 59, 588)))
      move(
        'cover',
        toe
          ? tr(37 * sail, -373 * sail - 55 * motion * pulse(0.82, 0.655)) +
              rot(360 * motion * sail, 1200, 552) +
              pivot(1200, 609, 1 + 0.07 * settle, 1 - 0.12 * settle) +
              pivot(1200, 552, 1 - 0.55 * sail, 1 - 0.21 * sail)
          : tr(0, 9 * sit),
      )
      opacity('cover', play ? (reduce ? Math.abs(1 - 2 * flight) : 1) : 0)
    }
    // Paw positions are in stage coordinates so the arms can reach beyond
    // the head and return to the same contact patch on the cushion.
    // Pip holds his drawing until Play. Then he lifts it once for the cuckoo
    // and tucks it away as he nods off.
    const book = opening ? 1 - ease(0.78, 0.32) : title ? 1 : 0
    const show = opening ? pulse(0.03, 0.62) : 0
    move('paper', tr(1072, 588 + 13 * (1 - book) - 14 * show) + rot(5 - 13 * show) + scale(0.93 + 0.06 * show))
    opacity('paper', book)
    const stretchOut = motion * stretch
    const wave = won && !(n === 12 && sniff) ? pulse(1.51, 0.71) * motion : 0
    const leftX =
      1029 + (end ? -49 : toe ? 94 : 20) * sit - 40 * stretchOut - 18 * book - (sniff ? 27 * sit : 0)
    const leftY = 610 - 18 * sit - 14 * book - 126 * stretchOut - 63 * pickUp - (sniff ? 27 * sit : 0) - 78 * sunStretch
    const rightX = 1105 + (end ? 17 : toe ? 113 : 73) * sit - 48 * book - 39 * shade + 70 * stretchOut + 72 * sunStretch
    const rightY =
      612 -
      44 * sit -
      186 * hook -
      108 * sunStretch -
      164 * shade -
      47 * wave * (1 - shade) -
      145 * stretchOut +
      18 * book +
      4 * inhale * rest
    move('down', tr(leftX, leftY) + rot(-68 + 39 * pickUp))
    opacity('down', end ? ease(1.55, 0.18) : 0)
    function reachWith(side, x, y, a, b, angle, alpha) {
      // A raised right arm bends at the elbow, outside the cheek.
      const bend = side === 'right' ? hook : 0
      const elbow = side === 'left' ? x + 64 : x + 37 + 33 * shade + 62 * bend
      const curve = `M${a} ${b}Q${elbow} ${y + 15 + 92 * bend} ${x} ${y}`
      const arm = side + 'Arm'
      path(arm, curve)
      path(arm + 'Outline', curve)
      move(side + 'Paw', tr(x, y) + rot(angle))
      for (const key of [side + 'Paw', arm, arm + 'Outline']) opacity(key, alpha)
    }
    const under = toe ? sit : play && [2, 5, 7, 9, 10].includes(n) ? 1 : 0
    reachWith(
      'left',
      leftX,
      leftY,
      1100 + (end ? -53 : toe ? 87 : 30) * sit,
      568 - 16 * sit,
      -6 + 62 * book - 20 * pickUp,
      Math.max(under, sit),
    )
    reachWith(
      'right',
      rightX,
      rightY,
      1166 + (end ? -37 : toe ? 75 : 33) * sit - 5 * shade,
      568 - 29 * sit - 44 * shade,
      -7 + 15 * wave * (1 - shade) - 60 * book,
      play && [11, 12].includes(n) ? sit : 1 - tucked,
    )
    // Feet stay pinned to the sill until the body leaves it. On eleven the
    // external hinged bar drives both feet and the counterbalancing wings.
    const callAt = (t) => pulse(t, 0.226) + pulse(t + 0.297, 0.342)
    const call = opening
      ? callAt(0.467)
      : miss
        ? pulse(0.169, 0.224)
        : won
          ? callAt(toe ? 1.536 : n === 11 ? 1.506 : 1.67)
          : 0
    const doze = end
      ? pulse(0.58, 0.377) + pulse(1.028, 0.572) + 0.48 * ease(2, 0.6) * bell((now % 1.76) / 0.72)
      : 0
    const onDoor = n === 11 && play ? clamp(door) : 0
    const step = onDoor
    const crane = run && [2, 9, 10, 12].includes(n) ? Math.min(1, age / 4) * sigh : 0
    const follow = (n === 5 || n === 12) && miss ? pulse(0, 1.36) : 0
    const underToast = n === 6 && miss ? beat(0.25, 1.24, 0.26) : 0
    const squish = motion * ((toe || n === 6) && miss ? pulse(0, 0.39) : toe && won ? pulse(1.32, 0.37) : 0)
    const flit = motion * (call * (toe ? 0.17 : 0.72) + 0.86 * achoo + 0.45 * surprise)
    const bow = n === 11 && won ? beat(0.86, 1.77, 0.28) : 0
    const fluff = blown ? 1 + 0.12 * motion * Math.sin(clock * 3) : 0
    const lean = motion * (oops * (n === 10 ? 1.6 : 1) + 0.67 * crane + 0.51 * bow)
    // Under the kicked quilt the cuckoo answers anyway. The beak pokes out
    // on the first syllable and one eye follows on the second.
    const peep = toe && won ? (reduce ? (age > 1.5 ? 0.5 : 0) : 0.5 * ease(1.49, 0.1) + 0.5 * ease(1.79, 0.13)) : 0
    const birdX = end ? 1293 : 1227 - 246 * step
    const feet = arm ? perchHeight(arm, birdX) : 253
    const birdY = end ? 553 : feet - 62 - 31 * flit
    // The beak points left. Keep the impact in view even with motion off.
    const bearing = contact ? Math.atan2(birdY - contact[1], Math.max(70, birdX - contact[0])) : 0
    const turnHead = end
      ? -28
      : -8 +
        motion *
          (1.9 * Math.sin(clock * 0.53) -
            14 * lean +
            35 * follow +
            29 * underToast +
            17 * achoo -
            10 * call +
            11 * step +
            (opening ? 21 * pulse(0.01, 0.71) : 0))
    move('bird', tr(birdX, birdY) + scale(end ? 1.23 : 1))
    move('perch', tr(-246 * step, feet - 253) + pivot(1227, 258, 1 - 0.26 * flit, 1))
    opacity('perch', end ? 0 : 0.35)
    move(
      'birdBody',
      tr(-13 * lean - 50 * peep, 9 * lean + 12 * squish + 2 * doze + 5 * peep) +
        rot(contact ? Math.max(-42, Math.min(20, bearing * 55)) : turnHead - 28 * bow) +
        scale(1 + 0.07 * squish, 1 - 0.22 * squish + 0.05 * doze + 0.04 * call),
    )
    const toeTap = (n === 11 && run ? pulse(0.64, 0.36) : 0) * motion
    const leftFoot = arm ? perchHeight(arm, birdX - 13) - feet : 0
    const rightFoot = arm ? perchHeight(arm, birdX + 14) - feet : 0
    path('legA', `M${-13 - 11 * lean - 38 * peep} 34L-13 ${62 + leftFoot - 12 * toeTap}l-14 4m14 -4l6 3`)
    path('legB', `M${12 - 11 * lean - 38 * peep} 34L14 ${62 + rightFoot}l-14 4m14 -4l6 3`)
    opacity('legA', end ? 0 : 1)
    opacity('legB', end ? 0 : 1)
    const spread = Math.max(step, flit, 0.45 * oops)
    move('wing', rot(-54 * spread + motion * (2 * Math.sin(clock * 0.41) - 18 * doze), 1, 4))
    move('farWing', rot(59 * spread, -25, 9))
    opacity('farWing', smooth((spread - 0.22) / 0.46))
    move('crest', rot(18 * squish - 13 * flit + 8 * lean, -6, -49))
    move('tailFeathers', rot(-12 * flit + 8 * lean + 2 * Math.sin(clock * 0.33) - 18 * fluff, 36, 2) +
      (fluff ? pivot(34, 1, 1 + 0.17 * fluff, 1 + 0.49 * fluff) : ''))
    move('beakTop', rot(15 * call + 9 * doze, -46, -6))
    move('beakBottom', rot(-21 * call - 14 * doze, -45, -5))
    const shut = end
      ? 1
      : motion * Math.max(bell(((now + 0.24) % 3.23) / 0.17), squish, miss ? pulse(0.65, 0.16) : 0, peep ? pulse(2.12, 0.17) : 0)
    move('birdEye', tr(-28, -22) + scale(1, Math.max(0.03, 1 - shut)))
    opacity('birdEye', 1 - shut)
    opacity('birdLid', shut)
    move('birdPupil', contact ? tr(-3 * Math.cos(bearing), -4 * Math.sin(bearing)) :
      tr(-2 + 2 * oops, 2 + 1.5 * lean - 6 * underToast - 4 * follow))
    move('birdBrow', rot(-19 * oops, -29, -38) + tr(0, -4 * oops + 4 * shut))
    if (n === 9) {
      const shades = sun ? ease(0.1, 0.24) : oops
      opacity('shades', shades)
      move('shades', tr(0, -27 * (1 - shades) - 9 * (miss ? pulse(0.88, 0.4) : 0)))
    }
    if (n === 8) {
      const offer = miss ? beat(0.16, 1.22, 0.19) : won ? ease(chill ? 1.68 : 1.75, 0.2) : 0
      move('napkin', tr(17, 17) + rot(9) + scale(1, Math.max(0.01, offer)))
      opacity('napkin', offer)
    }
    if (n === 10) {
      const close = sun ? ease(1.3, 0.44) : 0
      const w = 66 - 54 * close,
        h = 35 + 22 * close
      path(
        'parasol',
        `M44 -93Q${44 - w} -90 ${44 - w} ${h - 93}q${w / 2} -16 ${w} 0q${w / 2} -16 ${w} 0Q${44 + w} -90 44 -93Z`,
      )
      opacity('umbrella', play ? 1 : 0)
    }
    return { faceX, faceY, sit, pin, up: start + duration }
  }
  update({})
  return update
}
