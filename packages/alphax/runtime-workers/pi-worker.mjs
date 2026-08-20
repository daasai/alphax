import { createHash, randomUUID } from 'node:crypto'
import { createInterface } from 'node:readline'
import { Agent } from '@earendil-works/pi-agent-core'
import { AssistantMessageEventStream, Type } from '@earendil-works/pi-ai'

const input = createInterface({ input: process.stdin })
const pendingTools = new Map()
let activeRunId
let agent

const send = value => process.stdout.write(`${JSON.stringify(value)}\n`)
const canonical = value => Array.isArray(value)
  ? value.map(canonical)
  : value && typeof value === 'object'
    ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => [key, canonical(item)]))
    : value
const hash = value => createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex')

input.on('line', line => {
  let message
  try { message = JSON.parse(line) } catch { process.stderr.write('INVALID_STDIN\n'); process.exitCode = 64; return }
  if (message.type === 'run.submit') void run(message.request)
  if (message.type === 'tool.result') pendingTools.get(message.requestId)?.(message)
  if (message.type === 'run.cancel' && message.runId === activeRunId) agent?.abort()
})

const model = {
  id: 'alpha-pi-worker-deterministic-v1', name: 'Alpha Pi Worker deterministic model',
  api: 'openai-completions', provider: 'alpha-worker', baseUrl: 'memory://alpha', reasoning: false, input: ['text'],
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }, contextWindow: 32000, maxTokens: 1024,
}
const usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0, cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } }
const assistant = (content, stopReason) => ({ role: 'assistant', content, api: model.api, provider: model.provider, model: model.id, usage, stopReason, timestamp: Date.now() })

function streamFn(_model, context) {
  const stream = new AssistantMessageEventStream()
  queueMicrotask(() => {
    const toolResult = context.messages.findLast(message => message.role === 'toolResult')
    if (!toolResult) {
      const call = { type: 'toolCall', id: randomUUID(), name: 'compare_etf', arguments: {} }
      const partial = assistant([], 'pending')
      const message = assistant([call], 'toolUse')
      stream.push({ type: 'start', partial })
      stream.push({ type: 'toolcall_start', contentIndex: 0, partial })
      stream.push({ type: 'toolcall_end', contentIndex: 0, toolCall: call, partial: message })
      stream.push({ type: 'done', reason: 'toolUse', message })
      stream.end(message)
      return
    }
    const text = toolResult.content.filter(item => item.type === 'text').map(item => item.text).join('')
    const message = assistant([{ type: 'text', text: `已根据 AlphaX 受控金融工具完成：${text}` }], 'stop')
    stream.push({ type: 'done', reason: 'stop', message })
    stream.end(message)
  })
  return stream
}

async function run(request) {
  if (activeRunId) { process.stderr.write('SECOND_RUN_DENIED\n'); process.exit(65); return }
  const { envelope, input: runtimeInput } = request
  const attestationSecret = process.env.ALPHA_PI_ATTESTATION_SECRET
  const expectedAttestation = hash({
    secret: attestationSecret,
    runId: envelope.runId,
    userScopeHash: envelope.userScopeHash,
    profileRef: envelope.profileRef,
    modelPolicyRef: envelope.modelPolicyRef,
    toolGrants: envelope.toolGrants,
    budget: envelope.budget,
    expiresAt: envelope.expiresAt,
  })
  if (!attestationSecret || request.attestation !== expectedAttestation) {
    process.stderr.write('ATTESTATION_MISMATCH\n')
    process.exit(66)
    return
  }
  activeRunId = envelope.runId
  let sequence = 0
  let authoritativeAnswer
  const event = (type, payload) => {
    const value = { schemaVersion: 'alpha-runtime/v1', eventId: randomUUID(), runId: envelope.runId, sequence: sequence++, type, occurredAt: new Date().toISOString(), payloadHash: hash(payload), payload }
    send({ type: 'runtime.event', event: value })
  }
  send({ type: 'run.accepted', runId: envelope.runId, sessionId: `pi-${process.pid}-${envelope.runId}` })
  event('run.started', { purpose: envelope.purpose, profileRef: envelope.profileRef, runtime: 'pi-agent-core@0.84.2' })
  event('plan.updated', { actions: ['识别问题对象与口径', '通过受控金融工具核验事实', '依据证据生成候选答案并交由 Final Gate 校验'] })
  agent = new Agent({
    initialState: {
      systemPrompt: '只可使用 AlphaX 授权工具；不得自行访问网络、文件、数据库或产品写接口。',
      model, thinkingLevel: 'off', messages: [],
      tools: [{
        name: 'compare_etf', label: 'Compare ETF', description: '由 AlphaX Financial Tool Gateway 执行 ETF 比较。',
        parameters: Type.Object({}), executionMode: 'sequential',
        execute: async (_callId, args) => {
          const requestId = randomUUID()
          event('tool.requested', { toolId: 'compare_etf', requestId })
          send({ type: 'tool.request', request: { requestId, runId: envelope.runId, toolId: 'compare_etf', arguments: args } })
          const response = await new Promise(resolve => pendingTools.set(requestId, resolve))
          pendingTools.delete(requestId)
          if (response.error) throw new Error(response.error)
          authoritativeAnswer = response.result.answer
          event('tool.completed', { toolId: 'compare_etf', requestId, evidence: response.result.evidence ?? {} })
          return { content: [{ type: 'text', text: response.result.content }], details: { requestId } }
        },
      }],
    },
    streamFn,
    toolExecution: 'sequential',
    beforeToolCall: async ({ toolCall }) => toolCall.name === 'compare_etf' ? undefined : { block: true, reason: 'TOOL_NOT_GRANTED', terminate: true },
  })
  try {
    await agent.prompt(runtimeInput.query)
    if (!authoritativeAnswer || authoritativeAnswer.artifactId !== runtimeInput.artifactId) throw new Error('PI_AUTHORITATIVE_ANSWER_MISSING')
    const proposal = { proposalId: randomUUID(), runId: envelope.runId, artifactId: runtimeInput.artifactId, answer: authoritativeAnswer, createdAt: new Date().toISOString() }
    event('proposal.created', { proposal })
    event('run.completed', { proposalId: proposal.proposalId })
    input.close()
  } catch (error) {
    event('run.failed', { code: error instanceof Error ? error.message : String(error) })
    input.close()
    process.exitCode = 1
  }
}
