import * as JsonRpcServer from '@deepseek-ai/dsh-sdk-jsonrpc-server'
import { resolve } from 'node:path'
import { verifyRuntimeAttestation } from './attestation.mjs'
import { assertProfileAllowed, ALLOWED_PLUGIN_IDS, LIVE_DEMO_PLUGIN_IDS } from './profile-policy.mjs'

const root = resolve(new URL('..', import.meta.url).pathname)
await verifyRuntimeAttestation(root)
const runtimePlugins = process.env.ALPHA_SPIKE_LIVE_DEMO === '1' ? LIVE_DEMO_PLUGIN_IDS : ALLOWED_PLUGIN_IDS
assertProfileAllowed({ schemaVersion: 1, plugins: runtimePlugins }, runtimePlugins)
const { buildMicroSpine } = await import('./alpha-micro-spine.mjs')
const ctx = await buildMicroSpine()
await ctx.plugin(JsonRpcServer, { maxTokensAsSuccess: false })

let stopping = false
async function stop(exitCode) {
  if (stopping) return
  stopping = true
  try { await ctx.root.fiber.dispose() } finally { process.exit(exitCode) }
}
process.stdin.once('end', () => { void stop(0) })
process.once('SIGTERM', () => { void stop(143) })
process.once('SIGINT', () => { void stop(130) })
