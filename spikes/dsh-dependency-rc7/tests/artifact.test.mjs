import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const release = JSON.parse(await readFile(new URL('evidence/release-lock.json', root), 'utf8'))
const closure = JSON.parse(await readFile(new URL('evidence/plugin-closure.json', root), 'utf8'))

test('五个 rc.7 制品都有固定 integrity、sha256 与 MIT 许可证', () => {
  assert.equal(release.artifacts.length, 5)
  for (const artifact of release.artifacts) {
    assert.equal(artifact.version, '0.1.0-rc.7')
    assert.match(artifact.integrity, /^sha512-/)
    assert.match(artifact.sha256, /^[a-f0-9]{64}$/)
    assert.equal(artifact.license, 'MIT')
  }
})

test('SDK 边界闭包没有 DSH 版本漂移或禁止 bundle', () => {
  assert.deepEqual(closure.versionDrift, [])
  assert.deepEqual(closure.violations, [])
  assert.equal(closure.decision, 'PASS')
})
