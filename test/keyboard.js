import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { boards, angles, hooks, sources, snap } from '../src/boards.js'
import { routes, design } from './examples.js'
import { controls } from './key-helpers.js'

// Builds and wins every example and mixed route with the keyboard alone.
const dir = resolve('.artifacts/keyboard')
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.PIP_CHROMIUM || chromium.executablePath(),
  args: ['--enable-unsafe-swiftshader'],
})
const p = await browser.newPage({ offline: true, viewport: { width: 1024, height: 650 } })
p.setDefaultTimeout(7500)
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
const { press, move, activate, check } = controls(p)
const save = () =>
  p.evaluate(() => JSON.parse(localStorage.getItem('omarchy-game:wake-up-pip-challenge:state')))
const label = { tickle: 'Tickle', breeze: 'Breeze', light: 'Sunshine', scent: 'Cinnamon', cold: 'Cold drops' }
// Dialog buttons take real focus; Tab walks them in order.
async function choose(action) {
  for (let i = 0; i < 12; i++) {
    if ((await p.evaluate(() => document.activeElement?.dataset.action)) === action) return press('Enter')
    await press('Tab')
  }
  throw Error('Could not reach ' + action)
}
// The board zone is the only one without a focused button while nothing is held.
async function board() {
  for (let i = 0; i < 4; i++) {
    if (!(await p.locator('button.focus').count())) return
    await press('Tab')
  }
  throw Error('Could not reach the board')
}
let pointer
async function aim(x, y) {
  await move((snap(x) - snap(pointer[0])) / 32, (snap(y) - snap(pointer[1])) / 32)
  pointer = [x, y]
}
try {
  await p.goto(pathToFileURL(resolve('index.html')).href + '#host=kids')
  await check('title')
  await press('m')
  for (const [i, route] of routes.entries()) {
    const [n, event, ...items] = route,
      b = boards[n - 1]
    await activate('dial')
    await check('dial')
    await activate('level-' + n)
    if (await p.locator('[role="dialog"]').count()) await choose('fresh')
    await check('edit')
    pointer = [320, 416]
    for (const [j, [kind, x, y, a = 0]] of items.entries()) {
      const fixture = b.set.find((v) => v.kind === kind && (v.move || v.rotate))
      if (kind === 'cord') {
        const before = design([n, event, ...items.slice(0, j)])
        const from = before.filter((v) => sources.includes(v.kind) && !before.some((c) => c.from === v.id))
        await activate('pick-cord')
        await move(from.findIndex((v) => v.kind === x), 0)
        await press('Enter')
        await move(hooks(b).indexOf(y), 0)
        await press('Enter')
        continue
      }
      if (fixture?.rotate) {
        await board()
        await aim(fixture.x, fixture.y)
        const stops = angles(fixture).length
        for (let t = 0; t < (a - fixture.a + stops) % stops; t++) await press('Enter')
        if (await p.locator('[data-action="done"]').count()) await press('Escape')
        continue
      }
      if (fixture) {
        await board()
        await aim(fixture.x, fixture.y)
        await press('Enter')
        if (b.orangeStops && kind === 'orange')
          await move(b.orangeStops.indexOf(x) - b.orangeStops.indexOf(fixture.x), 0)
        else await aim(x, y)
        pointer = [x, y]
      } else {
        await activate('pick-' + kind)
        await aim(x, y)
      }
      await press('Enter')
      const placed = (await save()).work[n].find((v) => v.kind === kind && (v.move || !v.fixed))
      assert.deepEqual([placed.x, placed.y], [x, y], 'place ' + kind + ' on ' + n)
      const stops = angles(placed).length
      for (let t = 0; t < (a - placed.a + stops) % stops; t++) await press('f')
      // A placed toy stays selected with its actions in the tray. Focus starts on the first
      // action, Right walks to Done, and Done hands focus back to the toy's tray slot.
      if (await p.locator('[data-action="done"]').count()) {
        const focused = () => p.locator('button.focus').getAttribute('data-action')
        assert.ok(['turn', 'swap'].includes(await focused()), n + ' ' + kind)
        for (let k = 0; k < 4 && (await focused()) !== 'done'; k++) await press('ArrowRight')
        assert.equal(await focused(), 'done', n + ' ' + kind)
        await press('Enter')
        if (await p.locator('[data-action="pick-' + kind + '"]:not([disabled])').count())
          assert.equal(await focused(), 'pick-' + kind, n + ' ' + kind)
      }
    }
    const name = String(i).padStart(2, '0') + '-' + n + '-' + event
    await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 80 })
    await press('Space')
    await check('run')
    await press('Escape')
    await p.locator('[role="dialog"]').waitFor()
    await press('Escape')
    await check('won')
    await press('Space')
    assert.ok((await p.locator('.success').innerText()).includes(label[event]), name)
    assert.ok((await save()).wins[n][event], name)
    console.log('Keyboard', name)
    if (n === 12 && !(await save()).ended) {
      await press('Space')
      await check('ending')
      await press('Space')
      await check('dial')
      await press('Escape')
      await check('title')
    }
  }
  assert.deepEqual(errors, [])
  console.log('Every route was built and won with the keyboard')
} catch (e) {
  console.error(await p.locator('button.focus').allTextContents(), errors)
  await p.screenshot({ path: dir + '/error.png' })
  throw e
} finally {
  await browser.close()
}
