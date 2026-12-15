import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'
import { controls } from './key-helpers.js'
import { blank } from '../src/save.js'
import { routes, design } from './examples.js'

const browser = await chromium.launch({
  executablePath: process.env.PIP_CHROMIUM || chromium.executablePath(),
  args: ['--enable-unsafe-swiftshader'],
})
const p = await browser.newPage({
  offline: true,
  viewport: { width: 1280, height: 720 },
  reducedMotion: 'reduce',
})
p.setDefaultTimeout(7500)
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
const { press, move, activate, check } = controls(p)
const state = () => p.evaluate(() => ({ ...localStorage }))
// A save left by the retired Classic campaign must never be read or changed. It is
// complete and valid apart from its campaign name, so only that name refuses it.
const classic = 'omarchy-game:wake-up-pip:state',
  key = 'omarchy-game:wake-up-pip-challenge:state'
const retired = JSON.stringify({ ...blank(), edition: 'classic', wins: { 1: { tickle: design(routes[0]) } } })
const save = async () => JSON.parse((await state())[key])
const btn = (k) => p.locator('[data-action="' + k + '"]').first()
const dial = async (n) => {
  await activate('dial')
  await activate('level-' + n)
  await check('edit')
}
const play = async (n, event) => {
  await press('Space')
  await check('won')
  await press('Space')
  assert.ok((await save()).wins[n][event])
  console.log('Keyboard', n, event)
}
try {
  await p.goto(pathToFileURL('index.html').href + '#host=kids')
  await p.evaluate(([k, v]) => localStorage.setItem(k, v), [classic, retired])
  await p.reload()
  await check('title')
  assert.equal((await state())[key], undefined)
  await dial(3)
  await press('v')
  await press('m')
  await activate('pick-light')
  await move(-4, -8)
  await press('Enter')
  await activate('swap')
  assert.equal((await save()).work[3].at(-1).kind, 'heavy')
  await press('z')
  assert.equal((await save()).work[3].at(-1).kind, 'light')
  await press('y')
  await activate('pick-rail')
  await move(4, 6)
  await press('f')
  await press('Enter')
  await play(3, 'breeze')
  await dial(7)
  for (let i = 0; i < 3; i++) await activate('hint')
  await p.locator('.suggested').waitFor()
  await press('Space')
  await press('Space')
  await activate('pick-rail')
  await press('Escape')
  await activate('hint')
  await press('ArrowRight')
  await press('Enter')
  await p.locator('#example-pieces').waitFor()
  assert.match(await p.locator('.clue').innerText(), /Blow first/)
  // The example stays up while a toy is carried. Escape clears both together.
  await activate('pick-rail')
  await btn('cancel').waitFor()
  assert.equal(await p.locator('#example-pieces').count(), 1)
  await press('Escape')
  await p.locator('#example-pieces').waitFor({ state: 'detached' })
  assert.equal(await btn('cancel').count(), 0)
  await activate('hint')
  assert.match(await p.locator('.idea.gold').innerText(), /Blow first/)
  await press('Escape')
  await dial(8)
  await move(-7, -8)
  await press('Enter')
  await move(6, 0)
  await press('Enter')
  assert.equal((await save()).work[8][0].x, 608)
  await press('z')
  assert.equal((await save()).work[8][0].x, 96)
  await press('y')
  await press('Tab')
  await press('Enter')
  await move(-1, 0)
  await press('Escape')
  assert.equal((await save()).work[8][0].x, 608)
  await press('Tab')
  await press('Enter')
  await move(-2, 0)
  await press('Enter')
  assert.equal((await save()).work[8][0].x, 224)
  await activate('pick-fan')
  await move(-3, 6)
  await press('f')
  await press('Enter')
  await play(8, 'cold')
  await dial(9)
  await move(4, -3)
  await press('Enter')
  await move(0, 7)
  await press('Enter')
  await activate('pick-mirror')
  await move(8, -1)
  await press('f')
  await press('Enter')
  await play(9, 'light')
  await activate('tinker')
  await move(4, 4)
  await press('Enter')
  await move(1, 0)
  await press('Enter')
  const invention = (await save()).inventions[9]
  assert.equal(invention[0].x, 480)
  assert.equal(invention[1].from, invention[0].id)
  await dial(10)
  await activate('pick-fan')
  await move(-4, -3)
  await press('f')
  await press('f')
  await press('Enter')
  await press('Escape')
  await activate('pick-wheel')
  await move(8, 0)
  await press('Enter')
  await activate('pick-cord')
  await press('Enter')
  await press('Enter')
  await play(10, 'light')
  await dial(11)
  await activate('pick-seesaw')
  await move(21, -3)
  await press('Enter')
  await activate('pick-cord')
  await press('Enter')
  await press('Enter')
  await activate('pick-fan')
  await move(-21, 5)
  await press('f')
  await press('f')
  await press('Enter')
  await play(11, 'breeze')
  await p.reload()
  await check('title')
  assert.deepEqual((await save()).inventions[9], invention)
  await press('p')
  const download = p.waitForEvent('download')
  await btn('backup').click()
  assert.equal((await download).suggestedFilename(), 'pip-challenge-mornings.json')
  const file = await (await download).path()
  const copy = JSON.parse(readFileSync(file, 'utf8'))
  assert.deepEqual(copy, await save())
  await p
    .locator('#file')
    .setInputFiles({ name: 'pip.json', mimeType: 'application/json', buffer: Buffer.from(retired) })
  await p.getByText('This backup is from another version of Pip.').waitFor()
  assert.equal(await btn('confirm').count(), 0)
  await press('m')
  await p.locator('#file').setInputFiles(file)
  await btn('confirm').click()
  await check('dial')
  assert.deepEqual(copy, await save())
  assert.equal((await state())[classic], retired)
  // The first press starts the sound, even on the sound button. Later ones mute it.
  const sound = async (first, presses, state = 'running') => {
    const context = await browser.newContext({ offline: true })
    try {
      const q = await context.newPage()
      q.on('pageerror', (e) => errors.push(e.message))
      await q.addInitScript(() => {
        const Real = AudioContext
        globalThis.AudioContext = class extends Real {
          constructor(options) {
            super(options)
            globalThis.player = this
          }
        }
      })
      await q.goto(pathToFileURL('index.html').href + '#host=kids')
      await q.locator('#box[data-mode="title"]').waitFor()
      await first(q)
      await q.waitForFunction((state) => globalThis.player?.state === state, state)
      for (const [i, label] of presses.entries()) {
        if (i) await q.keyboard.press('m')
        await q.locator(`[data-action="mute"][aria-label="${label}"]`).waitFor({ timeout: 2000 })
      }
    } finally {
      await context.close()
    }
  }
  const on = 'Mute · M',
    off = 'Sound on · M'
  await sound((q) => q.locator('[data-action="mute"]').click(), [on, off, on])
  await sound((q) => q.keyboard.press('m'), [on, off, on])
  await sound((q) => q.mouse.click(700, 500), [on, off, on])
  await sound((q) => q.keyboard.press('Tab'), [on, off, on])
  // Sound waits while a dialog is open, so there the button only changes the setting.
  await sound((q) => q.locator('[data-action="pause"]').click(), [on, off, on], 'suspended')
  assert.deepEqual(errors, [])
  console.log('Keyboard building, clues, undo, Tinker and backups passed; the retired save was left alone')
} catch (e) {
  console.error(
    await p.locator('#tray').innerText(),
    await p.locator('button.focus').allTextContents(),
    errors,
  )
  await p.screenshot({ path: '.artifacts/controls-error.png' })
  throw e
} finally {
  await browser.close()
}
