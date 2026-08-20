import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createRuntimeAttestation } from '../src/attestation.mjs'

const root = resolve(new URL('..', import.meta.url).pathname)
const report = await createRuntimeAttestation(root)
await writeFile(resolve(root, 'evidence/runtime-attestation.json'), `${JSON.stringify(report, null, 2)}\n`)
process.stdout.write(`Attested ${Object.keys(report.files).length} files and ${report.packages.length} DSH packages.\n`)
