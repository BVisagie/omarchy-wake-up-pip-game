import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { boards, hookPoint, outlet, angles } from '../src/boards.js'
import { solutions, arrange } from './examples.js'
const path = resolve('.artifacts')
mkdirSync(path, { recursive: true })
const url = process.env.PIP_URL || pathToFileURL(resolve('index.html')).href + '#host=kids'
const browser = await chromium.launch({
  executablePath: process.env.PIP_CHROMIUM || chromium.executablePath(),
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 860 }, offline: true })
  p.setDefaultTimeout(7500)
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e)
  })
  p.on('request', (req) => {
    if (/^https?:/.test(req.url())) errors.push('External URL ' + req.url())
  })
  const press = (key) => p.keyboard.press(key)
  const click = (key) =>
    p
      .locator('[data-action="' + key + '"]')
      .first()
      .click()
  const at = (...args) => p.mouse.click(...args)
  const mode = (k) => p.locator('#box[data-mode="' + k + '"]').waitFor()
  const capture = (name) => p.screenshot({ path: path + '/' + name + '.png' })
  const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('omarchy-game:wake-up-pip:state')))
  await p.goto(url)
  await mode('title')
  await capture('opening')
  await click('dial')
  for (const test of solutions) {
    const [n, event, ...items] = test,
      b = boards[n - 1],
      l = arrange(test)
    await click('level-' + n)
    if (await p.locator('[data-action="fresh"]').count()) await click('fresh')
    if (n === 1) await click('speed')
    for (const [kind, x, y, a = 0] of items) {
      const on = b.set.find((v) => v.kind === kind && (v.move || v.rotate))
      if (on?.rotate) {
        let turns = (a - on.a + 8) % 8
        while (turns--) await at(on.x, on.y)
        continue
      }
      if (on) await at(on.x, on.y)
      else await click('pick-' + kind)
      if (kind === 'cord') {
        await at(...outlet(l.find((v) => v.kind === x)))
        await at(...hookPoint(b, y))
      } else {
        await at(x, y)
        if (!on) {
          const placed = (await read()).work[n].at(-1)
          assert.equal(placed.kind, kind)
          const stops = angles(placed).length
          const turns = (a - placed.a + stops) % stops
          for (let i = 0; i < turns; i++) await click('turn')
        }
      }
    }
    await capture(n + event + '-ready')
    await click('run')
    await p.waitForTimeout(540)
    await capture(n + event + '-run')
    await mode('won')
    await p.waitForTimeout(1700)
    await capture(n + event + '-won')
    assert.ok((await read()).wins[n][event])
    console.log(n, event, 'ok')
    await p.locator('[data-action="next"]').waitFor()
    if (n === 12 && event === 'light') {
      await click('next')
      await mode('ending')
      await p.waitForTimeout(2400)
      await capture('ending')
    }
    await click('dial')
  }
  await capture('completed')
  await click('level-1')
  await click('sandbox')
  await click('pick-rail')
  await at(544, 256)
  await press('z')
  await press('y')
  await capture('tinker')
  const progress = await read()
  assert.equal(progress.inventions[1].length, progress.wins[1].tickle.length + 1)
  await p.reload()
  await click('dial')
  await click('level-1')
  await click('replay-tickle')
  await mode('won')
  assert.deepEqual((await read()).wins, progress.wins)
  await p.goto(url + '&seed=14')
  await p.reload()
  await press('Space')
  await press('Enter')
  await press('Enter')
  await press('Space')
  await mode('won')
  assert.deepEqual(await read(), progress)
  assert.deepEqual(errors, [])
  console.log('Offline campaign, sandbox, recall and isolated seed passed')
} finally {
  await browser.close()
}
