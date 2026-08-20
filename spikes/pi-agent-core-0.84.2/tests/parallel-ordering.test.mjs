import test from 'node:test'
import assert from 'node:assert/strict'
import { Agent } from '@earendil-works/pi-agent-core'
import { AssistantMessageEventStream, Type } from '@earendil-works/pi-ai'

const model = {
  id: 'parallel-fixture', name: 'Parallel fixture', api: 'openai-completions', provider: 'alpha-spike',
  baseUrl: 'memory://alpha', reasoning: false, input: ['text'],
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }, contextWindow: 1000, maxTokens: 100,
}
const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0, cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } }
const assistant = (content, stopReason) => ({ role: 'assistant', content, api: model.api, provider: model.provider, model: model.id, usage, stopReason, timestamp: Date.now() })

function streamFn(_model, context) {
  const stream = new AssistantMessageEventStream()
  queueMicrotask(() => {
    const results = context.messages.filter(message => message.role === 'toolResult')
    if (results.length === 0) {
      const calls = [
        { type: 'toolCall', id: 'slow-call', name: 'lookup_slow', arguments: { symbol: '510300' } },
        { type: 'toolCall', id: 'fast-call', name: 'lookup_fast', arguments: { symbol: '000300' } },
      ]
      const message = assistant(calls, 'toolUse')
      stream.push({ type: 'done', reason: 'toolUse', message })
      stream.end(message)
      return
    }
    const message = assistant([{ type: 'text', text: results.map(result => result.toolCallId).join(',') }], 'stop')
    stream.push({ type: 'done', reason: 'stop', message })
    stream.end(message)
  })
  return stream
}

test('并行工具按完成顺序发事件，但 transcript 保持模型 source order', async () => {
  const completionOrder = []
  const tool = (name, delay) => ({
    name, label: name, description: name, parameters: Type.Object({ symbol: Type.String() }), executionMode: 'parallel',
    execute: async (_id, args) => {
      await new Promise(resolve => setTimeout(resolve, delay))
      return { content: [{ type: 'text', text: args.symbol }], details: {} }
    },
  })
  const agent = new Agent({
    initialState: { model, thinkingLevel: 'off', messages: [], tools: [tool('lookup_slow', 30), tool('lookup_fast', 1)] },
    streamFn, toolExecution: 'parallel',
  })
  agent.subscribe(event => {
    if (event.type === 'tool_execution_end') completionOrder.push(event.toolCallId)
  })
  await agent.prompt('parallel')
  assert.deepEqual(completionOrder, ['fast-call', 'slow-call'])
  const transcriptOrder = agent.state.messages.filter(message => message.role === 'toolResult').map(message => message.toolCallId)
  assert.deepEqual(transcriptOrder, ['slow-call', 'fast-call'])
  assert.equal(agent.state.messages.at(-1).content[0].text, 'slow-call,fast-call')
})
