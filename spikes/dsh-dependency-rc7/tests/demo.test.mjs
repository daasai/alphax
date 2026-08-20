import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

test('离线 Demo Agent 可以通过单条命令直接体验', async () => {
  const { stdout, stderr } = await execFileAsync(process.execPath, [new URL('../src/demo-agent.mjs', import.meta.url).pathname, '--once', '缺少持仓结构时请自主补证'], {
    cwd: new URL('../', import.meta.url), timeout: 15_000,
    env: { PATH: process.env.PATH, LANG: 'C.UTF-8', NODE_NO_WARNINGS: '1' },
  })
  assert.equal(stderr, '')
  assert.match(stdout, /offline-missing-evidence/)
  assert.match(stdout, /alpha_primary/)
  assert.match(stdout, /alpha_supplement/)
  assert.match(stdout, /已自主补证后停止/)
})
