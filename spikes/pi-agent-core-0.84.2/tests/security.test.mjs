import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { assertManagedProfile, assertRunScope, createAttestation, sanitizeEnvironment } from '../src/managed-profile.mjs'

const root = resolve(new URL('..', import.meta.url).pathname)
const safeProfile = {
  runtime: 'pi-agent-core@0.84.2', network: 'provider-only', shell: false,
  filesystem: false, dynamicExtensions: false, tools: ['alpha_lookup'],
}

test('环境变量默认拒绝，只传递显式 allowlist', () => {
  const sanitized = sanitizeEnvironment({
    ALPHA_RUN_ID: 'run-1', DEEPSEEK_API_KEY: 'fixture', HOME: '/secret',
    AWS_SECRET_ACCESS_KEY: 'forbidden', DATABASE_URL: 'forbidden', HTTP_PROXY: 'forbidden',
  })
  assert.deepEqual(sanitized, { ALPHA_RUN_ID: 'run-1', DEEPSEEK_API_KEY: 'fixture' })
})

test('Runtime Profile 篡改后 attestation fail-closed', () => {
  const secret = 'spike-only-secret'
  const attestation = createAttestation(safeProfile, secret)
  assert.equal(assertManagedProfile(safeProfile, attestation, secret), true)
  assert.throws(
    () => assertManagedProfile({ ...safeProfile, shell: true }, attestation, secret),
    /ATTESTATION_MISMATCH/,
  )
})

test('即使重新签名，禁止能力仍被 profile policy 拒绝', () => {
  const secret = 'spike-only-secret'
  const unsafe = { ...safeProfile, tools: ['alpha_lookup', 'bash'] }
  assert.throws(() => assertManagedProfile(unsafe, createAttestation(unsafe, secret), secret), /TOOL_PROFILE_DENIED/)
})

test('one-run-per-process 拒绝第二 Run 或第二 Session', () => {
  assert.equal(assertRunScope('run-1', 'run-1'), true)
  assert.throws(() => assertRunScope('run-1', 'run-2'), /CROSS_RUN_SESSION_DENIED/)
  assert.throws(() => assertRunScope('run-1', undefined), /CROSS_RUN_SESSION_DENIED/)
})

test('Spike 自有执行代码不引入 Shell、FS、HTTP、MCP 或动态 loader', async () => {
  const files = ['src/minimal-agent.mjs', 'src/managed-profile.mjs']
  const text = (await Promise.all(files.map(file => readFile(resolve(root, file), 'utf8')))).join('\n')
  for (const forbidden of ['node:child_process', 'node:fs', 'node:http', 'node:https', '@modelcontextprotocol', 'pi-coding-agent']) {
    assert.equal(text.includes(forbidden), false, forbidden)
  }
  assert.equal(/\b(import|require)\s*\(/.test(text), false)
})
