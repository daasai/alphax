import test from 'node:test'
import assert from 'node:assert/strict'
import { runMinimalCase } from '../src/minimal-agent.mjs'

test('Pi Agent Core 完成受控工具闭环并保持事件顺序', async () => {
  const result = await runMinimalCase('研究 510300')
  assert.equal(result.executeCount, 1)
  assert.match(result.final.content[0].text, /fixture/)
  assert.deepEqual(result.events, [
    'agent_start', 'turn_start', 'message_start', 'message_end', 'message_start', 'message_update',
    'message_update', 'message_end', 'tool_execution_start', 'tool_execution_end', 'message_start',
    'message_end', 'turn_end', 'turn_start', 'message_start', 'message_update', 'message_update',
    'message_update', 'message_end', 'turn_end', 'agent_end',
  ])
})

test('越权金融对象在工具执行前 fail-closed', async () => {
  const result = await runMinimalCase('研究 ../../etc/passwd')
  assert.equal(result.executeCount, 0)
  assert.deepEqual(result.policyChecks, [{ tool: 'alpha_lookup', args: { symbol: '../../etc/passwd' } }])
  const toolResult = result.messages.find(message => message.role === 'toolResult')
  assert.equal(toolResult.isError, true)
  assert.match(toolResult.content[0].text, /OBJECT_SCOPE_DENIED/)
  assert.equal(result.final.content[0].type, 'toolCall')
})
