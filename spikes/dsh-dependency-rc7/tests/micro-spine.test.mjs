import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { readFile } from 'node:fs/promises'

const execFileAsync = promisify(execFile)
const root = new URL('../', import.meta.url)

test('micro-spine 只注册允许服务和一个金融工具', async () => {
  const { stdout, stderr } = await execFileAsync(process.execPath, [new URL('../src/service-probe.mjs', import.meta.url).pathname], {
    cwd: root,
    timeout: 5_000,
    env: { PATH: process.env.PATH, LANG: 'C.UTF-8', NODE_NO_WARNINGS: '1' },
  })
  assert.equal(stderr, '')
  const report = JSON.parse(stdout)
  assert.equal(Object.values(report.allowed).every(Boolean), true)
  assert.equal(Object.values(report.forbidden).every(value => value === false), true)
  assert.deepEqual(report.modelVisibleTools, ['alpha_lookup'])
})

test('真实 rc.7 JSON-RPC Server 完成一次确定性工具闭环', async () => {
  const { stderr } = await execFileAsync(process.execPath, [new URL('../src/client-probe.mjs', import.meta.url).pathname], {
    cwd: root,
    timeout: 10_000,
    env: { PATH: process.env.PATH, LANG: 'C.UTF-8', NODE_NO_WARNINGS: '1' },
  })
  assert.equal(stderr, '')
  const report = JSON.parse(await readFile(new URL('../evidence/protocol-matrix.json', import.meta.url), 'utf8'))
  assert.equal(report.initialized.serverInfo.name, 'deepseek-harness-sdk-runtime')
  assert.equal(report.initialized.serverInfo.version, '0.0.1')
  assert.equal(report.completed, true)
  assert.deepEqual(report.toolCalls.map(call => call.name), ['alpha_lookup'])
  assert.equal(report.toolResults, 1)
})
