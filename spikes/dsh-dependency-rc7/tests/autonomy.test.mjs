import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { readFile } from 'node:fs/promises'

const execFileAsync = promisify(execFile)
const root = new URL('../', import.meta.url)

test('补证、改参重试、充分即停三类 Agent 路径全部通过', async () => {
  await execFileAsync(process.execPath, [new URL('../src/autonomy-probe.mjs', import.meta.url).pathname], {
    cwd: root, timeout: 30_000, env: { PATH: process.env.PATH, LANG: 'C.UTF-8', NODE_NO_WARNINGS: '1' },
  })
  const report = JSON.parse(await readFile(new URL('../evidence/autonomy-report.json', import.meta.url), 'utf8'))
  assert.equal(report.passed, true)
  assert.deepEqual(report.cases.map(item => item.actual), [
    ['alpha_primary', 'alpha_supplement'], ['alpha_search', 'alpha_search'], ['alpha_lookup'],
  ])
})
