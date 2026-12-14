import { readFileSync, writeFileSync } from 'node:fs'
import { Script } from 'node:vm'
const read = (name) => readFileSync('src/' + name, 'utf8')
const trialBuild = process.argv.includes('--trial')
const challengeBuild = process.argv.includes('--challenge')
const output = challengeBuild ? 'challenge.html' : trialBuild ? 'prototype.html' : 'index.html'
const frame = read('template.html')
const part = (start, end) => frame.slice(frame.indexOf(start), frame.indexOf(end, frame.indexOf(start)))
const head = part('<!doctype', '<style>')
  .replace(
    'Dodge the falling blocks for as long as you can',
    'Build a little machine to wake a very sleepy mouse. Twelve mornings of clockwork puzzles.',
  )
  .replace(
    'Dodge',
    challengeBuild
      ? 'Wake Up, Pip! · Challenge'
      : trialBuild
        ? 'Wake Up, Pip! · Roomier stage trial'
        : 'Wake Up, Pip!',
  )
const settings =
  part('const NAME', 'const BEST_IS').replace(
    "'dodge'",
    "CHALLENGE ? 'wake-up-pip-challenge' : TRIAL ? 'wake-up-pip-trial' : 'wake-up-pip'",
  ) +
  part('function launchParam', '// Without WebGL').replace(
    'JSON.stringify(value)); } catch {}',
    'JSON.stringify(value)); return true } catch { return false }',
  )
// Inline plain modules so local launches need neither fetch nor a web server.
const bundle = ['boards', 'sim', 'save', 'props', 'actors', 'audio', 'stage', 'clues', 'interface', 'game']
  .map((name) =>
    read(name + '.js')
      .replace(/^import [^;]*? from ['"][^'"]+['"];?/gm, '')
      .replace(/^export /gm, ''),
  )
  .join('\n')
const loop = part('const STEP =', "  if (wasPressed('mute')").replace(
  'new THREE.Clock()',
  'window.THREE ? new THREE.Clock() : fallbackClock()',
)
const js = `async function startPip(){
const TRIAL = ${trialBuild} || launchParam('trial') === 'room'
const CHALLENGE = !TRIAL && (launchParam('edition') ? launchParam('edition')==='challenge' : ${challengeBuild})
const EDITION = CHALLENGE ? 'challenge' : TRIAL ? 'trial' : 'classic'
const comparison=CHALLENGE && ['original','revised'].includes(launchParam('compare')) ? launchParam('compare') : ''
if(CHALLENGE) document.title = 'Wake Up, Pip! · Challenge'
else if(!TRIAL) document.title = 'Wake Up, Pip!'
${settings}
${bundle}
${loop}
  if(!dialog && !document.hidden){
    age+=dt
    clock+=dt
    _accumulator += state==='run'?dt*speed:0
    while(_accumulator>=STEP&&state==='run'){
      _accumulator-=STEP
      update(STEP)
    }
    if(state!=='run')_accumulator=0
    draw(dt)
  }
  if(!renderer)requestAnimationFrame(frame)
}
build()
if(renderer)renderer.setAnimationLoop(frame)
else requestAnimationFrame(frame)
}
const engine=document.createElement('script')
const local = location.protocol==='file:' && !location.pathname.includes('/Games/vibes/')
engine.src=local || new URLSearchParams(location.hash.slice(1)).get('host')==='kids' ? './vendor/three.min.js' : '../three.min.js'
engine.onload=engine.onerror=()=>startPip()
document.head.append(engine)`
new Script(js)
const page = `${head}<style>\n${read('style.css')}\n</style>\n</head>\n<body>\n${read('ui.html')}\n<script>\n${js}\n</script>\n</body>\n</html>\n`
const size = Buffer.byteLength(page)
if (size > 14 * 1024 ** 2 || !page.slice(0, 1024).includes('clockwork puzzles.'))
  throw Error('Studio packaging budget')
writeFileSync(output, page)
console.log(output + ' built · ' + size + ' bytes')
