import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

export const ATTESTED_FILES = Object.freeze([
  'package-lock.json',
  'src/alpha-micro-spine.mjs',
  'src/child-env.mjs',
  'src/profile-policy.mjs',
  'src/runtime-entry.mjs',
  'src/demo-agent.mjs',
  'src/strict-jsonrpc-guard.mjs',
  'src/trace-policy.mjs',
])

export async function sha256(path) {
  return createHash('sha256').update(await readFile(path)).digest('hex')
}

export async function createRuntimeAttestation(root) {
  const lock = JSON.parse(await readFile(resolve(root, 'package-lock.json'), 'utf8'))
  const packages = Object.entries(lock.packages)
    .filter(([path]) => path.startsWith('node_modules/@deepseek-ai/dsh-'))
    .map(([path, value]) => ({ name: path.slice('node_modules/'.length), version: value.version, integrity: value.integrity }))
    .sort((a, b) => a.name.localeCompare(b.name))
  return {
    schemaVersion: 1,
    policy: 'fail-closed-before-runtime-bootstrap',
    packages,
    files: Object.fromEntries(await Promise.all(ATTESTED_FILES.map(async file => [file, await sha256(resolve(root, file))]))),
  }
}

export async function verifyRuntimeAttestation(root, expectedPath = resolve(root, 'evidence/runtime-attestation.json')) {
  const expected = JSON.parse(await readFile(expectedPath, 'utf8'))
  const actual = await createRuntimeAttestation(root)
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error('RUNTIME_ATTESTATION_MISMATCH')
  if (actual.packages.some(pkg => pkg.version !== '0.1.0-rc.7' || !pkg.integrity)) throw new Error('RUNTIME_RELEASE_DRIFT')
  return actual
}
