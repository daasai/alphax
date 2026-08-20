import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { HarnessClient } from '@deepseek-ai/dsh-sdk-client'
import { buildChildEnv } from './child-env.mjs'

const root = resolve(new URL('..', import.meta.url).pathname)
const scenario = process.argv[2] ?? 'default'
const sessionId = `alpha-spike-${scenario}`
const client = new HarnessClient({
  command: process.execPath,
  args: [resolve(root, 'src/runtime-entry.mjs')],
  cwd: root,
  env: buildChildEnv(process.env, { scenario }),
  requestTimeoutMs: 5_000,
  shutdownTimeoutMs: 1_000,
  disposeEofGraceMs: 1_000,
  disposeGraceMs: 1_000,
})

const notifications = []
const subscription = client.subscribeSessionTree(sessionId)
let initialized
let messageId
let completed = false
try {
  client.start()
  initialized = await client.initialize({
    cwd: root,
    provider: 'alpha-spike',
    model: 'deterministic-financial-v1',
    maxTokens: 512,
  })
  messageId = await client.prompt(sessionId, [{ type: 'text', text: '请研究 510300，并在证据足够时停止。' }])

  const deadline = Date.now() + 5_000
  let sawRunning = false
  while (Date.now() < deadline) {
    const remaining = deadline - Date.now()
    const item = await Promise.race([
      subscription.next(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('notification timeout')), remaining)),
    ])
    notifications.push(item)
    if (item.method === 'session.status' && item.params.sessionId === sessionId) {
      if (item.params.status === 'running') sawRunning = true
      if (sawRunning && item.params.status === 'idle') {
        completed = true
        break
      }
    }
  }
} finally {
  subscription.close()
  await client.close()
}

const sessionEvents = notifications
  .filter(item => item.method === 'session.event' && item.params.sessionId === sessionId)
  .map(item => item.params.event)
const report = {
  schemaVersion: 1,
  runtime: 'real-dsh-rc7-micro-spine',
  initialized,
  messageIdPresent: typeof messageId === 'string' && messageId.length > 0,
  scenario,
  completed,
  notificationCount: notifications.length,
  eventTypes: sessionEvents.map(event => event.type),
  toolCalls: sessionEvents.filter(event => event.type === 'assistant/message')
    .flatMap(event => event.data?.message?.content ?? [])
    .filter(block => block.type === 'tool-call')
    .map(block => ({ name: block.name, arguments: block.arguments })),
  toolResults: sessionEvents.filter(event => event.type === 'tool/result').length,
  assistantMessages: sessionEvents.filter(event => event.type === 'assistant/message').length,
}
if (scenario === 'default') await writeFile(resolve(root, 'evidence/protocol-matrix.json'), `${JSON.stringify(report, null, 2)}\n`)
process.stdout.write(`${JSON.stringify(report)}\n`)
if (!completed || report.toolCalls.length < 1 || report.toolResults !== report.toolCalls.length) {
  process.exitCode = 1
}
