// Rebuild the isolated comparison in a clean export. Never patch the checkout.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath, pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const dir = mkdtempSync(join(tmpdir(), 'pip-tea-'))
process.on('exit', () => rmSync(dir, { recursive: true, force: true }))
const root = fileURLToPath(new URL('../', import.meta.url))
const input = execFileSync(
  'git',
  [
    'archive',
    '233a898349833505574ba3ac043a115b1e0d8236',
    'src',
    'tools',
    'vendor',
    'THIRD_PARTY_NOTICES.md',
    'package.json',
  ],
  { cwd: root, maxBuffer: 4 * 1024 * 1024 },
)
execFileSync('tar', ['-xf', '-'], { cwd: dir, input })
execFileSync('git', ['apply', join(root, 'planning/tea-study.patch')], { cwd: dir })
export const studySource = (name) => import(pathToFileURL(join(dir, 'src', name + '.js')).href)
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  execFileSync(process.execPath, ['tools/build.js'], { cwd: dir })
  const read = (name) => readFileSync(join(dir, name), 'utf8')
  const template = read('index.html')
  const start = template.indexOf('const engine=document.createElement')
  assert.ok(start > 0)
  const three = read('vendor/three.min.js').replaceAll('</script', '<\\/script')
  const built = (template.slice(0, start) + 'startPip()\n</script>\n</body>\n</html>\n')
    .replace(
      '<script>\nasync function startPip()',
      () =>
        '<!--\n' +
        read('THIRD_PARTY_NOTICES.md') +
        '\n-->\n<script>' +
        three +
        '</script>\n<script>\nasync function startPip()',
    )
    .replace('<title>Wake Up, Pip!</title>', '<title>Wake Up, Pip! · A Breezy Tea Party</title>')
  assert.equal(
    createHash('sha256').update(built).digest('hex'),
    '3dc2d56acad94902318337312a1e3061bbccfbb5b23dc9d68aecc743756f8f10',
  )
  mkdirSync(join(root, 'studies'), { recursive: true })
  const output = join(root, 'studies/Breezy-Tea-Party.html')
  if (!process.argv.includes('--check')) writeFileSync(output, built)
  else assert.equal(readFileSync(output, 'utf8') === built, true)
  console.log('Study matches the reviewed offline build.')
}
