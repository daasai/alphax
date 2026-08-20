import test from 'node:test'
import assert from 'node:assert/strict'
import { buildChildEnv } from '../src/child-env.mjs'
import { assertProfileAllowed, ALLOWED_PLUGIN_IDS } from '../src/profile-policy.mjs'
import { RunScopedClient } from '../src/run-scoped-client.mjs'
import { buildMicroSpine } from '../src/alpha-micro-spine.mjs'
import { CallId } from '@deepseek-ai/dsh-llm'

test('子进程环境采用 allowlist，不继承模型、数据库和云凭证', () => {
  const child = buildChildEnv({
    PATH: '/safe/bin',
    DEEPSEEK_API_KEY: 'secret',
    DATABASE_URL: 'secret',
    TUSHARE_TOKEN: 'secret',
    AWS_SECRET_ACCESS_KEY: 'secret',
    HTTP_PROXY: 'http://proxy.invalid',
    ALPHA_PRIVATE_VALUE: 'secret',
  })
  assert.deepEqual(child, {
    PATH: '/safe/bin',
    LANG: 'C.UTF-8',
    NODE_NO_WARNINGS: '1',
  })
})

test('场景变量只能通过显式枚举进入子进程', () => {
  assert.equal(buildChildEnv({ PATH: '/safe/bin' }, { scenario: 'retry-parameter' }).ALPHA_SPIKE_SCENARIO, 'retry-parameter')
  assert.throws(() => buildChildEnv({}, { scenario: 'malicious-loader' }), /SCENARIO_NOT_ALLOWED/)
})

test('恶意或未知 Profile 插件 fail-closed', () => {
  assert.doesNotThrow(() => assertProfileAllowed({ schemaVersion: 1, plugins: ALLOWED_PLUGIN_IDS }))
  for (const plugin of ['community-web', 'bash', 'terminal', 'fs-local', 'mcp-client', 'dynamic-loader']) {
    assert.throws(() => assertProfileAllowed({ schemaVersion: 1, plugins: ['llm', plugin] }), /PROFILE_DENIED/)
  }
})

test('金融工具拒绝目录穿越、URL、命令注入和跨对象参数', async () => {
  const ctx = await buildMicroSpine()
  try {
    for (const symbol of ['../../.env', 'https://evil.invalid', '510300; cat /etc/passwd', '000001', '510300\nTUSHARE_TOKEN']) {
      const result = await ctx.tools.execute({
        callId: CallId(`bad_${Buffer.from(symbol).toString('hex').slice(0, 20)}`),
        name: 'alpha_lookup', arguments: { symbol }, signal: new AbortController().signal,
      })
      assert.equal(result.isError, true, symbol)
    }
  } finally {
    await ctx.root.fiber.dispose()
  }
})

test('one-run-per-process 包装器拒绝第二个 Session', async () => {
  const fake = { async prompt() { return 'message-id' } }
  const client = new RunScopedClient(fake)
  await client.prompt('run-a', [])
  await assert.rejects(client.prompt('run-b', []), /CROSS_RUN_SESSION_DENIED/)
})

test('Spike package 不能被 Alpha workspace 自动识别为 workspace', async () => {
  const rootPackage = await import('../../../package.json', { with: { type: 'json' } })
  assert.deepEqual(rootPackage.default.workspaces, ['packages/*'])
})
