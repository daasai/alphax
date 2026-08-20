import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, access, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { isAbsolute, resolve } from 'node:path'
import { createNodeSqliteFactory, SqliteSessionRepository } from '@earendil-works/pi-session-backend-sqlite-node'
import { ok } from '@earendil-works/pi-agent-core'

const env = {
  absolutePath: async path => ok(isAbsolute(path) ? path : resolve(path)),
  createDir: async path => { await mkdir(path, { recursive: true }); return ok(undefined) },
  exists: async path => { try { await access(path); return ok(true) } catch { return ok(false) } },
}

test('SQLite Session 关闭后可由新 repository 恢复 canonical entries', async () => {
  const dir = await mkdtemp(resolve(tmpdir(), 'alpha-pi-session-'))
  const databasePath = resolve(dir, 'sessions.db')
  const options = { env, sqlite: createNodeSqliteFactory(), databasePath }
  let metadata
  try {
    const first = new SqliteSessionRepository(options)
    const session = await first.create({ cwd: '/alpha/run-1', metadata: { owner: 'user-1' } })
    await session.appendMessage({ role: 'user', content: [{ type: 'text', text: '研究 510300' }], timestamp: 1 })
    await session.appendCustomEntry('alpha_evidence_ref', { evidenceId: 'ev-1', hash: 'sha256:fixture' })
    metadata = await session.getMetadata()
    await first.close()

    const second = new SqliteSessionRepository(options)
    const reopened = await second.open(metadata)
    const entries = await reopened.findEntries()
    assert.equal(entries.length, 2)
    assert.equal(entries.some(entry => entry.type === 'message'), true)
    const evidence = entries.find(entry => entry.type === 'custom')
    assert.deepEqual(evidence.data, { evidenceId: 'ev-1', hash: 'sha256:fixture' })
    await second.close()
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('crash-tail 保留未完成 operation，恢复后可显式终结且证据引用不丢失', async () => {
  const dir = await mkdtemp(resolve(tmpdir(), 'alpha-pi-crash-tail-'))
  const options = { env, sqlite: createNodeSqliteFactory(), databasePath: resolve(dir, 'sessions.db') }
  try {
    const first = new SqliteSessionRepository(options)
    const session = await first.create({ cwd: '/alpha/run-crash' })
    await session.appendCustomEntry('alpha_evidence_ref', { evidenceId: 'ev-crash', hash: 'sha256:crash' })
    await session.appendRecord({
      type: 'operation_started', id: 'run-crash', lane: 'main', sourceLeafId: null,
      intent: { kind: 'run', originalPrompt: [], initialMessages: [] },
    })
    const metadata = await session.getMetadata()
    await first.close()

    const second = new SqliteSessionRepository(options)
    const reopened = await second.open(metadata)
    const open = await reopened.findOpenOperations('main', { limit: 2 })
    assert.deepEqual(open.map(record => record.id), ['run-crash'])
    assert.equal((await reopened.findEntries({ customType: 'alpha_evidence_ref' }))[0].data.evidenceId, 'ev-crash')
    await reopened.appendRecord({
      type: 'operation_finished', id: 'finish-crash', lane: 'main', runId: 'run-crash',
      outcome: 'failed', error: { code: 'WORKER_CRASH', message: 'recovered by AlphaX' },
    })
    assert.deepEqual(await reopened.findOpenOperations('main', { limit: 2 }), [])
    await second.close()
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('compaction entry 可携带稳定 evidenceId，原始证据条目仍可独立寻址', async () => {
  const dir = await mkdtemp(resolve(tmpdir(), 'alpha-pi-compaction-'))
  const options = { env, sqlite: createNodeSqliteFactory(), databasePath: resolve(dir, 'sessions.db') }
  try {
    const repository = new SqliteSessionRepository(options)
    const session = await repository.create({ cwd: '/alpha/run-compact' })
    await session.appendCustomEntry('alpha_evidence_ref', { evidenceId: 'ev-compact', hash: 'sha256:compact' })
    await session.appendEntry({
      type: 'compaction', id: 'compaction-1', summary: '结论引用证据 [ev-compact]。',
      retainedTail: [], tokensBefore: 8000,
    }, 'main')
    const compaction = (await session.findEntries({ type: 'compaction' }))[0]
    const evidence = (await session.findEntries({ customType: 'alpha_evidence_ref' }))[0]
    assert.match(compaction.summary, new RegExp(evidence.data.evidenceId))
    assert.equal(evidence.data.hash, 'sha256:compact')
    await repository.close()
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
