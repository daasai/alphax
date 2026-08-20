import test from 'node:test'
import assert from 'node:assert/strict'
import { verifyRuntimeAttestation } from '../src/attestation.mjs'

test('运行时启动前验证源码、lockfile、版本与 integrity', async () => {
  const root = new URL('../', import.meta.url).pathname
  const report = await verifyRuntimeAttestation(root)
  assert.equal(report.packages.every(pkg => pkg.version === '0.1.0-rc.7' && pkg.integrity), true)
})
