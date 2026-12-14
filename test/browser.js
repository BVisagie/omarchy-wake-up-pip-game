import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { boards, angles, hookPoint, outlet } from '../src/boards.js'
import { routes, design } from './examples.js'
const dir = resolve('.artifacts/browser')
mkdirSync(dir, { recursive: true })
const url = process.env.PIP_URL || pathToFileURL(resolve('index.html')).href + '#host=kids'
const app = await chromium.launch({
  executablePath: process.env.PIP_CHROMIUM || chromium.executablePath(),
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
const page = await app.newPage({ offline: true, viewport: { width: 1280, height: 720 } })
page.setDefaultTimeout(7500)
page.on('pageerror', (e) => {
  errors.push(e.message)
  console.error(e)
})
page.on('request', (r) => {
  if (/^https?:/.test(r.url())) errors.push('External URL ' + r.url())
})
page.on('requestfailed', (r) => errors.push(r.url()))
const btn = (k) => page.locator('[data-action="' + k + '"]').first()
const click = (k) => btn(k).click()
const mode = (k) => page.locator('#box[data-mode="' + k + '"]').waitFor()
const key = (k) => page.keyboard.press(k)
const progress = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem('omarchy-game:wake-up-pip-challenge:state')))
// Every tray and HUD button stays on screen and large enough for small hands.
const shot = async (n) => {
  await page.waitForTimeout(70)
  await page.screenshot({ path: dir + '/' + n + '.jpg', quality: 90 })
  const bad = await page.evaluate(() =>
    Array.from(document.querySelectorAll('#tray button,#hud button'))
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return (
          r.x < 0 ||
          r.y < 0 ||
          r.bottom > innerHeight + 1 ||
          r.right > innerWidth + 1 ||
          r.width < 48 ||
          r.height < 48
        )
      })
      .map((el) => [el.dataset.action, el.getBoundingClientRect().toJSON()]),
  )
  assert.deepEqual(bad, [], n)
}
try {
  await page.goto(url)
  await mode('title')
  // Both ears follow the head when Pip sits up.
  assert.ok(await page.locator('[data-act="otherEar"]').getAttribute('transform'))
  await shot('title')
  await click('dial')
  const stage = await page.locator('#stage').boundingBox()
  const at = (x, y) =>
    page.mouse.click(stage.x + (stage.width * x) / 1440, stage.y + (stage.height * y) / 728)
  let finale = false
  for (const [i, t] of routes.entries()) {
    const [n, event, ...items] = t,
      b = boards[n - 1],
      layout = design(t)
    await click('level-' + n)
    if (await btn('fresh').count()) await click('fresh')
    if (n === 1) await click('speed')
    if (n === 7 && items[0][1] === 352) {
      await click('hint')
      await page.locator('#look-here').waitFor()
      await click('hint')
      await click('hint')
      assert.equal(await page.locator('#example-pieces').count(), 0)
      await click('run')
      await click('stop')
      await click('hint')
      await click('example-1')
      await page.locator('#example-pieces').waitFor()
      await shot('second-example')
      await key('Escape')
      assert.equal(await page.locator('.clue').count(), 0)
    }
    for (const [kind, x, y, a = 0] of items) {
      const fixture = b.set.find((p) => p.kind === kind && (p.move || p.rotate))
      if (fixture?.rotate) {
        for (let turn = 0; turn < (a - fixture.a + angles(fixture).length) % angles(fixture).length; turn++)
          await at(fixture.x, fixture.y)
        if (await btn('done').count()) await click('done')
        continue
      }
      if (fixture) await at(fixture.x, fixture.y)
      else await click('pick-' + kind)
      if (kind === 'cord') {
        await at(...outlet(layout.find((p) => p.kind === x)))
        await at(...hookPoint(b, y))
      } else {
        await at(x, y)
        const p = (await progress()).work[n].find((q) => q.kind === kind && (q.move || !q.fixed))
        assert.ok(p, 'place ' + kind + ' on ' + n)
        const turns = (a - p.a + angles(p).length) % angles(p).length
        for (let j = 0; j < turns; j++) await click('turn')
        if (n === 3 && kind === 'heavy') {
          await click('swap')
          assert.equal((await progress()).work[3].at(-1).kind, 'light')
          await click('undo')
          assert.equal((await progress()).work[3].at(-1).kind, 'heavy')
        }
      }
      if (await btn('done').count()) await click('done')
    }
    const name = String(i).padStart(2, '0') + '-' + n + '-' + event
    await shot(name)
    await click('run')
    await page.waitForTimeout(570)
    await shot(name + '-run')
    await mode('won')
    await key('Space')
    assert.ok((await progress()).wins[n][event], name)
    console.log('won', name)
    if (n === 12 && !finale) {
      finale = true
      await click('next')
      await mode('ending')
      await btn('another').waitFor()
      // Pip's drawing of the player's own Morning 12 machine is on the wall.
      await page.locator('#keepsake[opacity="1"]').waitFor()
      assert.ok((await page.locator('#keepsake path[stroke-dasharray]').count()) > 0)
      await shot('ending')
    }
    await click('dial')
  }
  const saved = await progress()
  assert.ok(saved.ended)
  assert.equal(Object.keys(saved.wins).length, 12)
  await shot('completed')
  // Tinker keeps its own invention and leaves the stamps alone.
  await click('level-1')
  await click('sandbox')
  await click('pick-rail')
  await at(544, 256)
  await key('z')
  await key('y')
  await shot('tinker')
  const tinkered = await progress()
  assert.equal(tinkered.inventions[1].length, tinkered.wins[1].tickle.length + 1)
  assert.deepEqual(tinkered.wins, saved.wins)
  // A saved machine replays after a reload without changing the wins.
  await page.reload()
  await click('dial')
  await click('level-8')
  await click('replay-cold')
  await mode('won')
  assert.deepEqual((await progress()).wins, saved.wins)
  // A seeded round plays without writing to the saved progress.
  await page.goto(url + '&seed=14')
  await page.reload()
  await mode('title')
  await click('dial')
  await click('level-1')
  if (await btn('fresh').count()) await click('fresh')
  await click('pick-rail')
  await at(320, 416)
  await click('run')
  await mode('won')
  assert.deepEqual(await progress(), tinkered)
  assert.deepEqual(errors, [])
  console.log('Offline campaign, finale, Tinker, recall and isolated seed passed')
} catch (e) {
  await page.screenshot({ path: dir + '/error.png' })
  throw e
} finally {
  await app.close()
}
