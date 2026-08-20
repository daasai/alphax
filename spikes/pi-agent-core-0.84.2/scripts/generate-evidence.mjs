import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const root = resolve(new URL('..', import.meta.url).pathname)
await mkdir(resolve(root, 'evidence'), { recursive: true })
const lock = JSON.parse(await readFile(resolve(root, 'package-lock.json'), 'utf8'))
const entries = Object.entries(lock.packages).filter(([path]) => path.startsWith('node_modules/'))
const packages = entries.map(([path, value]) => ({
  path, name: value.name ?? path.replace(/^node_modules\//, ''), version: value.version,
  resolved: value.resolved, integrity: value.integrity, license: value.license,
})).sort((a, b) => a.path.localeCompare(b.path))
const piPackages = packages.filter(item => item.name.startsWith('@earendil-works/pi-'))
const forbidden = packages.filter(item => item.name === '@earendil-works/pi-coding-agent')
const packagesWithoutLicense = packages.filter(item => !item.license)
const source = {
  repository: 'https://github.com/earendil-works/pi',
  gitHead: '914cf1472e715297caa30db4b9535d534a9eb718',
  verifiedFrom: 'npm registry metadata for all three direct candidates on 2026-08-19',
}
const criticalFiles = [
  'package.json', 'package-lock.json', 'src/minimal-agent.mjs', 'src/managed-profile.mjs',
  'tests/minimal-agent.test.mjs', 'tests/lifecycle.test.mjs', 'tests/security.test.mjs',
  'tests/session-sqlite.test.mjs', 'tests/process-isolation.test.mjs', 'tests/parallel-ordering.test.mjs',
  'tests/autonomy.test.mjs', 'scripts/run-live-deepseek.mjs', 'scripts/worker-probe.mjs',
  'config/macos-spike.sb',
]
const hashes = {}
for (const file of criticalFiles) {
  hashes[file] = createHash('sha256').update(await readFile(resolve(root, file))).digest('hex')
}
const report = {
  schemaVersion: 1, packageCount: packages.length, piPackages, forbidden, packagesWithoutLicense, source,
  deprecatedObserved: ['node-domexception@1.0.0'], criticalFiles: hashes,
  limitation: 'pi-ai 将 Anthropic、AWS Bedrock、Google 和 OpenAI Provider SDK 一并带入传递闭包；未使用不等于未进入供应链。',
}
await writeFile(resolve(root, 'evidence/dependency-report.json'), `${JSON.stringify(report, null, 2)}\n`)
await writeFile(resolve(root, 'evidence/release-lock.json'), `${JSON.stringify({ schemaVersion: 1, candidates: piPackages, source, criticalFiles: hashes }, null, 2)}\n`)
await writeFile(resolve(root, 'evidence/sbom.cdx.json'), `${JSON.stringify({
  bomFormat: 'CycloneDX', specVersion: '1.5', version: 1,
  metadata: { component: { type: 'application', name: '@alpha/pi-agent-core-dependency-spike-0.84.2', version: '0.0.0' } },
  components: packages.map(item => ({ type: 'library', name: item.name, version: item.version, purl: `pkg:npm/${encodeURIComponent(item.name)}@${item.version}` })),
}, null, 2)}\n`)
process.stdout.write(`${JSON.stringify({ packageCount: packages.length, piPackages: piPackages.length, forbidden: forbidden.length })}\n`)
if (forbidden.length > 0 || packagesWithoutLicense.length > 0) process.exitCode = 1
