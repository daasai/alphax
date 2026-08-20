export const ALLOWED_PLUGIN_IDS = Object.freeze([
  'llm', 'sessions', 'system-prompt', 'tools', 'agents', 'agent-loop', 'sdk-jsonrpc-server',
])
export const LIVE_DEMO_PLUGIN_IDS = Object.freeze([...ALLOWED_PLUGIN_IDS, 'llm-deepseek'])

const FORBIDDEN = /(?:shell|bash|terminal|subprocess|filesystem|\bfs\b|web|http|mcp|loader|prisma|tushare|commit)/i

export function assertProfileAllowed(profile, allowlist = ALLOWED_PLUGIN_IDS) {
  if (!profile || profile.schemaVersion !== 1 || !Array.isArray(profile.plugins)) throw new Error('PROFILE_INVALID')
  const unknown = profile.plugins.filter(id => !allowlist.includes(id))
  const forbidden = profile.plugins.filter(id => FORBIDDEN.test(id))
  if (unknown.length || forbidden.length) throw new Error(`PROFILE_DENIED:${[...new Set([...unknown, ...forbidden])].join(',')}`)
  return Object.freeze({ ...profile, plugins: Object.freeze([...profile.plugins]) })
}
