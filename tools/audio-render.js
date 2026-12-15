// Feed the real score and simulator events to Chromium's offline audio engine.
// Run "node tools/audio-render.js" for stereo audition WAVs in a temp folder,
// or "node tools/audio-render.js <folder> <suffix>" to choose where they go.
// Set PIP_CHROMIUM to a Chromium executable if there is no Playwright cache.
// Set PIP_AUDIO_SOURCE to another audio.js to render an earlier revision.
import {spawn} from 'node:child_process'
import {existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs'
import {homedir, tmpdir} from 'node:os'
import {join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {design, drumBreeze, run, routes, toastBreeze} from '../test/examples.js'
import {runnerStop} from '../src/audio.js'
import {boards} from '../src/boards.js'
import {doorReturnAt, hingeRig} from '../src/presentation.js'
import {machine, step} from '../src/sim.js'

const cache = join(homedir(), '.cache/ms-playwright')
const shells = existsSync(cache) ? readdirSync(cache).filter(x=>x.startsWith('chromium_headless_shell-')).reverse() : []
export const browser = process.env.PIP_CHROMIUM || [
  ...shells.map(shell=>join(cache, shell, 'chrome-headless-shell-linux64/chrome-headless-shell')),
  '/usr/bin/chromium', '/usr/bin/google-chrome-stable'
].find(path=>existsSync(path))

// Private browser pipe, no network listener, browser profile or npm install needed.
export async function withRenderer(task) {
  if (!browser) throw Error('Set PIP_CHROMIUM to a local Chromium executable')
  const profile = mkdtempSync(join(tmpdir(), 'pip-render-'))
  const child = spawn(browser, ['--remote-debugging-pipe','--user-data-dir='+profile,
    '--no-first-run','--disable-gpu','--disable-background-networking','--headless'],
    {stdio:['ignore','ignore','ignore','pipe','pipe']})
  let id = 0, pending, sessionId, buffer = ''
  const closed = new Promise(done=>child.once('close', done))
  const fail = err=>pending?.reject(err)
  child.on('error', fail)
  child.once('close', code=>fail(Error('Audio renderer exited with code '+code)))
  child.stdio[3].on('error', fail)
  child.stdio[4].setEncoding('utf8').on('data', data=>{
    buffer += data
    let end
    while ((end = buffer.indexOf('\0')) !== -1) {
      const msg = JSON.parse(buffer.slice(0, end))
      buffer = buffer.slice(end + 1)
      if (msg.id !== id) continue
      const error = msg.error || msg.result?.exceptionDetails
      if (error) fail(Error(error.exception?.description || error.message || error.text))
      else pending.resolve(msg.result)
    }
  })
  async function send(method, params={}) {
    return new Promise((resolve,reject)=>{
      pending = {resolve,reject}
      child.stdio[3].write(JSON.stringify({id:++id, method, params, sessionId})+'\0')
    })
  }
  try {
    const {targetId} = await send('Target.createTarget',{url:'about:blank'})
    ;({sessionId} = await send('Target.attachToTarget',{targetId,flatten:true}))
    // The page is one scope without modules, so drop the exports as the build does.
    const source = readFileSync(process.env.PIP_AUDIO_SOURCE || new URL('../src/audio.js',import.meta.url),'utf8')
      .replace(/^export /gm,'')
    await send('Runtime.evaluate',{expression:
      'function factory(AudioContext,setInterval,clearInterval){'+source+'\nreturn createPipAudio('+doorReturnAt+')}\n'+renderOffline.toString()})
    return await task(async options=>{
      const {result} = await send('Runtime.evaluate', {expression:'renderOffline('+JSON.stringify(options)+')',
        returnByValue:true, awaitPromise:true})
      return result.value
    })
  } finally {
    child.kill()
    await closed
    rmSync(profile,{recursive:true,force:true})
  }
}

async function renderOffline({level=1, mode='run', duration, events=[], mix=[1,1,false], intervals=[], wave=false, rate=44100}) {
  const ctx = new OfflineAudioContext(2, Math.ceil(duration * rate), rate)
  // Suspend between blocks to advance the same lookahead timer as the game.
  const suspend = ctx.suspend.bind(ctx), resume = ctx.resume.bind(ctx)
  ctx.resume = ctx.suspend = ()=>Promise.resolve()
  let scheduler
  const audio = factory(function(){return ctx}, fn=>(scheduler=fn,1), ()=>scheduler=null)
  audio.scene(level,mode)
  audio.mix(...mix)
  audio.unlock()
  for (let t=.115; t<duration-.01; t+=.115) events.push([t])
  let finished
  for (const [at,name,...args] of events.sort((a,b)=>a[0]-b[0])) {
    if (at > ctx.currentTime + 128/rate) {
      const next = suspend(at)
      if (!finished) finished = ctx.startRendering()
      else await resume()
      await next
    }
    if (!name) scheduler?.()
    else if (name.startsWith('_')) audio[name.slice(1)](...args)
    else audio.cue(name,...args)
  }
  if (finished) await resume()
  const output = await (finished || ctx.startRendering())
  const left = output.getChannelData(0), right = output.getChannelData(1)
  function meter([a,b]) {
    const start = Math.round(rate*a), end = Math.min(left.length,Math.round(rate*b))
    let peak = 0, sum = 0, delta = 0, edges = 0
    for (let i=start; i<end; i++) {
      peak = Math.max(peak,Math.abs(left[i]),Math.abs(right[i]))
      sum += ((left[i]+right[i])/2)**2
      if (i) {
        delta = Math.max(delta,Math.abs(left[i]-left[i-1]),Math.abs(right[i]-right[i-1]))
        edges += ((left[i]+right[i]-left[i-1]-right[i-1])/2)**2
      }
    }
    // "bright" weights treble, so a teacup or a bell shows above the band.
    return {peak,rms:Math.sqrt(sum/(end-start)),delta,bright:Math.sqrt(edges/(end-start))}
  }
  const metrics = {...meter([0,duration]), intervals:intervals.map(meter)}
  if (wave) {
    const pcm = new Float32Array(left.length*2)
    for (let i=0; i<left.length; i++) {
      pcm[2*i] = left[i]
      pcm[2*i+1] = right[i]
    }
    const bytes = new Uint8Array(pcm.buffer)
    let binary = ''
    for (let i=0; i<bytes.length; i+=8192) binary += String.fromCharCode(...bytes.subarray(i,i+8192))
    metrics.pcm = btoa(binary)
  }
  return metrics
}

export function performanceFor(solution, speed=1, s=run(solution)) {
  const level = solution[0], events = [[0,'run']]
  if (s.layout.some(p=>p.kind==='fan')) events.push([0,'fan'])
  if (level===11) {
    for (const [tick, cue, pan] of hingeRig(s.layout).cues)
      if (tick <= s.tick) events.push([tick/120/speed, cue, pan])
  }
  if (boards[level-1].cloud) {
    // Follow the runner tick by tick, exactly as the game does.
    const replay = machine(boards[level-1], design(solution), s.phase)
    let cloud = 0
    while (replay.tick < s.tick) {
      step(replay)
      cloud = runnerStop(cloud, replay.cloud, (cue,pan)=>events.push([replay.tick/120/speed,cue,pan]))
    }
  }
  for (const e of s.events) events.push([e.tick/120/speed,e.name,(e.x-720)/720,e.strength])
  events.push([s.at/speed,'_scene',level,s.outcome==='miss'?'miss':'won'])
  return {level, duration:s.at/speed+2.55, events}
}

// Several attempts at one morning, one after another, as a player would retry.
export function attempts(solutions, pause=1.9) {
  const level = solutions[0][0], events = []
  let start = .3
  for (const solution of solutions) {
    const take = performanceFor(solution)
    events.push([start,'_scene',level,'run'], ...take.events.map(([at,...rest])=>[start+at,...rest]))
    start += take.duration - 2.55 + pause
    events.push([start-.2,'_scene',level,'edit'])
  }
  return {level, mode:'edit', duration:start+.9, events}
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const [folder, suffix=''] = process.argv.slice(2)
  const dir = folder ? resolve(folder) : mkdtempSync(join(tmpdir(),'pip-listening-'))
  mkdirSync(dir,{recursive:true})
  console.log(dir)
  await withRenderer(async render=>{
    async function save(name,options) {
      const {pcm,peak,rms} = await render({...options, wave:true, rate:48000})
      const data = Buffer.from(pcm,'base64')
      const header = Buffer.alloc(44)
      header.write('RIFF')
      header.writeUInt32LE(36+data.length,4)
      header.write('WAVEfmt ',8)
      header.writeUInt32LE(16,16)
      header.writeUInt16LE(3,20)
      header.writeUInt16LE(2,22)
      header.writeUInt32LE(48000,24)
      header.writeUInt32LE(48000*8,28)
      header.writeUInt16LE(8,32)
      header.writeUInt16LE(32,34)
      header.write('data',36)
      header.writeUInt32LE(data.length,40)
      writeFileSync(join(dir,name+suffix+'.wav'),Buffer.concat([header,data]))
      console.log(name+suffix, 'peak',peak.toFixed(3),'mono RMS',rms.toFixed(3))
    }
    // Three trips round each room, then the first pass of a later morning.
    const game = [.68,.82,false], foley = [0,1,false]
    for (const [name,level,loop] of [['workshop',1,16*6*.234],['kitchen',5,16*12*.18],['tower',9,16*6*.3]]) {
      await save('room-'+name+'-passes-1-to-3',{level,mode:'edit',duration:loop*3+1.2,mix:game})
      await save('room-'+name+'-morning-'+(level+2)+'-first-pass',{level:level+2,mode:'edit',duration:loop+1.2,mix:game})
    }
    const miss = [1] // Nothing placed. The ball just drops.
    for (const [name,options] of [['morning-06-toast-win',performanceFor(toastBreeze)],
      ['morning-06-drum-win',performanceFor(drumBreeze)],
      ['morning-09-fan-teeth',performanceFor(routes.find(([n,,fan])=>n===9&&fan[0]==='fan'))],
      ['morning-10-fan-runner',performanceFor(routes.find(([n])=>n===10))],
      ['three-misses-morning-01',attempts([miss,miss,miss])]]) {
      await save(name,{...options,mix:game})
      await save(name+'-effects-only',{...options,mix:foley})
    }
    if (folder) return
    for (const [level,mode,duration] of [[1,'title',8],[1,'dial',24],[1,'edit',27],[5,'edit',39],[9,'edit',36],[12,'ending',28]]) {
      const events = mode==='title' ? [[0,'opening']] : mode==='ending' ? [[0,'ending']] : []
      await save(mode+'-'+level,{level,mode,duration,events})
    }
    for (const [i, route] of routes.entries()) {
      const options = performanceFor(route)
      const name = String(i).padStart(2,'0')+'-'+route.slice(0,2).join('-')
      await save(name,{...options,mix:[.68,.82,false]})
      await save(name+'-effects',{...options,mix:[0,1,false]})
    }
  })
}
