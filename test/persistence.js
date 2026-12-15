// Run from a fresh browser profile. Replace only the staged copy during the upgrade check.
import { chromium } from 'playwright-core'
import { mkdtempSync, cpSync, rmSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const dir = mkdtempSync(join(tmpdir(), 'pip-playtest-'))
const page = join(dir, 'index.html')
const backup = join(dir, 'pip.json')
cpSync('index.html', page)
async function session(check, revision = '180') {
  const c = await chromium.launchPersistentContext(join(dir, 'profile'), {
    executablePath: process.env.PIP_CHROMIUM || chromium.executablePath(),
    viewport: { width: 1440, height: 860 },
    offline: true,
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const p = c.pages()[0]
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const cmd = (k) =>
      p
        .locator('[data-action="' + k + '"]')
        .first()
        .click({ timeout: 5000 })
    const save = () => p.evaluate(() => JSON.parse(localStorage.getItem('omarchy-game:wake-up-pip-challenge:state')))
    const key = (k) => p.keyboard.press(k)
    await p.goto(pathToFileURL(page).href + '#host=kids')
    await p.locator('#box[data-mode="title"]').waitFor()
    assert.equal(await p.evaluate(() => window.THREE?.REVISION ?? null), revision)
    await check(p, cmd, save, key)
    assert.deepEqual(errors, [])
  } finally {
    await c.close()
  }
}
try {
  await session(async (p, cmd, save, key) => {
    await cmd('continue')
    await p.locator('#box[data-mode="edit"]').waitFor()
    await p.mouse.move(78, 795)
    await p.mouse.down()
    await p.mouse.move(320, 416, { steps: 10 })
    await p.mouse.up()
    assert.equal((await save()).work[1].length, 4)
    await p.mouse.click(320, 416)
    await p.mouse.click(32, 32)
    await key('Escape')
    assert.equal((await save()).work[1].at(-1).x, 320)
    await cmd('dial')
    await cmd('level-11')
    await cmd('pick-seesaw')
    await p.mouse.click(992, 320)
    await cmd('pick-cord')
    await p.mouse.click(872, 298)
    await p.mouse.click(1120, 449)
    await cmd('pick-fan')
    await p.mouse.click(320, 480)
    await cmd('turn')
    await cmd('turn')
    await cmd('done')
    await p.mouse.click(992, 320)
    await p.mouse.click(960, 320)
    const linked = (await save()).work[11]
    const lever = linked.find((v) => v.kind === 'seesaw')
    assert.equal(linked.find((v) => v.kind === 'cord').from, lever.id)
    assert.equal(lever.x, 960)
    // Picking the lever up and pressing Delete returns it with its cord and leaves the fan.
    await p.mouse.click(960, 320)
    await key('Delete')
    assert.deepEqual(
      (await save()).work[11].map((v) => v.kind),
      ['fan'],
    )
    await key('z')
    assert.deepEqual((await save()).work[11], linked)
    await cmd('pause')
    const { version } = JSON.parse(readFileSync('manifest.json', 'utf8'))
    assert.equal(await p.locator('#overlay .version').innerText(), 'Version ' + version)
    const download = p.waitForEvent('download')
    await cmd('backup')
    await (await download).saveAs(backup)
    await cmd('reset')
    assert.deepEqual((await save()).work[11], [])
    await cmd('pause')
    await p.locator('#file').setInputFiles(backup)
    await cmd('confirm')
    assert.deepEqual((await save()).work[11], linked)
  })
  writeFileSync(page + '.new', readFileSync('index.html', 'utf8') + '\n<!-- Updated page -->')
  renameSync(page + '.new', page)
  await session(async (p, cmd, save) => {
    assert.deepEqual(await save(), JSON.parse(readFileSync(backup, 'utf8')))
    await cmd('continue')
    await cmd('run')
    await p.locator('#box[data-mode="won"]').waitFor({ timeout: 6500 })
  })
  // The game still plays when Omarchy's copy of Three.js is missing.
  const engine = '/usr/share/omarchy/default/games/vibes/three.min.js'
  const html = readFileSync('index.html', 'utf8')
  assert(html.includes(engine))
  writeFileSync(page, html.replace(engine, '/missing/three.min.js'))
  await session(async (p, cmd) => {
    await cmd('continue')
    await cmd('run')
    await p.locator('#box[data-mode="won"]').waitFor({ timeout: 6500 })
  }, null)
  console.log(
    'Offline drag, invalid drop, cord move, removal, undo, backup, relaunch, page replacement and play without Three.js passed',
  )
} finally {
  rmSync(dir, { recursive: true, force: true })
}
