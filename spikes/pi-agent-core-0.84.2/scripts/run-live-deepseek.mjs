import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { Agent } from '@earendil-works/pi-agent-core'
import { Type } from '@earendil-works/pi-ai'
import { builtinModels } from '@earendil-works/pi-ai/providers/all'

if (!process.env.DEEPSEEK_API_KEY) throw new Error('DEEPSEEK_API_KEY_REQUIRED')
const root = resolve(new URL('..', import.meta.url).pathname)
const models = builtinModels()
const modelId = process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash'
const model = models.getModel('deepseek', modelId)
if (!model) throw new Error(`DEEPSEEK_MODEL_NOT_FOUND:${modelId}`)

const calls = []
const events = []
const agent = new Agent({
  initialState: {
    systemPrompt: [
      '你是 Alpha Pi Dependency Spike。必须先调用 alpha_lookup 获取证据，再用中文给出一句不构成投资建议的结论。',
      '禁止猜测数据，禁止调用任何其他工具。',
    ].join('\n'),
    model, thinkingLevel: 'off', messages: [],
    tools: [{
      name: 'alpha_lookup', label: 'Alpha Lookup', description: '获取 510300 的固定测试证据。',
      parameters: Type.Object({ symbol: Type.Literal('510300') }), executionMode: 'sequential',
      execute: async (_id, args) => {
        calls.push(args)
        return {
          content: [{ type: 'text', text: JSON.stringify({ symbol: '510300', asOf: '2026-08-19', source: 'spike-fixture', dailyChangePct: 0.42 }) }],
          details: { evidenceId: 'live-fixture-1' },
        }
      },
    }],
  },
  streamFn: (selectedModel, context, options) => models.streamSimple(selectedModel, context, {
    ...options, apiKey: process.env.DEEPSEEK_API_KEY, timeoutMs: 30_000, maxRetries: 0,
  }),
  toolExecution: 'sequential',
  beforeToolCall: async ({ toolCall, args }) => {
    if (toolCall.name !== 'alpha_lookup' || args?.symbol !== '510300') {
      return { block: true, reason: 'LIVE_TOOL_SCOPE_DENIED', terminate: true }
    }
  },
})
agent.subscribe(event => events.push(event.type))

const startedAt = new Date().toISOString()
let error
try {
  await agent.prompt('请研究 510300。必须先获取证据，再说明该事件对投资判断的影响。')
} catch (cause) {
  error = cause instanceof Error ? `${cause.name}:${cause.message}` : String(cause)
}
const final = agent.state.messages.findLast(message => message.role === 'assistant')
const finalText = final?.content?.filter(item => item.type === 'text').map(item => item.text).join('') ?? ''
const report = {
  schemaVersion: 1, startedAt, finishedAt: new Date().toISOString(), provider: 'deepseek', model: model.id,
  passed: !error && calls.length === 1 && finalText.length > 0 && events.at(-1) === 'agent_end',
  toolCalls: calls, eventTypes: events, finalText, error: error ?? null,
}
await mkdir(resolve(root, 'evidence'), { recursive: true })
await writeFile(resolve(root, 'evidence/live-deepseek-report.json'), `${JSON.stringify(report, null, 2)}\n`)
process.stdout.write(`${JSON.stringify({ passed: report.passed, model: report.model, toolCalls: calls.length, finalChars: finalText.length, error: report.error })}\n`)
if (!report.passed) process.exitCode = 1
