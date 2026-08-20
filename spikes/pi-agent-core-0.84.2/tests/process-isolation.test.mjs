import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { resolve } from 'node:path'

const root = resolve(new URL('..', import.meta.url).pathname)
const worker = resolve(root, 'scripts/worker-probe.mjs')

function run(mode, { timeoutMs = 3_000, command = process.execPath, prefix = [] } = {}) {
  return new Promise((resolveRun, reject) => {
    const child = spawn(command, [...prefix, worker, mode], {
      cwd: root, detached: true, stdio: ['ignore', 'pipe', 'pipe'],
      env: { PATH: process.env.PATH, LANG: 'C.UTF-8', NODE_NO_WARNINGS: '1' },
    })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', chunk => { stdout += chunk })
    child.stderr.on('data', chunk => { stderr += chunk })
    const timer = setTimeout(() => {
      try { process.kill(-child.pid, 'SIGKILL') } catch {}
    }, timeoutMs)
    child.once('error', reject)
    child.once('exit', (code, signal) => {
      clearTimeout(timer)
      resolveRun({ code, signal, stdout, stderr, pid: child.pid })
    })
  })
}

function waitForLine(child) {
  return new Promise((resolveLine, reject) => {
    let buffer = ''
    child.stdout.on('data', chunk => {
      buffer += chunk
      const index = buffer.indexOf('\n')
      if (index >= 0) resolveLine(JSON.parse(buffer.slice(0, index)))
    })
    child.once('error', reject)
  })
}

function alive(pid) {
  try { process.kill(pid, 0); return true } catch { return false }
}

test('超时升级 SIGTERM 后 Worker 有明确终态', async () => {
  const child = spawn(process.execPath, [worker, 'hang'], {
    cwd: root, detached: true, stdio: ['ignore', 'pipe', 'pipe'],
    env: { PATH: process.env.PATH, LANG: 'C.UTF-8', NODE_NO_WARNINGS: '1' },
  })
  await waitForLine(child)
  process.kill(-child.pid, 'SIGTERM')
  const [code, signal] = await once(child, 'exit')
  assert.equal(code, 143)
  assert.equal(signal, null)
  assert.equal(alive(child.pid), false)
})

test('崩溃退出码不会被误判为成功', async () => {
  const result = await run('crash')
  assert.equal(result.code, 42)
  assert.equal(result.signal, null)
  assert.equal(JSON.parse(result.stdout.trim()).type, 'ready')
})

test('终止独立进程组后不留下子进程', async () => {
  const child = spawn(process.execPath, [worker, 'orphan'], {
    cwd: root, detached: true, stdio: ['ignore', 'pipe', 'pipe'],
    env: { PATH: process.env.PATH, LANG: 'C.UTF-8', NODE_NO_WARNINGS: '1' },
  })
  const ready = await waitForLine(child)
  process.kill(-child.pid, 'SIGKILL')
  await once(child, 'exit')
  await new Promise(resolveDelay => setTimeout(resolveDelay, 30))
  assert.equal(alive(child.pid), false)
  assert.equal(alive(ready.childPid), false)
})

test('stdout 非 JSON 污染可被协议层拒绝', async () => {
  const result = await run('pollute')
  const lines = result.stdout.trim().split('\n')
  assert.throws(() => lines.map(line => JSON.parse(line)))
})

test('macOS sandbox-exec 在 OS 层拒绝网络和敏感文件', {
  skip: process.platform !== 'darwin' || process.env.ALPHA_OS_SANDBOX_TEST !== '1',
}, async () => {
  const result = await run('sandbox', {
    command: '/usr/bin/sandbox-exec', prefix: ['-f', resolve(root, 'config/macos-spike.sb'), process.execPath],
  })
  assert.equal(result.code, 0, result.stderr)
  assert.deepEqual(JSON.parse(result.stdout.trim()), { type: 'sandbox', fileDenied: true, networkDenied: true })
})
