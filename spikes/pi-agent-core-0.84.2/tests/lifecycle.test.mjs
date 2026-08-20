import test from 'node:test'
import assert from 'node:assert/strict'
import { Agent } from '@earendil-works/pi-agent-core'
import { AssistantMessageEventStream } from '@earendil-works/pi-ai'

const model = {
  id: 'lifecycle-fixture', name: 'Lifecycle fixture', api: 'openai-completions', provider: 'alpha-spike',
  baseUrl: 'memory://alpha', reasoning: false, input: ['text'],
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }, contextWindow: 1000, maxTokens: 100,
}

const usage = {
  input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0,
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
}

function abortedMessage() {
  return {
    role: 'assistant', content: [], api: model.api, provider: model.provider, model: model.id,
    usage, stopReason: 'aborted', timestamp: Date.now(),
  }
}

test('abort 信号传递到 stream，并以 agent_end 收敛', async () => {
  let observedSignal
  const events = []
  const agent = new Agent({
    initialState: { model, thinkingLevel: 'off', messages: [], tools: [] },
    streamFn: (_model, _context, options) => {
      observedSignal = options.signal
      const stream = new AssistantMessageEventStream()
      options.signal.addEventListener('abort', () => {
        const message = abortedMessage()
        stream.push({ type: 'done', reason: 'aborted', message })
        stream.end(message)
      }, { once: true })
      return stream
    },
  })
  agent.subscribe(event => events.push(event.type))
  const run = agent.prompt('hang')
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(observedSignal?.aborted, false)
  agent.abort()
  await run
  await agent.waitForIdle()
  assert.equal(observedSignal.aborted, true)
  assert.equal(events.at(-1), 'agent_end')
  assert.equal(agent.state.isStreaming, false)
})

test('被 await 的事件监听器构成完成屏障', async () => {
  let listenerSettled = false
  const message = {
    role: 'assistant', content: [{ type: 'text', text: 'ok' }], api: model.api,
    provider: model.provider, model: model.id, usage, stopReason: 'stop', timestamp: Date.now(),
  }
  const agent = new Agent({
    initialState: { model, thinkingLevel: 'off', messages: [], tools: [] },
    streamFn: () => {
      const stream = new AssistantMessageEventStream()
      queueMicrotask(() => {
        stream.push({ type: 'done', reason: 'stop', message })
        stream.end(message)
      })
      return stream
    },
  })
  agent.subscribe(async event => {
    if (event.type !== 'agent_end') return
    await new Promise(resolve => setTimeout(resolve, 15))
    listenerSettled = true
  })
  await agent.prompt('barrier')
  assert.equal(listenerSettled, true)
})
