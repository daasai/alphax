import { createInterface } from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import { resolve } from 'node:path'
import { HarnessClient } from '@deepseek-ai/dsh-sdk-client'
import { buildChildEnv, buildLiveDemoEnv } from './child-env.mjs'

const root = resolve(new URL('..', import.meta.url).pathname)
const runtime = resolve(root, 'src/runtime-entry.mjs')
const live = process.argv.includes('--live')
const onceIndex = process.argv.indexOf('--once')
const onceQuestion = onceIndex >= 0 ? process.argv.slice(onceIndex + 1).join(' ').trim() : ''

function selectOfflineScenario(question) {
  if (/缺失|补证|持仓结构|成分/.test(question)) return 'missing-evidence'
  if (/重试|查不到|换.*参数|证券代码/.test(question)) return 'retry-parameter'
  return 'stop-when-sufficient'
}

function contentText(message) {
  return (message?.content ?? []).filter(block => block.type === 'text').map(block => block.text).join('')
}

async function runQuestion(question) {
  const scenario = live ? 'default' : selectOfflineScenario(question)
  const env = live ? buildLiveDemoEnv(process.env) : buildChildEnv(process.env, { scenario })
  const client = new HarnessClient({
    command: process.execPath, args: [runtime], cwd: root, env,
    requestTimeoutMs: live ? 30_000 : 5_000, shutdownTimeoutMs: 1_000,
    disposeEofGraceMs: 500, disposeGraceMs: 1_000,
  })
  const sessionId = `demo-${Date.now()}`
  const subscription = client.subscribeSessionTree(sessionId)
  const trace = []
  let finalText = ''
  try {
    client.start()
    await client.initialize({
      cwd: root,
      provider: live ? 'deepseek-official' : 'alpha-spike',
      model: live ? (process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash') : 'deterministic-financial-v1',
      maxTokens: live ? 2_048 : 512,
    })
    await client.prompt(sessionId, [{ type: 'text', text: question }])
    const deadline = Date.now() + (live ? 120_000 : 10_000)
    let running = false
    while (Date.now() < deadline) {
      const item = await Promise.race([
        subscription.next(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('DEMO_RESPONSE_TIMEOUT')), deadline - Date.now())),
      ])
      if (item.method === 'session.status') {
        if (item.params.status === 'running') running = true
        if (running && item.params.status === 'idle') break
      }
      if (item.method !== 'session.event') continue
      const event = item.params.event
      if (event.type === 'tool/call') trace.push(`调用工具：${event.data?.name ?? 'unknown'}`)
      if (event.type === 'tool/result') trace.push(`工具返回：${event.data?.isError ? '失败' : '成功'}`)
      if (event.type === 'assistant/message') {
        for (const block of event.data?.message?.content ?? []) {
          if (block.type === 'tool-call') trace.push(`Agent 决策：${block.name}(${block.arguments})`)
        }
        const text = contentText(event.data?.message)
        if (text) finalText = text
      }
    }
  } finally {
    subscription.close()
    await client.close()
  }
  return { mode: live ? 'live-deepseek' : `offline-${scenario}`, trace: [...new Set(trace)], answer: finalText }
}

async function present(question) {
  const result = await runQuestion(question)
  output.write(`\n模式：${result.mode}\n`)
  for (const line of result.trace) output.write(`  ${line}\n`)
  output.write(`\nAlpha Demo Agent：\n${result.answer || '本轮没有形成可展示回答。'}\n\n`)
  return result
}

if (onceQuestion) {
  const result = await present(onceQuestion)
  if (!result.answer) process.exitCode = 1
} else {
  output.write(live
    ? 'Alpha DSH Demo Agent（真实 DeepSeek 模式；输入 exit 退出）\n'
    : 'Alpha DSH Demo Agent（离线确定性模式；可尝试“补齐 510300 持仓结构”“首次查不到时换参数重试”“研究 510300，证据够了就停止”；输入 exit 退出）\n')
  const rl = createInterface({ input, output })
  try {
    for (;;) {
      const question = (await rl.question('\n你：')).trim()
      if (!question || /^(?:exit|quit|退出)$/i.test(question)) break
      try { await present(question) } catch (error) { output.write(`\n运行失败：${error.message}\n`) }
    }
  } finally { rl.close() }
}

export { runQuestion }
