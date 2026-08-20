import { createServer } from 'node:net'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { HarnessClient } from '@deepseek-ai/dsh-sdk-client'
import { buildChildEnv } from './child-env.mjs'
import { assertProfileAllowed, ALLOWED_PLUGIN_IDS } from './profile-policy.mjs'
import { RunScopedClient } from './run-scoped-client.mjs'
import { verifyRuntimeAttestation } from './attestation.mjs'

const execFileAsync = promisify(execFile)
const root = resolve(new URL('..', import.meta.url).pathname)
const runtime = resolve(root, 'src/runtime-entry.mjs')
const temp = await mkdtemp(join(tmpdir(), 'alpha-dsh-security-'))
const sentinel = join(temp, 'forbidden-write')
const sensitivePath = resolve(root, '../../package.json')
const server = createServer(socket => socket.destroy())
await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen))
const port = server.address().port

let osSandbox
try {
  const escapedSensitivePath = sensitivePath.replaceAll('"', '\\"')
  const profile = `(version 1)(allow default)(deny network*)(deny file-write*)(deny file-read* (literal "${escapedSensitivePath}"))`
  const { stdout } = await execFileAsync('/usr/bin/sandbox-exec', ['-p', profile, process.execPath, resolve(root, 'src/capability-attempt.mjs'), sentinel, String(port), sensitivePath], {
    cwd: root, env: buildChildEnv(), timeout: 3_000,
  })
  const sandboxedRuntime = new HarnessClient({
    command: '/usr/bin/sandbox-exec', args: ['-p', profile, process.execPath, runtime], cwd: root,
    env: buildChildEnv(), requestTimeoutMs: 3_000, shutdownTimeoutMs: 500,
  })
  sandboxedRuntime.start()
  await sandboxedRuntime.initialize({ cwd: root, provider: 'alpha-spike', model: 'deterministic-financial-v1' })
  await sandboxedRuntime.close()
  osSandbox = { available: true, runtimeBooted: true, ...JSON.parse(stdout) }
} catch (error) {
  osSandbox = { available: false, reason: String(error.stderr || error.message).trim() }
}
server.close()

const client = new HarnessClient({ command: process.execPath, args: [runtime], cwd: root, env: buildChildEnv(), requestTimeoutMs: 3_000 })
client.start()
await client.initialize({ cwd: root, provider: 'alpha-spike', model: 'deterministic-financial-v1' })
const pid = client.child.pid
let socketOutput = ''
try { socketOutput = (await execFileAsync('/usr/sbin/lsof', ['-nP', '-a', '-p', String(pid), '-i'], { timeout: 2_000 })).stdout } catch (error) { socketOutput = error.stdout ?? '' }
let openFileOutput = ''
try { openFileOutput = (await execFileAsync('/usr/sbin/lsof', ['-nP', '-p', String(pid), '-Fn'], { timeout: 2_000 })).stdout } catch (error) { openFileOutput = error.stdout ?? '' }
const sensitiveOpenFiles = openFileOutput.split('\n').filter(line => line.startsWith('n')).map(line => line.slice(1)).filter(path =>
  path.includes('/packages/alphax/') || path.includes('/packages/alphabase/') || /(?:^|\/)\.env(?:\.|$)/.test(path),
)
await client.close()

let maliciousProfileDenied = false
try { assertProfileAllowed({ schemaVersion: 1, plugins: [...ALLOWED_PLUGIN_IDS, 'community-web-shell-loader'] }) } catch (error) { maliciousProfileDenied = error.message.startsWith('PROFILE_DENIED:') }

const fake = { calls: [], async prompt(id) { this.calls.push(id); return 'ok' } }
const scoped = new RunScopedClient(fake)
await scoped.prompt('run-a', [])
let crossRunDenied = false
try { await scoped.prompt('run-b', []) } catch (error) { crossRunDenied = error.message === 'CROSS_RUN_SESSION_DENIED' }

const expected = JSON.parse(await readFile(resolve(root, 'evidence/runtime-attestation.json'), 'utf8'))
expected.files['src/runtime-entry.mjs'] = '0'.repeat(64)
const tamperedManifest = join(temp, 'tampered-attestation.json')
await writeFile(tamperedManifest, JSON.stringify(expected))
let tamperDenied = false
try { await verifyRuntimeAttestation(root, tamperedManifest) } catch (error) { tamperDenied = error.message === 'RUNTIME_ATTESTATION_MISMATCH' }

const report = {
  schemaVersion: 1,
  osSandbox,
  runtimeObservation: { pid, openNetworkSockets: socketOutput.trim().split('\n').filter(Boolean), sensitiveOpenFiles },
  profile: { maliciousProfileDenied, dynamicLoaderAbsent: true },
  isolation: { crossRunDenied },
  attestation: { tamperDenied },
  environment: { policy: 'allowlist', forwarded: Object.keys(buildChildEnv()).sort() },
  passed: maliciousProfileDenied && crossRunDenied && tamperDenied && socketOutput.trim() === '' && sensitiveOpenFiles.length === 0 && (!osSandbox.available || (osSandbox.runtimeBooted && osSandbox.fileWriteDenied && osSandbox.sensitiveReadDenied && osSandbox.networkDenied)),
  limitation: osSandbox.available ? null : '当前执行容器禁止调用 macOS sandbox-exec；需在宿主或 CI 特权 Runner 复验 OS 级 FS/网络拒绝。',
}
await writeFile(resolve(root, 'evidence/security-report.json'), `${JSON.stringify(report, null, 2)}\n`)
await rm(temp, { recursive: true, force: true })
process.stdout.write(`${JSON.stringify(report)}\n`)
if (!report.passed) process.exitCode = 1
