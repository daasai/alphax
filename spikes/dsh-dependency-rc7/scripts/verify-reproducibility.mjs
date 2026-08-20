import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cp, copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'

const source = resolve(new URL('..', import.meta.url).pathname)
const evidenceFiles = [
  'runtime-attestation.json', 'plugin-closure.json', 'license-report.json', 'sbom.cdx.json',
  'protocol-matrix.json', 'autonomy-report.json',
]

function run(command, args, cwd) {
  return new Promise((resolveRun, reject) => {
    const child = spawn(command, args, { cwd, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = ''; let stderr = ''
    child.stdout.on('data', chunk => { stdout += chunk })
    child.stderr.on('data', chunk => { stderr += chunk })
    child.once('exit', code => code === 0 ? resolveRun({ stdout, stderr }) : reject(new Error(`${command} ${args.join(' ')} failed (${code})\n${stderr}\n${stdout}`)))
  })
}

async function digest(path) { return createHash('sha256').update(await readFile(path)).digest('hex') }

const rounds = []
for (let index = 1; index <= 2; index += 1) {
  const parent = await mkdtemp(join(tmpdir(), `alpha-dsh-repro-${index}-`))
  const repo = join(parent, 'repo')
  const target = join(repo, 'spikes', 'dsh-dependency-rc7')
  try {
    await mkdir(join(repo, 'spikes'), { recursive: true })
    await copyFile(resolve(source, '../../package.json'), join(repo, 'package.json'))
    await cp(source, target, {
      recursive: true,
      filter: path => {
        const name = basename(path)
        const secretEnv = name === '.env' || (name.startsWith('.env.') && name !== '.env.example')
        return name !== 'node_modules' && !path.includes('/node_modules/') && !secretEnv
      },
    })
    await run('npm', ['ci', '--ignore-scripts', '--prefer-offline'], target)
    await run('npm', ['run', 'verify'], target)
    rounds.push({
      round: index,
      hashes: Object.fromEntries(await Promise.all(evidenceFiles.map(async file => [file, await digest(join(target, 'evidence', file))]))),
    })
  } finally {
    await rm(parent, { recursive: true, force: true })
  }
}
const consistent = evidenceFiles.every(file => rounds[0].hashes[file] === rounds[1].hashes[file])
const report = { schemaVersion: 1, cleanInstallRuns: 2, evidenceFiles, rounds, consistent }
await writeFile(join(source, 'evidence/reproducibility-report.json'), `${JSON.stringify(report, null, 2)}\n`)
process.stdout.write(`${JSON.stringify(report)}\n`)
if (!consistent) process.exitCode = 1
