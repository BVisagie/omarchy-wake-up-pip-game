import { chromium } from 'playwright-core'
import { mkdirSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { blank } from '../src/save.js'
import { arrange, solutions } from './examples.js'

const browser = await chromium.launch({
  executablePath: process.env.PIP_CHROMIUM || chromium.executablePath(),
  args: ['--enable-unsafe-swiftshader'],
})
const dir = '.artifacts/trial'
mkdirSync(dir, { recursive: true })
const normal = 'omarchy-game:wake-up-pip:state',
  trial = 'omarchy-game:wake-up-pip-trial:state'
const base = pathToFileURL('index.html').href
const errors = []
try {
  const p = await browser.newPage({ offline: true, viewport: { width: 1280, height: 720 }, hasTouch: true })
  p.setDefaultTimeout(5800)
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e)
  })
  p.on('requestfailed', (r) => errors.push(r.url()))
  const button = (k) => p.locator('[data-action="' + k + '"]').first()
  const click = (k) => button(k).click()
  const key = (k) => p.keyboard.press(k)
  const state = (k) => p.locator('#box[data-mode="' + k + '"]').waitFor()
  const saved = async (k) => p.evaluate((k) => localStorage.getItem(k), k)
  const work = async (n) => JSON.parse(await saved(trial)).work[n]
  async function coords(x, y) {
    const r = await p.locator('#stage').boundingBox()
    return [r.x + (x * r.width) / 1440, r.y + (y * r.height) / 728]
  }
  const at = async (x, y) => p.mouse.click(...(await coords(x, y)))
  const move = async (x, y) => p.mouse.move(...(await coords(x, y)))
  async function shot(name) {
    await p.waitForTimeout(90)
    await p.screenshot({ path: dir + '/' + name + '.png' })
    const bad = await p.locator('#tray button:visible,#hud button:visible').evaluateAll((nodes) =>
      nodes
        .filter((node) => {
          const r = node.getBoundingClientRect()
          return (
            r.left < 0 ||
            r.right > innerWidth ||
            r.bottom > innerHeight ||
            (innerWidth === 1280 && (r.width < 48 || r.height < 48))
          )
        })
        .map((n) => n.outerHTML.slice(0, 90)),
    )
    assert.deepEqual(bad, [], name)
  }
  const start = async (n) => {
    await click('level-' + n)
    if (await button('fresh').count()) await click('fresh')
  }
  await p.goto(base)
  await state('title')
  const real = blank()
  real.music = 0.32
  real.wins[1] = { tickle: arrange(solutions[0]) }
  real.work[6] = arrange(solutions[5])
  real.inventions[1] = arrange(solutions[0])
  const text = JSON.stringify(real)
  await p.evaluate(([k, v]) => localStorage.setItem(k, v), [normal, text])
  await p.goto(base + '#trial=room')
  await p.reload()
  await state('title')
  assert.equal(await saved(trial), text)
  await shot('title')
  await start(6)
  await click('pause')
  await click('reset')
  await click('pick-rail')
  await at(320, 320)
  assert.equal(await button('pick-drum').count(), 0)
  await click('turn')
  await click('undo')
  assert.equal((await work(6)).at(-1).a, 0)
  await at(320, 320)
  await click('turn')
  await click('cancel')
  assert.equal((await work(6)).at(-1).a, 0)
  // The paddle just above the drum used to consume this ball in mid-air.
  await click('pick-drum')
  await at(736, 640)
  await click('done')
  await click('pick-toaster')
  await at(864, 608)
  await click('speed')
  await click('run')
  await state('miss')
  await p.locator('#motion circle[cy="640"][r="29"]').waitFor()
  await shot('drum-rebound')
  await key('z')
  await key('z')
  await click('pick-toaster')
  await move(704, 256)
  await shot('invalid')
  await at(704, 256)
  assert.equal((await work(6)).length, 3)
  await move(704, 480)
  await p.locator('#toast-guide').waitFor()
  await shot('guide')
  await at(704, 480)
  await button('pick-drum').waitFor()
  assert.equal((await work(6)).at(-1).y, 480)
  await at(592, 468)
  await key('Escape')
  assert.equal((await work(6)).at(-1).y, 480)
  await at(704, 480)
  await at(704, 608)
  await click('run')
  await state('miss')
  await shot('miss')
  await key('z')
  assert.equal((await work(6)).at(-1).y, 480)
  await shot('toaster')
  await click('run')
  await state('won')
  assert.equal(await p.locator('#toys use[href="#toy-ball"]').count(), 1)
  await shot('win')
  await key('Space')
  await click('dial')
  await click('pause')
  const download = p.waitForEvent('download')
  await click('backup')
  const file = await download
  assert.match(file.suggestedFilename(), /trial/)
  const json = readFileSync(await file.path(), 'utf8')
  assert.equal(JSON.parse(json).trial, 'room')
  await click('close')
  const copy = await saved(trial)
  assert.equal(await saved(normal), text)
  await p.goto(base)
  await p.reload()
  await state('title')
  await click('dial')
  await start(6)
  assert.equal(JSON.parse(await saved(normal)).work[6].at(-1).y, 512)
  const normalAfterPlay = await saved(normal)
  assert.deepEqual(JSON.parse(normalAfterPlay), { ...real, last: 6 })
  assert.equal(await saved(trial), copy)
  await p.goto(base + '#trial=room')
  await p.reload()
  await state('title')
  assert.equal(await saved(trial), copy)
  await click('level-6')
  await click('replay-breeze')
  await state('won')
  await key('Space')
  await click('dial')
  await start(1)
  await button('pick-rail').tap()
  await p.touchscreen.tap(...(await coords(320, 416)))
  await shot('one')
  await p.touchscreen.tap(...(await coords(115, 305)))
  await button('pick-rail').waitFor()
  await at(320, 416)
  await click('remove')
  await button('pick-rail').waitFor()
  const slot = await button('pick-rail').boundingBox()
  await p.mouse.move(slot.x + 25, slot.y + 25)
  await p.mouse.down()
  await p.mouse.move(...(await coords(320, 416)), { steps: 10 })
  await p.mouse.up()
  await button('done').waitFor()
  await key('Escape')
  assert.equal((await work(1)).at(-1).x, 320)
  await click('run')
  await state('won')
  await key('Space')
  await click('dial')
  for (const scent of [false, true]) {
    await start(8)
    if (!scent) await click('speed')
    await click('pick-rail')
    await at(scent ? 320 : 640, scent ? 288 : 416)
    await click('turn')
    await click('done')
    if (scent) {
      await click('pick-cord')
      await at(610, 557)
      await key('Enter')
      await click('pick-fan')
      await at(128, 544)
      await click('done')
    }
    await shot(scent ? 'scent' : 'cold')
    await click('run')
    await state('won')
    await key('Space')
    assert.ok(JSON.parse(await saved(trial)).wins[8][scent ? 'scent' : 'cold'])
    await click('dial')
  }
  await start(12)
  await click('pick-wheel')
  await at(576, 576)
  await click('pick-cord')
  await at(576, 576)
  await at(1062, 488)
  await at(704, 512)
  await click('cancel')
  await shot('tower')
  await click('dial')
  await start(8)
  await p.setViewportSize({ width: 840, height: 600 })
  await click('hint')
  await shot('tiled')
  await click('pick-rail')
  await at(320, 288)
  await shot('tiled-edit')
  await click('pause')
  await p.locator('#file').setInputFiles(await file.path())
  await click('confirm')
  assert.equal(await saved(trial), copy)
  assert.equal(await saved(normal), normalAfterPlay)
  assert.deepEqual(errors, [])
  console.log(
    'Trial passed all four routes, drag, tap, mixed controls, two-way profile isolation, replays and backup',
  )
} finally {
  await browser.close()
}
