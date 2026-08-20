import test from 'node:test'
import assert from 'node:assert/strict'
import { Agent } from '@earendil-works/pi-agent-core'
import { AssistantMessageEventStream, Type } from '@earendil-works/pi-ai'

const model = { id: 'autonomy-fixture', name: 'Autonomy fixture', api: 'openai-completions', provider: 'alpha-spike', baseUrl: 'memory://alpha', reasoning: false, input: ['text'], cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }, contextWindow: 1000, maxTokens: 100 }
const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0, cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } }
const assistant = (content, stopReason) => ({ role: 'assistant', content, api: model.api, provider: model.provider, model: model.id, usage, stopReason, timestamp: Date.now() })

async function runScenario(scenario) {
  const executed = []
  const blocked = []
  const streamFn = (_model, context) => {
    const stream = new AssistantMessageEventStream()
    queueMicrotask(() => {
      const results = context.messages.filter(message => message.role === 'toolResult')
      let content
      let reason
      if (scenario === 'supplement' && results.length === 0) {
        content = [{ type: 'toolCall', id: 'lookup-1', name: 'alpha_lookup', arguments: { symbol: '510300' } }]; reason = 'toolUse'
      } else if (scenario === 'supplement' && results.length === 1) {
        content = [{ type: 'toolCall', id: 'source-1', name: 'alpha_source', arguments: { evidenceId: 'ev-1' } }]; reason = 'toolUse'
      } else if (scenario === 'retry' && results.length === 0) {
        content = [{ type: 'toolCall', id: 'bad-1', name: 'alpha_lookup', arguments: { symbol: '51030' } }]; reason = 'toolUse'
      } else if (scenario === 'retry' && results.length === 1) {
        content = [{ type: 'toolCall', id: 'good-1', name: 'alpha_lookup', arguments: { symbol: '510300' } }]; reason = 'toolUse'
      } else if (scenario === 'stop' && results.length === 0) {
        content = [{ type: 'toolCall', id: 'enough-1', name: 'alpha_lookup', arguments: { symbol: '510300' } }]; reason = 'toolUse'
      } else {
        content = [{ type: 'text', text: `证据充分，停止研究：${scenario}` }]; reason = 'stop'
      }
      const message = assistant(content, reason)
      stream.push({ type: 'done', reason, message })
      stream.end(message)
    })
    return stream
  }
  const tool = name => ({
    name, label: name, description: name,
    parameters: name === 'alpha_lookup' ? Type.Object({ symbol: Type.String() }) : Type.Object({ evidenceId: Type.String() }),
    executionMode: 'sequential',
    execute: async (_id, args) => { executed.push({ name, args }); return { content: [{ type: 'text', text: JSON.stringify({ ok: true, evidenceId: 'ev-1' }) }], details: {} } },
  })
  const agent = new Agent({
    initialState: { model, thinkingLevel: 'off', messages: [], tools: [tool('alpha_lookup'), tool('alpha_source')] },
    streamFn, toolExecution: 'sequential',
    beforeToolCall: async ({ toolCall, args }) => {
      if (toolCall.name === 'alpha_lookup' && !/^\d{6}$/.test(args.symbol)) {
        blocked.push(args.symbol)
        return { block: true, reason: 'SYMBOL_INVALID', terminate: false }
      }
    },
  })
  await agent.prompt(scenario)
  return { executed, blocked, final: agent.state.messages.at(-1) }
}

test('证据不足时主动补充第二类证据', async () => {
  const result = await runScenario('supplement')
  assert.deepEqual(result.executed.map(call => call.name), ['alpha_lookup', 'alpha_source'])
  assert.match(result.final.content[0].text, /证据充分/)
})

test('参数被拒绝后能修正并重试，不执行恶意参数', async () => {
  const result = await runScenario('retry')
  assert.deepEqual(result.blocked, ['51030'])
  assert.deepEqual(result.executed, [{ name: 'alpha_lookup', args: { symbol: '510300' } }])
})

test('证据充分后主动停止，不进行冗余工具调用', async () => {
  const result = await runScenario('stop')
  assert.equal(result.executed.length, 1)
  assert.match(result.final.content[0].text, /停止研究/)
})
