import { controls } from './key-helpers.js'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({
  executablePath: process.env.PIP_CHROMIUM || chromium.executablePath(),
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1024, height: 650 } })
  p.setDefaultTimeout(7500)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const { press, move, activate, check } = controls(p)
  const trial = process.argv.includes('--trial')
  if (trial) await p.emulateMedia({ reducedMotion: 'reduce' })
  for (const [n, event] of [
    ...(trial
      ? [
          [1, 'tickle'],
          [6, 'breeze'],
        ]
      : []),
    [8, 'cold'],
    [8, 'scent'],
    [12, 'light'],
    [12, 'scent'],
  ]) {
    await p.goto(pathToFileURL(resolve(trial ? 'prototype.html' : 'index.html')).href + '#seed=' + n + event)
    await p.reload()
    await check('title')
    await activate('dial')
    await activate('level-' + n)
    await press('m')
    await press('v')
    await activate(event === 'light' ? 'pick-wheel' : 'pick-rail')
    if (n === 6) await move(0, -3)
    else if (event === 'cold') await move(10, 0)
    else if (event === 'light') await move(8, 5)
    else if (n !== 1) await move(0, n === 8 ? -4 : -3)
    if (n >= 8 && event !== 'light') await press('f')
    await press('Enter')
    if (trial && n !== 12) {
      assert.equal(await p.locator('button.focus').getAttribute('data-action'), 'turn')
      await press('ArrowRight')
      await press('ArrowRight')
      assert.equal(await p.locator('button.focus').getAttribute('data-action'), 'done')
      await press('Enter')
    }
    if (n === 6) {
      await activate('pick-toaster')
      await move(12, 5)
      await press('Enter')
      assert.equal(await p.locator('button.focus').getAttribute('data-action'), 'pick-drum')
    }
    if (n >= 8 && event !== 'cold') {
      await activate('pick-cord')
      if (event === 'light' || n === 8) await press('ArrowRight')
      await press('Enter')
      if (event === 'scent' && n === 12) await press('ArrowRight')
      await press('Enter')
      if (n === 8) {
        await activate('pick-fan')
        await move(-6, 8)
        await press('Enter')
      } else {
        await press('Tab')
        await press('Tab')
        if (event === 'light') await move(4, -2)
        else await move(3, 7)
        await press('Enter')
        if (event === 'scent') await press('f')
      }
    }
    await press('Space')
    await check('run')
    await press('Escape')
    await p.locator('[role="dialog"]').waitFor()
    await press('Escape')
    await check('won')
    const label = await p.locator('.success').innerText()
    assert.ok(
      label.includes(
        { tickle: 'Tickle', breeze: 'Breeze', light: 'Sunshine', scent: 'Cinnamon', cold: 'Cold drops' }[
          event
        ],
      ),
    )
    console.log('Keyboard', n, event, 'ok')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
