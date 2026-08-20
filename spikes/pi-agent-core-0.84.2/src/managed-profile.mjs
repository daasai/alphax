import { createHash, timingSafeEqual } from 'node:crypto'

export const ALLOWED_ENV_KEYS = Object.freeze(['ALPHA_RUN_ID', 'ALPHA_RUNTIME_ATTESTATION', 'DEEPSEEK_API_KEY'])
export const ALLOWED_TOOLS = Object.freeze(['alpha_lookup'])

export function sanitizeEnvironment(source) {
  return Object.fromEntries(ALLOWED_ENV_KEYS.filter(key => typeof source[key] === 'string').map(key => [key, source[key]]))
}

export function createAttestation(profile, secret) {
  return createHash('sha256').update(`${secret}\0${canonical(profile)}`).digest('hex')
}

export function verifyAttestation(profile, expected, secret) {
  if (typeof expected !== 'string' || !/^[a-f0-9]{64}$/.test(expected)) return false
  const actual = createAttestation(profile, secret)
  return timingSafeEqual(Buffer.from(actual, 'hex'), Buffer.from(expected, 'hex'))
}

export function assertManagedProfile(profile, expectedAttestation, secret) {
  if (!verifyAttestation(profile, expectedAttestation, secret)) throw new Error('ATTESTATION_MISMATCH')
  if (profile.network !== 'provider-only') throw new Error('NETWORK_PROFILE_DENIED')
  if (profile.shell !== false || profile.filesystem !== false || profile.dynamicExtensions !== false) {
    throw new Error('CAPABILITY_PROFILE_DENIED')
  }
  if (!Array.isArray(profile.tools) || profile.tools.some(tool => !ALLOWED_TOOLS.includes(tool))) {
    throw new Error('TOOL_PROFILE_DENIED')
  }
  return true
}

export function assertRunScope(boundRunId, requestedRunId) {
  if (typeof boundRunId !== 'string' || boundRunId.length === 0 || requestedRunId !== boundRunId) {
    throw new Error('CROSS_RUN_SESSION_DENIED')
  }
  return true
}

function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`
  }
  return JSON.stringify(value)
}
