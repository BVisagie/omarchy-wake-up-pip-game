import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { blank } from '../src/save.js'
import { routes, design } from './examples.js'

const browser = await chromium.launch({
  executablePath: process.env.PIP_CHROMIUM || chromium.executablePath(),
  args: ['--enable-unsafe-swiftshader'],
})
const issues = []
try {
  const p = await browser.newPage({ offline: true, viewport: { width: 1440, height: 860 } })
  p.setDefaultTimeout(5000)
  p.on('pageerror', (e) => issues.push(e.message))
  const key = 'omarchy-game:wake-up-pip-challenge:state'
  const read = async () => JSON.parse(await p.evaluate((k) => localStorage.getItem(k), key))
  const cmd = (k) => p.locator('[data-action="' + k + '"]').first()
  const click = (k) => cmd(k).click()
  // Board clicks use stage units, mapped onto the stage wherever the layout puts it.
  const at = async (x, y) => {
    const r = await p.locator('#stage').boundingBox()
    await p.mouse.click(r.x + (r.width * x) / 1440, r.y + (r.height * y) / 728)
  }
  const press = (k) => p.keyboard.press(k)
  const start = async (n, data = blank()) => {
    await p.evaluate(([k, value]) => localStorage.setItem(k, value), [key, JSON.stringify(data)])
    await p.reload()
    await click('dial')
    await click('level-' + n)
  }
  const url = pathToFileURL(resolve('index.html')).href + '#host=kids'
  await p.goto(url)
  await start(1)
  await click('pick-rail')
  const style = await cmd('turn').evaluate((el) => [
    getComputedStyle(el).backgroundImage,
    getComputedStyle(el).color,
  ])
  if (!style[0].includes('linear-gradient') || style[1] !== 'rgb(89, 45, 44)') issues.push('Turn contrast')
  for (const [x, input] of [
    [480, 'pointer'],
    [544, 'pointer'],
    [512, 'pointer'],
    [512, 'keyboard'],
    [512, 'mixed'],
  ]) {
    await start(12)
    await click('pick-wheel')
    await at(x, 480)
    await click('pick-cord')
    if (input === 'keyboard') {
      await press('ArrowRight')
      await press('Enter')
    } else await at(x, 480)
    if (input === 'pointer') await at(1062, 488)
    else await press('Enter')
    const cord = (await read()).work[12].find((v) => v.kind === 'cord')
    if (cord?.from !== 'wheel1' || cord.to !== 'mask') issues.push('Wrong source ' + x + ' ' + input)
  }
  for (const k of ['Delete', 'Backspace']) {
    await start(5)
    await click('pick-fan')
    await at(320, 416)
    await click('done')
    await click('pick-cord')
    await at(110, 458)
    await at(674, 578)
    const before = (await read()).work[5]
    assert.ok(before.some((v) => v.kind === 'cord'))
    await at(320, 416)
    await press('Escape')
    await press('Tab')
    await press('Tab')
    await press(k)
    const after = (await read()).work[5]
    if (!after.some((v) => v.kind === 'fan') || after.some((v) => v.kind === 'cord'))
      issues.push('Wrong removal ' + k)
    await press('z')
    assert.deepEqual((await read()).work[5], before)
  }
  const data = blank()
  data.wins[1] = { tickle: design(routes[0]) }
  data.wins[5] = { scent: design(routes[4]) }
  await start(5, data)
  await click('sandbox')
  await click('page')
  await click('pick-feather')
  await at(190, 511)
  if (await cmd('done').count()) await click('done')
  await at(178, 585)
  if (await cmd('remove').count()) {
    await click('remove')
    assert.ok(!(await read()).inventions[5].some((v) => v.kind === 'feather'))
  } else issues.push('Missed feather')
  // In Tinker, the word on the clock button steps aside while a clue is showing.
  assert.match(await cmd('dial').innerText(), /Tinker/)
  await click('hint')
  await p.locator('.clue').waitFor()
  assert.doesNotMatch(await cmd('dial').innerText(), /Tinker/)
  assert.match(await cmd('dial').getAttribute('aria-label'), /Tinker/)
  // Moving a toy dismisses an open clue.
  await start(2)
  await click('hint')
  await p.locator('.clue').waitFor()
  await at(448, 352)
  await at(448, 544)
  if (await p.locator('.clue').count()) issues.push('Wheel clue still visible')
  // Turning a toy and then undoing or cancelling keeps its angle.
  await start(6)
  await click('pick-rail')
  await at(320, 320)
  const rail = async () => (await read()).work[6].find((v) => v.kind === 'rail')
  const angle = (await rail()).a
  await click('turn')
  assert.notEqual((await rail()).a, angle)
  await click('undo')
  assert.equal((await rail()).a, angle)
  await at(320, 320)
  await click('turn')
  await click('cancel')
  assert.equal((await rail()).a, angle)
  // The toaster only lands where it can stand, and its landing guide shows on a good peg.
  const hover = async (x, y) => {
    const r = await p.locator('#stage').boundingBox()
    await p.mouse.move(r.x + (r.width * x) / 1440, r.y + (r.height * y) / 728)
  }
  const count = (await read()).work[6].length
  await click('pick-toaster')
  await hover(704, 256)
  await at(704, 256)
  assert.equal((await read()).work[6].length, count)
  await hover(704, 480)
  await p.locator('#toast-guide').waitFor()
  await at(704, 480)
  const toaster = (await read()).work[6].find((v) => v.kind === 'toaster')
  assert.deepEqual([toaster.x, toaster.y], [704, 480])
  // Taps alone build and run a machine. A small tiled window stacks the tray, which keeps
  // every button on screen and at least 48 px in both directions.
  const t = await browser.newPage({ offline: true, viewport: { width: 840, height: 600 }, hasTouch: true })
  t.setDefaultTimeout(5000)
  t.on('pageerror', (e) => issues.push(e.message))
  const tap = (k) => t.locator('[data-action="' + k + '"]').first().tap()
  const tapAt = async (x, y) => {
    const r = await t.locator('#stage').boundingBox()
    await t.touchscreen.tap(r.x + (r.width * x) / 1440, r.y + (r.height * y) / 728)
  }
  const offscreen = () =>
    t.evaluate(() =>
      Array.from(document.querySelectorAll('#tray button,#hud button'))
        .filter((el) => {
          const r = el.getBoundingClientRect()
          return (
            r.left < 0 ||
            r.top < 0 ||
            r.right > innerWidth + 1 ||
            r.bottom > innerHeight + 1 ||
            // The corner button may not grow over the first row of pegs, so
            // in the narrowest windows it stops a little short of 48 px.
            r.width < 48 ||
            r.height < (el.closest('#hud') ? 40 : 48)
          )
        })
        .map((el) => el.dataset.action),
    )
  // The page refits on its resize event, which lands a frame after the viewport changes.
  const resize = async (width, height) => {
    await t.setViewportSize({ width, height })
    await t.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
  }
  const stacked = () => t.evaluate(() => document.getElementById('box').classList.contains('stack'))
  await t.goto(url)
  await tap('dial')
  await tap('level-1')
  await tap('pick-rail')
  await tapAt(320, 416)
  assert.deepEqual(await offscreen(), [])
  await tap('run')
  await t.locator('#box[data-mode="won"]').waitFor()
  // In a narrow window the enlarged corner button leaves the first row of
  // pegs clear, so a click there places the toy.
  await tap('dial')
  await tap('level-4')
  await resize(673, 740)
  await tap('pick-drum')
  const room = await t.locator('#stage').boundingBox()
  await t.mouse.click(room.x + (room.width * 128) / 1440, room.y + (room.height * 96) / 728)
  assert.equal(await t.locator('#box').getAttribute('data-mode'), 'edit')
  const placed = await t.evaluate(
    () => JSON.parse(localStorage.getItem('omarchy-game:wake-up-pip-challenge:state')).work[4],
  )
  assert.ok(placed.some((p) => p.kind === 'drum' && !p.fixed && p.x === 128 && p.y === 96))
  // A finger on the same peg places the toy too.
  await tap('undo')
  await tap('pick-drum')
  await tapAt(128, 96)
  assert.equal(await t.locator('#box').getAttribute('data-mode'), 'edit')
  assert.ok(
    (
      await t.evaluate(
        () => JSON.parse(localStorage.getItem('omarchy-game:wake-up-pip-challenge:state')).work[4],
      )
    ).some((p) => p.kind === 'drum' && !p.fixed && p.x === 128 && p.y === 96),
  )
  await resize(840, 600)
  await tap('dial')
  await tap('level-8')
  await tap('hint')
  await t.locator('.clue').waitFor()
  await tap('pick-rail')
  await tapAt(672, 416)
  assert.deepEqual(await offscreen(), [])
  assert.ok(await stacked())
  // Half of a small laptop screen: the toy names stay readable and dialogs fit.
  await resize(673, 740)
  assert.deepEqual(await offscreen(), [])
  await tap('done')
  const label = await t.locator('[data-action="pick-fan"]').evaluate((el) => {
    const zoom = el.getBoundingClientRect().height / el.offsetHeight
    return parseFloat(getComputedStyle(el).fontSize) * zoom
  })
  assert.ok(label >= 12.5, 'toy label ' + label)
  // A message sits above the taller, stacked tray and never over its buttons.
  await tap('hint')
  await tap('hint')
  await t.locator('#message:not(:empty)').waitFor()
  const gap = await t.evaluate(
    () =>
      document.getElementById('tray').getBoundingClientRect().top -
      document.getElementById('message').getBoundingClientRect().bottom,
  )
  assert.ok(gap >= 0, 'message overlaps the tray by ' + -gap)
  await tap('pause')
  const fits = await t.locator('.panel').evaluate((el) => {
    const r = el.getBoundingClientRect()
    return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight
  })
  assert.ok(fits)
  await tap('close')
  // A window with the stage's own proportions has no spare room, so the tray stays in one row.
  await resize(1280, 720)
  assert.equal(await stacked(), false)
  assert.deepEqual(await offscreen(), [])
  assert.deepEqual(issues, [])
  console.log(
    'Turn contrast, close ports, focused unhook, feather, Tinker label, clue dismissal, turn and cancel, toaster guide, touch and tiled window all passed',
  )
} finally {
  await browser.close()
}
