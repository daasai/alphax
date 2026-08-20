import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

test('正常关闭、运行中取消、崩溃重启与 stdout 纯净性均通过', async () => {
  const { stdout, stderr } = await execFileAsync(process.execPath, [new URL('../src/lifecycle-probe.mjs', import.meta.url).pathname], {
    cwd: new URL('../', import.meta.url), timeout: 20_000,
    env: { PATH: process.env.PATH, LANG: 'C.UTF-8', NODE_NO_WARNINGS: '1' },
  })
  assert.equal(stderr, '')
  const report = JSON.parse(stdout)
  assert.equal(report.passed, true)
  assert.equal(report.wireCancelAvailable, false)
  assert.equal(report.timeoutCancellation.orphanPids.length, 0)
  assert.equal(report.toolTimeoutCancellation.orphanPids.length, 0)
  assert.equal(report.stdinEof.exitObserved, true)
  assert.equal(report.sigterm.exitObserved, true)
  assert.equal(report.stdoutPurity.pollutionDenied, true)
})
