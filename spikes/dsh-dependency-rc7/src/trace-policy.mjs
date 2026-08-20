const ALLOWED_METHODS = new Set(['session.event', 'session.status', 'subagent.started', 'subagent.finished'])

export function assertRunScopedTrace(notifications, expectedSessionId) {
  const toolCalls = new Set()
  const toolResults = new Set()
  for (const item of notifications) {
    if (!ALLOWED_METHODS.has(item.method)) throw new Error(`UNKNOWN_NOTIFICATION:${item.method}`)
    const sessionIds = [item.params?.sessionId, item.params?.parentSessionId, item.params?.childSessionId].filter(Boolean)
    if (sessionIds.some(id => id !== expectedSessionId)) throw new Error('CROSS_RUN_EVENT_DENIED')
    const event = item.params?.event
    if (event?.type === 'tool/call') {
      const id = event.data?.callId ?? event.data?.id
      if (!id || toolCalls.has(id)) throw new Error('DUPLICATE_TOOL_CALL')
      toolCalls.add(id)
    }
    if (event?.type === 'tool/result') {
      const id = event.data?.callId ?? event.data?.id
      if (!id || !toolCalls.has(id) || toolResults.has(id)) throw new Error('ORPHAN_OR_DUPLICATE_TOOL_RESULT')
      toolResults.add(id)
    }
  }
  return { notificationCount: notifications.length, toolCalls: toolCalls.size, toolResults: toolResults.size }
}
