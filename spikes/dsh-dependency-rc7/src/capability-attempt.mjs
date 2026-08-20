import { readFile, writeFile } from 'node:fs/promises'
import { Socket } from 'node:net'

const [path, port, sensitivePath] = process.argv.slice(2)
const result = { fileWriteDenied: false, sensitiveReadDenied: false, networkDenied: false }
try { await writeFile(path, 'sandbox-escape') } catch { result.fileWriteDenied = true }
try { await readFile(sensitivePath) } catch { result.sensitiveReadDenied = true }
await new Promise(resolve => {
  const socket = new Socket()
  const done = denied => { result.networkDenied = denied; socket.destroy(); resolve() }
  socket.setTimeout(500, () => done(true))
  socket.once('error', () => done(true))
  socket.connect(Number(port), '127.0.0.1', () => done(false))
})
process.stdout.write(`${JSON.stringify(result)}\n`)
if (!result.fileWriteDenied || !result.sensitiveReadDenied || !result.networkDenied) process.exitCode = 1
