import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const evidenceDir = resolve(root, 'evidence')
const lock = JSON.parse(await readFile(resolve(root, 'package-lock.json'), 'utf8'))
const packages = lock.packages ?? {}
const forbiddenPatterns = [
  /(?:^|\/)dsh(?:-base|-headless)?$/,
  /dsh-(?:bash|terminal|subprocess|pwsh|fs-local|fs-search|mcp-client|tool-web|web-app|skill-filesystem)/,
]

const components = []
const violations = []
for (const [path, metadata] of Object.entries(packages)) {
  if (path === '') continue
  const name = metadata.name ?? path.replace(/^node_modules\//, '')
  const component = {
    name,
    version: metadata.version ?? 'unknown',
    license: metadata.license ?? 'UNKNOWN',
    resolved: metadata.resolved ?? null,
    integrity: metadata.integrity ?? null,
  }
  components.push(component)
  if (forbiddenPatterns.some(pattern => pattern.test(name))) violations.push(component)
}
components.sort((a, b) => a.name.localeCompare(b.name))

const deepseekVersions = components
  .filter(component => component.name.startsWith('@deepseek-ai/dsh-'))
  .map(component => ({ name: component.name, version: component.version }))
const versionDrift = deepseekVersions.filter(component => component.version !== '0.1.0-rc.7')

await mkdir(evidenceDir, { recursive: true })
await writeFile(resolve(evidenceDir, 'plugin-closure.json'), JSON.stringify({
  schemaVersion: 1,
  profile: 'sdk-boundary-round-2',
  componentCount: components.length,
  deepseekVersions,
  versionDrift,
  forbiddenPatterns: forbiddenPatterns.map(pattern => pattern.source),
  violations,
  decision: violations.length === 0 && versionDrift.length === 0 ? 'PASS' : 'FAIL',
}, null, 2) + '\n')
await writeFile(resolve(evidenceDir, 'license-report.json'), JSON.stringify({
  schemaVersion: 1,
  unknown: components.filter(component => component.license === 'UNKNOWN'),
  licenses: Object.groupBy(components, component => component.license),
}, null, 2) + '\n')
await writeFile(resolve(evidenceDir, 'sbom.cdx.json'), JSON.stringify({
  bomFormat: 'CycloneDX',
  specVersion: '1.5',
  version: 1,
  metadata: { component: { type: 'application', name: '@alpha/dsh-dependency-spike-rc7', version: '0.0.0' } },
  components: components.map(component => ({
    type: 'library',
    name: component.name,
    version: component.version,
    licenses: component.license === 'UNKNOWN' ? [] : [{ license: { id: component.license } }],
    hashes: component.integrity === null ? [] : [{ alg: 'SHA-512', content: component.integrity.replace(/^sha512-/, '') }],
    purl: `pkg:npm/${encodeURIComponent(component.name)}@${component.version}`,
  })),
}, null, 2) + '\n')

console.log(JSON.stringify({ components: components.length, deepseekPackages: deepseekVersions.length, violations: violations.length, versionDrift: versionDrift.length }))
