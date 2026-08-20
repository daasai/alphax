import { buildMicroSpine, inspectServices } from './alpha-micro-spine.mjs'

const ctx = await buildMicroSpine()
try {
  process.stdout.write(`${JSON.stringify(inspectServices(ctx))}\n`)
} finally {
  await ctx.fiber.dispose()
}
