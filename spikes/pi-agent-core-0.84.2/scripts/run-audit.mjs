import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const execFileAsync = promisify(execFile)
const root = resolve(new URL('..', import.meta.url).pathname)
let parsed
let exitCode = 0
try {
  const { stdout } = await execFileAsync('npm', ['audit', '--omit=dev', '--json'], { cwd: root, maxBuffer: 10_000_000 })
  parsed = JSON.parse(stdout)
} catch (error) {
  exitCode = error.code ?? 1
  parsed = JSON.parse(error.stdout || '{}')
}
const vulnerabilities = parsed.metadata?.vulnerabilities ?? {}
const blocking = (vulnerabilities.high ?? 0) + (vulnerabilities.critical ?? 0)
const report = { schemaVersion: 1, exitCode, vulnerabilities, blocking }
await writeFile(resolve(root, 'evidence/audit-report.json'), `${JSON.stringify(report, null, 2)}\n`)
process.stdout.write(`${JSON.stringify(report)}\n`)
if (blocking > 0 || !parsed.metadata) process.exitCode = 1

