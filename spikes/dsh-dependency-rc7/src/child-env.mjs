const SAFE_KEYS = ['PATH']
const SAFE_SCENARIOS = new Set(['default', 'missing-evidence', 'retry-parameter', 'stop-when-sufficient', 'hang', 'tool-hang'])

export function buildChildEnv(parent = process.env, options = {}) {
  const env = {
    ...Object.fromEntries(SAFE_KEYS.filter(key => parent[key] !== undefined).map(key => [key, parent[key]])),
    LANG: 'C.UTF-8',
    NODE_NO_WARNINGS: '1',
  }
  if (options.scenario !== undefined) {
    if (!SAFE_SCENARIOS.has(options.scenario)) throw new Error(`SCENARIO_NOT_ALLOWED: ${options.scenario}`)
    env.ALPHA_SPIKE_SCENARIO = options.scenario
  }
  return env
}

export function buildLiveDemoEnv(parent = process.env) {
  const apiKey = parent.DEEPSEEK_API_KEY
  if (typeof apiKey !== 'string' || apiKey.length < 8 || /[\r\n]/.test(apiKey)) throw new Error('DEEPSEEK_API_KEY_REQUIRED')
  return { ...buildChildEnv(parent), DEEPSEEK_API_KEY: apiKey, ALPHA_SPIKE_LIVE_DEMO: '1' }
}
