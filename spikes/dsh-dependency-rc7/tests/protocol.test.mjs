import test from 'node:test'
import assert from 'node:assert/strict'
import { PassThrough } from 'node:stream'
import { readFile } from 'node:fs/promises'
import { JsonRpcLineTransport } from '@deepseek-ai/dsh-sdk-protocol'
import { assertJsonRpcStdoutLine } from '../src/strict-jsonrpc-guard.mjs'
import { assertRunScopedTrace } from '../src/trace-policy.mjs'

test('协议 transport 使用一行一帧 JSON-RPC，畸形行不会污染下一帧', async () => {
  const input = new PassThrough()
  const output = new PassThrough()
  const frames = []
  output.setEncoding('utf8').on('data', chunk => frames.push(chunk))
  const transport = new JsonRpcLineTransport(input, output)
  transport.onRequest(async method => ({ method }))
  transport.start()
  input.write('{not-json}\n')
  input.write('{"jsonrpc":"2.0","id":1,"method":"probe"}\n')
  await new Promise(resolve => setTimeout(resolve, 20))
  assert.match(frames.join(''), /"id":1/)
  assert.match(frames.join(''), /"method":"probe"/)
  transport.close()
})

test('stdout guard 对任意非 JSON-RPC 输出 fail-closed', () => {
  assert.doesNotThrow(() => assertJsonRpcStdoutLine('{"jsonrpc":"2.0","id":1,"result":{}}'))
  assert.throws(() => assertJsonRpcStdoutLine('debug log'), /STDOUT_PROTOCOL_POLLUTION/)
  assert.throws(() => assertJsonRpcStdoutLine('{"hello":"world"}'), /STDOUT_PROTOCOL_POLLUTION/)
})

test('事件归属、未知通知、重复与乱序工具结果 fail-closed', () => {
  const call = { method: 'session.event', params: { sessionId: 'run-a', event: { type: 'tool/call', data: { callId: 'c1' } } } }
  const result = { method: 'session.event', params: { sessionId: 'run-a', event: { type: 'tool/result', data: { callId: 'c1' } } } }
  assert.deepEqual(assertRunScopedTrace([call, result], 'run-a'), { notificationCount: 2, toolCalls: 1, toolResults: 1 })
  assert.throws(() => assertRunScopedTrace([{ ...call, params: { ...call.params, sessionId: 'run-b' } }], 'run-a'), /CROSS_RUN_EVENT_DENIED/)
  assert.throws(() => assertRunScopedTrace([{ method: 'debug.log', params: {} }], 'run-a'), /UNKNOWN_NOTIFICATION/)
  assert.throws(() => assertRunScopedTrace([result], 'run-a'), /ORPHAN_OR_DUPLICATE_TOOL_RESULT/)
  assert.throws(() => assertRunScopedTrace([call, call], 'run-a'), /DUPLICATE_TOOL_CALL/)
})

test('rc.7 公开协议没有 cancel 或 session close 方法', async () => {
  const source = await readFile(new URL('../node_modules/@deepseek-ai/dsh-sdk-protocol/lib/types/types.d.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(source, /session\/(?:cancel|close)/)
  assert.doesNotMatch(source, /\bcancel\b/i)
})
