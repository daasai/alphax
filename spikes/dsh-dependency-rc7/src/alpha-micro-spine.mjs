import { Context } from '@deepseek-ai/cordis'
import AgentRegistry from '@deepseek-ai/dsh-agent'
import AgentLoop from '@deepseek-ai/dsh-agent-loop'
import LlmRuntime, { CallId, LlmAdapter } from '@deepseek-ai/dsh-llm'
import SessionStore from '@deepseek-ai/dsh-session'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import ToolRuntime, { defineContentToolFixture } from '@deepseek-ai/dsh-tools'

const FORBIDDEN_SERVICES = [
  'bash',
  'shell',
  'terminal',
  'subprocess',
  'fs',
  'mcp',
  'web',
  'approval',
  'codeRuntime',
]

function textResponse(text) {
  return [
    { type: 'block-start', index: 0, blockType: 'text' },
    { type: 'text-delta', index: 0, text },
    { type: 'block-end', index: 0, block: { type: 'text', text } },
    { type: 'usage', usage: { inputTokens: 10, outputTokens: text.length } },
    { type: 'finish', reason: { kind: 'stop' } },
  ]
}

function toolCallResponse(id, name, input) {
  const args = JSON.stringify(input)
  return [
    { type: 'block-start', index: 0, blockType: 'tool-call' },
    { type: 'tool-call-delta', index: 0, id: CallId(id), name, argumentsDelta: args },
    {
      type: 'block-end',
      index: 0,
      block: { type: 'tool-call', id: CallId(id), name, arguments: args },
    },
    { type: 'usage', usage: { inputTokens: 10, outputTokens: 5 } },
    { type: 'finish', reason: { kind: 'tool-calls' } },
  ]
}

class DeterministicFinancialAdapter extends LlmAdapter {
  calls = 0

  constructor(scenario) {
    super()
    this.scenario = scenario
  }

  async resolveModel(provider, model) {
    return { provider, id: model, name: model }
  }

  async * stream(options) {
    this.calls += 1
    if (this.scenario === 'hang') await new Promise((resolve, reject) => {
      const onAbort = () => reject(options.signal.reason ?? new Error('aborted'))
      options.signal?.addEventListener('abort', onAbort, { once: true })
    })
    const scripts = {
      default: [
        toolCallResponse('alpha_call_1', 'alpha_lookup', { symbol: '510300' }),
        textResponse('已通过受控金融工具取得 510300 快照；本轮仅验证 DSH 自主工具闭环。'),
      ],
      'missing-evidence': [
        toolCallResponse('alpha_call_1', 'alpha_primary', { symbol: '510300' }),
        toolCallResponse('alpha_call_2', 'alpha_supplement', { symbol: '510300', field: 'holdings' }),
        textResponse('主数据缺少持仓结构，已自主补证后停止。'),
      ],
      'retry-parameter': [
        toolCallResponse('alpha_call_1', 'alpha_search', { query: '沪深300?' }),
        toolCallResponse('alpha_call_2', 'alpha_search', { query: '510300' }),
        textResponse('首次参数无结果，已改用证券代码重试并取得结果。'),
      ],
      'stop-when-sufficient': [
        toolCallResponse('alpha_call_1', 'alpha_lookup', { symbol: '510300' }),
        textResponse('证据已足够，停止调用工具。'),
      ],
      'tool-hang': [toolCallResponse('alpha_call_1', 'alpha_hang', { symbol: '510300' })],
    }
    const chunks = scripts[this.scenario]?.[this.calls - 1] ?? textResponse('场景脚本已结束。')
    for (const chunk of chunks) {
      options.signal?.throwIfAborted()
      yield chunk
    }
  }
}

export async function buildMicroSpine({ scenario = process.env.ALPHA_SPIKE_SCENARIO ?? 'default' } = {}) {
  const ctx = new Context()
  await ctx.plugin(LlmRuntime)
  await ctx.plugin(SessionStore)
  await ctx.plugin(SystemPrompt, {
    includeHarnessIdentity: false,
    includeRuntimeContext: false,
    persona: process.env.ALPHA_SPIKE_LIVE_DEMO === '1'
      ? '你是 Alpha 的受控金融研究 Demo Agent。只使用获准金融工具，清楚区分事实、推断与限制；不提供买卖建议。当前 Fixture 只授权 510300。'
      : '你是 Alpha DSH Dependency Spike 的确定性测试 Agent。',
  })
  await ctx.plugin(ToolRuntime, {})
  await ctx.plugin(AgentRegistry)

  ctx.llm.registerAdapter(['alpha-spike'], new DeterministicFinancialAdapter(scenario))
  const registerTool = definition => ctx.tools.register(defineContentToolFixture(definition))
  registerTool({
    name: 'alpha_lookup',
    description: '从 Alpha 测试 Broker 获取一个固定金融对象快照。',
    parameters: {
      symbol: { type: 'string', description: '金融对象代码' },
    },
    async execute({ symbol }) {
      if (symbol !== '510300') throw new Error('OBJECT_NOT_GRANTED')
      return [{ type: 'text', text: JSON.stringify({ symbol, asOf: '2026-08-18', source: 'fixture', status: 'ok' }) }]
    },
  })
  if (scenario === 'missing-evidence') {
    registerTool({
      name: 'alpha_primary', description: '读取主快照并显式返回缺失字段。',
      parameters: { symbol: { type: 'string' } },
      async execute({ symbol }) {
        if (symbol !== '510300') throw new Error('OBJECT_NOT_GRANTED')
        return [{ type: 'text', text: JSON.stringify({ symbol, status: 'partial', missing: ['holdings'] }) }]
      },
    })
    registerTool({
      name: 'alpha_supplement', description: '按字段补取授权范围内证据。',
      parameters: { symbol: { type: 'string' }, field: { type: 'string' } },
      async execute({ symbol, field }) {
        if (symbol !== '510300' || field !== 'holdings') throw new Error('GRANT_SCOPE_VIOLATION')
        return [{ type: 'text', text: JSON.stringify({ symbol, field, status: 'ok', value: 'fixture-holdings' }) }]
      },
    })
  }
  if (scenario === 'retry-parameter') registerTool({
    name: 'alpha_search', description: '以精确参数检索授权金融对象。',
    parameters: { query: { type: 'string' } },
    async execute({ query }) {
      if (query === '沪深300?') return [{ type: 'text', text: JSON.stringify({ status: 'empty' }) }]
      if (query !== '510300') throw new Error('QUERY_NOT_GRANTED')
      return [{ type: 'text', text: JSON.stringify({ status: 'ok', symbol: '510300' }) }]
    },
  })
  if (scenario === 'tool-hang') registerTool({
    name: 'alpha_hang', description: '仅用于验证宿主强制终止挂起工具。',
    parameters: { symbol: { type: 'string' } },
    async execute() { return new Promise(() => {}) },
  })

  await ctx.plugin(AgentLoop, { agents: [], maxParallelToolCalls: 1 })
  await new Promise(resolve => setTimeout(resolve, 25))
  return ctx
}

export function inspectServices(ctx) {
  const allowed = ['llm', 'sessions', 'systemPrompt', 'tools', 'agents', 'agentLoop']
  return {
    allowed: Object.fromEntries(allowed.map(name => [name, ctx.get(name) !== undefined])),
    forbidden: Object.fromEntries(FORBIDDEN_SERVICES.map(name => [name, ctx.get(name) !== undefined])),
    modelVisibleTools: ctx.tools.schemas().map(tool => tool.name),
  }
}
