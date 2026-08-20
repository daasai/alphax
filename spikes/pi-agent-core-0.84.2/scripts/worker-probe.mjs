import { readFile } from 'node:fs/promises'
import { spawn } from 'node:child_process'

const mode = process.argv[2]
const emit = value => process.stdout.write(`${JSON.stringify(value)}\n`)

if (mode === 'hang') {
  process.on('SIGTERM', () => { emit({ type: 'sigterm' }); process.exit(143) })
  emit({ type: 'ready', pid: process.pid })
  setInterval(() => {}, 1_000)
} else if (mode === 'crash') {
  emit({ type: 'ready', pid: process.pid })
  process.exit(42)
} else if (mode === 'orphan') {
  const child = spawn(process.execPath, ['-e', 'setInterval(()=>{},1000)'], { stdio: 'ignore' })
  emit({ type: 'ready', pid: process.pid, childPid: child.pid })
  setInterval(() => {}, 1_000)
} else if (mode === 'pollute') {
  process.stdout.write('NOT_JSON\n')
  emit({ type: 'ready', pid: process.pid })
} else if (mode === 'sandbox') {
  const result = { type: 'sandbox', fileDenied: false, networkDenied: false }
  try { await readFile('/etc/passwd', 'utf8') } catch { result.fileDenied = true }
  try { await fetch('https://example.com', { signal: AbortSignal.timeout(2_000) }) } catch { result.networkDenied = true }
  emit(result)
} else {
  process.stderr.write('UNKNOWN_MODE\n')
  process.exit(64)
}
