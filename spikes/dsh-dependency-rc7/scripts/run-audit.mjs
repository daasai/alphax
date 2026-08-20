import { spawn } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const child = spawn('npm', ['audit', '--json', '--ignore-scripts'], {
  cwd: new URL('..', import.meta.url),
  env: process.env,
  stdio: ['ignore', 'pipe', 'pipe'],
})
let stdout = ''
let stderr = ''
child.stdout.setEncoding('utf8').on('data', chunk => { stdout += chunk })
child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk })
const exitCode = await new Promise((resolveExit, reject) => {
  child.once('error', reject)
  child.once('close', resolveExit)
})
let report
try {
  report = JSON.parse(stdout)
} catch {
  report = { error: 'npm audit did not return JSON', stdout, stderr }
}
report.spikeExitCode = exitCode
await writeFile(resolve(new URL('..', import.meta.url).pathname, 'evidence', 'audit-report.json'), JSON.stringify(report, null, 2) + '\n')
const vulnerabilities = report.metadata?.vulnerabilities ?? {}
const blocking = Number(vulnerabilities.high ?? 0) + Number(vulnerabilities.critical ?? 0)
console.log(JSON.stringify({ exitCode, vulnerabilities, blocking }))
if (blocking > 0 || report.error !== undefined) process.exitCode = 1
