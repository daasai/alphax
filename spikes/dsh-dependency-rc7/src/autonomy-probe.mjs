import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { buildChildEnv } from './child-env.mjs'

const execFileAsync = promisify(execFile)
const root = resolve(new URL('..', import.meta.url).pathname)
const cases = [
  { scenario: 'missing-evidence', expected: ['alpha_primary', 'alpha_supplement'], decision: '发现缺失字段后补证' },
  { scenario: 'retry-parameter', expected: ['alpha_search', 'alpha_search'], decision: '首次无结果后修改参数重试' },
  { scenario: 'stop-when-sufficient', expected: ['alpha_lookup'], decision: '证据充分后主动停止' },
]
const results = []
for (const item of cases) {
  const { stdout, stderr } = await execFileAsync(process.execPath, [resolve(root, 'src/client-probe.mjs'), item.scenario], {
    cwd: root, env: buildChildEnv(), timeout: 10_000,
  })
  const run = JSON.parse(stdout)
  const actual = run.toolCalls.map(call => call.name)
  results.push({ ...item, actual, completed: run.completed, passed: run.completed && JSON.stringify(actual) === JSON.stringify(item.expected), stderr })
}
const report = {
  schemaVersion: 1,
  method: '确定性模型控制下一步工具选择；宿主只提供能力，不编码场景工作流',
  limitation: '证明 DSH Agent Loop 支持动态多步路径，不代表真实模型在开放输入上的质量',
  cases: results,
  passed: results.every(result => result.passed && result.stderr === ''),
}
await writeFile(resolve(root, 'evidence/autonomy-report.json'), `${JSON.stringify(report, null, 2)}\n`)
process.stdout.write(`${JSON.stringify(report)}\n`)
if (!report.passed) process.exitCode = 1
