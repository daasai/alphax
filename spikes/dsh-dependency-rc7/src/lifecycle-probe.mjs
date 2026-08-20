import { spawn, execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { HarnessClient } from '@deepseek-ai/dsh-sdk-client'
import { buildChildEnv } from './child-env.mjs'
import { assertJsonRpcStdoutLine } from './strict-jsonrpc-guard.mjs'

const execFileAsync = promisify(execFile)
const root = resolve(new URL('..', import.meta.url).pathname)
const runtime = resolve(root, 'src/runtime-entry.mjs')
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

function client(scenario = 'default') {
  return new HarnessClient({
    command: process.execPath, args: [runtime], cwd: root,
    env: buildChildEnv(process.env, { scenario }), requestTimeoutMs: 3_000,
    shutdownTimeoutMs: 500, disposeEofGraceMs: 300, disposeGraceMs: 500,
  })
}

async function isAlive(pid) {
  try { process.kill(pid, 0); return true } catch { return false }
}

async function descendants(pid) {
  const { stdout } = await execFileAsync('/bin/ps', ['-axo', 'pid=,ppid=,command='])
  return stdout.split('\n').map(line => line.trim().split(/\s+/, 3)).filter(parts => Number(parts[1]) === pid).map(parts => Number(parts[0]))
}

function waitForExit(child, timeoutMs = 2_000) {
  return Promise.race([
    new Promise(resolveExit => child.once('exit', (code, signal) => resolveExit({ code, signal }))),
    new Promise((_, reject) => setTimeout(() => reject(new Error(`PROCESS_EXIT_TIMEOUT:${child.pid}`)), timeoutMs)),
  ])
}

function rawRuntime() {
  return spawn(process.execPath, [runtime], { cwd: root, env: buildChildEnv(process.env, { scenario: 'default' }), stdio: ['pipe', 'pipe', 'pipe'] })
}

async function initializedClient(scenario = 'default') {
  const instance = client(scenario)
  instance.start()
  await instance.initialize({ cwd: root, provider: 'alpha-spike', model: 'deterministic-financial-v1', maxTokens: 512 })
  return instance
}

const normal = await initializedClient()
const normalPid = normal.child.pid
const normalStart = Date.now()
await normal.close()
const normalResult = { exitObserved: !(await isAlive(normalPid)), elapsedMs: Date.now() - normalStart, orphanPids: await descendants(normalPid) }

const hanging = await initializedClient('hang')
const hangingPid = hanging.child.pid
await hanging.prompt('alpha-spike-hang', [{ type: 'text', text: '保持运行，等待宿主取消。' }])
await sleep(50)
const timeoutStart = Date.now()
await hanging.close()
const timeoutResult = { exitObserved: !(await isAlive(hangingPid)), elapsedMs: Date.now() - timeoutStart, orphanPids: await descendants(hangingPid) }

const toolHanging = await initializedClient('tool-hang')
const toolHangingPid = toolHanging.child.pid
await toolHanging.prompt('alpha-spike-tool-hang', [{ type: 'text', text: '执行挂起工具，等待宿主超时。' }])
await sleep(50)
const toolTimeoutStart = Date.now()
await toolHanging.close()
const toolTimeoutResult = { exitObserved: !(await isAlive(toolHangingPid)), elapsedMs: Date.now() - toolTimeoutStart, orphanPids: await descendants(toolHangingPid) }

const crashed = await initializedClient()
const crashPid = crashed.child.pid
crashed.child.kill('SIGKILL')
await new Promise(resolve => crashed.child.once('exit', resolve))
await crashed.close().catch(() => {})
const replacement = await initializedClient()
const replacementPid = replacement.child.pid
await replacement.close()
const crashResult = {
  killedExitObserved: !(await isAlive(crashPid)), replacementStarted: replacementPid !== crashPid,
  replacementExited: !(await isAlive(replacementPid)), orphanPids: await descendants(crashPid),
}

const eofChild = rawRuntime()
const eofPid = eofChild.pid
eofChild.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { cwd: root, provider: 'alpha-spike', model: 'deterministic-financial-v1' } })}\n`)
await sleep(150)
const eofStart = Date.now()
eofChild.stdin.end()
const eofExit = await waitForExit(eofChild)
const eofResult = { ...eofExit, exitObserved: !(await isAlive(eofPid)), elapsedMs: Date.now() - eofStart, orphanPids: await descendants(eofPid) }

const termChild = rawRuntime()
const termPid = termChild.pid
termChild.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { cwd: root, provider: 'alpha-spike', model: 'deterministic-financial-v1' } })}\n`)
await sleep(150)
const termStart = Date.now()
termChild.kill('SIGTERM')
const termExit = await waitForExit(termChild)
const sigtermResult = { ...termExit, exitObserved: !(await isAlive(termPid)), elapsedMs: Date.now() - termStart, orphanPids: await descendants(termPid) }

const raw = rawRuntime()
const rawLines = []
let rawBuffer = ''
raw.stdout.setEncoding('utf8').on('data', chunk => {
  rawBuffer += chunk
  let index
  while ((index = rawBuffer.indexOf('\n')) >= 0) { rawLines.push(rawBuffer.slice(0, index)); rawBuffer = rawBuffer.slice(index + 1) }
})
raw.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { cwd: root, provider: 'alpha-spike', model: 'deterministic-financial-v1' } })}\n`)
await sleep(150)
raw.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'shutdown', params: {} })}\n`)
await new Promise(resolve => raw.once('exit', resolve))
let pollutionDenied = false
try { assertJsonRpcStdoutLine('debug: accidental stdout log') } catch (error) { pollutionDenied = error.message === 'STDOUT_PROTOCOL_POLLUTION' }
const stdoutResult = { lineCount: rawLines.length, allJsonRpc: rawLines.length >= 2 && rawLines.every(line => { try { assertJsonRpcStdoutLine(line); return true } catch { return false } }), pollutionDenied }

const report = {
  schemaVersion: 1,
  normalShutdown: normalResult,
  timeoutCancellation: timeoutResult,
  toolTimeoutCancellation: toolTimeoutResult,
  crashAndRestart: crashResult,
  stdinEof: eofResult,
  sigterm: sigtermResult,
  stdoutPurity: stdoutResult,
  wireCancelAvailable: false,
  cancellationSemantics: 'rc.7 无 wire cancel；Alpha 必须关闭整条 one-run-per-process runtime，SDK 执行 shutdown/EOF/SIGTERM/SIGKILL 梯级回收',
}
report.passed = normalResult.exitObserved && normalResult.orphanPids.length === 0
  && timeoutResult.exitObserved && timeoutResult.elapsedMs < 2_000 && timeoutResult.orphanPids.length === 0
  && toolTimeoutResult.exitObserved && toolTimeoutResult.elapsedMs < 2_000 && toolTimeoutResult.orphanPids.length === 0
  && crashResult.killedExitObserved && crashResult.replacementStarted && crashResult.replacementExited && crashResult.orphanPids.length === 0
  && eofResult.exitObserved && eofResult.elapsedMs < 2_000 && eofResult.orphanPids.length === 0
  && sigtermResult.exitObserved && sigtermResult.elapsedMs < 2_000 && sigtermResult.orphanPids.length === 0
  && stdoutResult.allJsonRpc && stdoutResult.pollutionDenied
await writeFile(resolve(root, 'evidence/lifecycle-report.json'), `${JSON.stringify(report, null, 2)}\n`)
process.stdout.write(`${JSON.stringify(report)}\n`)
if (!report.passed) process.exitCode = 1
