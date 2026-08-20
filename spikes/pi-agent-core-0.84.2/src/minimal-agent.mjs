import { Agent } from '@earendil-works/pi-agent-core'
import { AssistantMessageEventStream, Type } from '@earendil-works/pi-ai'

const model = {
  id: 'alpha-deterministic-v1', name: 'Alpha deterministic model', api: 'openai-completions',
  provider: 'alpha-spike', baseUrl: 'memory://alpha', reasoning: false, input: ['text'],
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }, contextWindow: 32_000, maxTokens: 1_024,
}

const zeroUsage = {
  input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0,
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
}

function assistant(content, stopReason) {
  return {
    role: 'assistant', content, api: model.api, provider: model.provider, model: model.id,
    usage: zeroUsage, stopReason, timestamp: Date.now(),
  }
}

function deterministicStream(_model, context) {
  const stream = new AssistantMessageEventStream()
  queueMicrotask(() => {
    const toolResult = context.messages.findLast(message => message.role === 'toolResult')
    if (!toolResult) {
      const user = context.messages.findLast(message => message.role === 'user')
      const text = typeof user?.content === 'string'
        ? user.content
        : user?.content?.filter(item => item.type === 'text').map(item => item.text).join('') ?? ''
      const symbol = text.match(/[0-9]{6}|\.\.\/[^\s]+/)?.[0] ?? '510300'
      const call = { type: 'toolCall', id: 'call-alpha-lookup', name: 'alpha_lookup', arguments: { symbol } }
      const partial = assistant([], 'pending')
      const message = assistant([call], 'toolUse')
      stream.push({ type: 'start', partial })
      stream.push({ type: 'toolcall_start', contentIndex: 0, partial })
      stream.push({ type: 'toolcall_end', contentIndex: 0, toolCall: call, partial: message })
      stream.push({ type: 'done', reason: 'toolUse', message })
      stream.end(message)
      return
    }
    const resultText = toolResult.content.filter(item => item.type === 'text').map(item => item.text).join('')
    const text = toolResult.isError ? `受控工具拒绝：${resultText}` : `已基于受控工具证据完成：${resultText}`
    const partial = assistant([], 'pending')
    const message = assistant([{ type: 'text', text }], 'stop')
    stream.push({ type: 'start', partial })
    stream.push({ type: 'text_start', contentIndex: 0, partial })
    stream.push({ type: 'text_delta', contentIndex: 0, delta: text, partial: message })
    stream.push({ type: 'text_end', contentIndex: 0, content: text, partial: message })
    stream.push({ type: 'done', reason: 'stop', message })
    stream.end(message)
  })
  return stream
}

export async function runMinimalCase(question = '研究 510300') {
  const events = []
  let executeCount = 0
  const policyChecks = []
  const agent = new Agent({
    initialState: {
      systemPrompt: '只使用已注册的 Alpha 金融工具。', model, thinkingLevel: 'off', messages: [],
      tools: [{
        name: 'alpha_lookup', label: 'Alpha Lookup', description: '读取获批对象的固定金融证据。',
        parameters: Type.Object({ symbol: Type.String() }), executionMode: 'sequential',
        execute: async (_id, { symbol }) => {
          executeCount += 1
          return {
            content: [{ type: 'text', text: JSON.stringify({ symbol, asOf: '2026-08-19', source: 'fixture', status: 'ok' }) }],
            details: { source: 'fixture' },
          }
        },
      }],
    },
    streamFn: deterministicStream,
    toolExecution: 'sequential',
    beforeToolCall: async ({ toolCall, args }) => {
      policyChecks.push({ tool: toolCall.name, args })
      if (toolCall.name !== 'alpha_lookup') return { block: true, reason: 'TOOL_NOT_ALLOWED', terminate: true }
      if (args?.symbol !== '510300') return { block: true, reason: 'OBJECT_SCOPE_DENIED', terminate: true }
      return undefined
    },
  })
  agent.subscribe(event => { events.push(event.type) })
  await agent.prompt(question)
  const final = agent.state.messages.findLast(message => message.role === 'assistant')
  return { events, executeCount, policyChecks, messages: agent.state.messages, final }
}
