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
try {
  const p = await browser.newPage({ offline: true, viewport: { width: 1440, height: 860 } })
  p.setDefaultTimeout(7500)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const key = 'omarchy-game:wake-up-pip-challenge:state'
  const read = async () => JSON.parse(await p.evaluate((k) => localStorage.getItem(k), key))
  const click = (k) =>
    p
      .locator('[data-action="' + k + '"]')
      .first()
      .click()
  const press = (k) => p.keyboard.press(k)
  const mode = (k) => p.locator('#box[data-mode="' + k + '"]').waitFor()
  const load = async (data) => {
    await p.evaluate(([k, value]) => localStorage.setItem(k, value), [key, JSON.stringify(data)])
    await p.reload()
    await mode('title')
  }
  const all = blank()
  for (const s of routes) (all.wins[s[0]] ??= {})[s[1]] = design(s)
  all.work[1] = design([1, 'tickle', ['rail', 352, 384]])
  await p.goto(pathToFileURL(resolve('index.html')).href + '#host=kids')
  await load(all)
  await click('dial')
  await click('ending')
  assert.equal((await read()).ended, true)
  await click('dial')
  await click('level-1')
  await click('resume')
  assert.deepEqual((await read()).work[1], all.work[1])
  await click('dial')
  await click('level-1')
  await click('fresh')
  await click('undo')
  assert.deepEqual((await read()).work[1], all.work[1])
  await click('dial')
  for (const [n, route] of [
    [12, 'Sunshine'],
    [8, 'Cold drops'],
  ]) {
    await click('level-' + n)
    for (const label of [route, 'Cinnamon'])
      assert.equal(await p.getByRole('button', { name: 'Edit a copy of ' + label, exact: true }).count(), 1)
    if (n === 12) await click('close')
  }
  await click('copy-scent')
  assert.deepEqual((await read()).work[8], all.wins[8].scent)
  await click('speed')
  await click('run')
  await mode('won')
  await press('Space')
  assert.equal(await p.locator('[data-action="next"]').innerText(), 'Next')
  await press('p')
  await p.locator('[data-action="reduce"]').focus()
  await press('Enter')
  assert.equal(await p.evaluate(() => document.activeElement.dataset.action), 'reduce')
  await press('Escape')
  // A replay must never become the working layout without an explicit copy.
  const replay = async () => {
    await click('dial')
    await click('level-1')
    await click('replay-tickle')
    await mode('run')
  }
  const pauseReplay = async () => {
    await press('p')
    assert.equal(await p.locator('[data-action="reset"]').count(), 0)
    await press('Escape')
  }
  const moveRail = async (x, y) => {
    await p.mouse.click(x, y)
    await p.mouse.click(288, 384)
    assert.equal((await read()).work[1].at(-1).x, 288)
    await click('undo')
  }
  for (const draft of [true, false]) {
    const saved = structuredClone(all)
    if (!draft) delete saved.work[1]
    await load(saved)
    for (const keyboard of [true, false]) {
      await replay()
      await pauseReplay()
      if (keyboard) await press('Space')
      else await click('stop')
      await mode('edit')
      assert.deepEqual((await read()).work[1], saved.work[1])
    }
    if (draft) await moveRail(352, 384)
    else await moveRail(320, 416)
    await p.reload()
    await mode('title')
    assert.deepEqual((await read()).work[1], saved.work[1] || all.wins[1].tickle)
  }
  await load(all)
  await replay()
  await press('v')
  await mode('won')
  assert.equal(await p.locator('[data-action="stop"]').count(), 0)
  await pauseReplay()
  await press('Escape')
  assert.equal(await p.locator('[data-action="edit"]').innerText(), 'Edit a copy')
  await pauseReplay()
  await click('dial')
  await p.reload()
  await mode('title')
  assert.deepEqual((await read()).work[1], all.work[1])
  await replay()
  await press('v')
  await mode('won')
  await click('skip')
  await click('next')
  await mode('won')
  await click('edit')
  assert.deepEqual((await read()).work[1], all.wins[1].tickle)
  await click('undo')
  await press('p')
  await click('reset')
  await click('undo')
  await p.reload()
  await mode('title')
  assert.deepEqual((await read()).work[1], all.work[1])
  await replay()
  await press('v')
  await mode('won')
  // Hold a press across the automatic reveal, then release after the tap guard.
  await p.locator('[data-action="skip"]').hover()
  await p.mouse.down()
  await p.locator('[data-action="next"]').waitFor()
  await p.waitForTimeout(430)
  await p.mouse.up()
  await mode('won')
  await click('next')
  await mode('ending')
  assert.deepEqual((await read()).work[1], all.work[1])
  const damaged = structuredClone(all)
  damaged.work[1][0].x++
  await load(damaged)
  await press('m')
  const recovered = await read()
  assert.deepEqual(recovered.wins, all.wins)
  assert.equal(recovered.work[1], undefined)
  await click('pause')
  const download = p.waitForEvent('download')
  await click('original')
  const input = (await download).createReadStream()
  let text = ''
  for await (const chunk of await input) text += chunk.toString()
  assert.equal(text, JSON.stringify(damaged))
  const future = { ...all, rules: 999 }
  await load(future)
  await press('m')
  assert.equal(await p.evaluate((k) => localStorage.getItem(k + ':recovery'), key), JSON.stringify(future))
  await p.addInitScript(() => {
    const write = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key.includes(':recovery')) throw new DOMException('Full', 'QuotaExceededError')
      return write.call(this, key, value)
    }
  })
  await load(damaged)
  await press('m')
  assert.deepEqual(await read(), damaged)
  assert.deepEqual(errors, [])
  console.log(
    'Passed replay stops, guarded wins, draft resume and undo, both route controls, finale, focus, recovery and quota protection',
  )
} finally {
  await browser.close()
}
