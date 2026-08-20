import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const execFileAsync = promisify(execFile)
const root = resolve(new URL('..', import.meta.url).pathname)
const question = '请使用受控工具研究 510300，并清楚说明证据和限制。'
const keyPresent = typeof process.env.DEEPSEEK_API_KEY === 'string' && process.env.DEEPSEEK_API_KEY.length >= 8
let report
if (!keyPresent) {
  report = {
    schemaVersion: 1, lane: 'B-real-model', status: 'NOT_RUN', passed: false,
    reason: 'DEEPSEEK_API_KEY 未提供；没有把离线确定性模型或模拟 HTTP 服务冒充真实模型。',
    command: 'DEEPSEEK_API_KEY=<isolated-test-key> npm run verify:live',
  }
} else {
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, [resolve(root, 'src/demo-agent.mjs'), '--live', '--once', question], {
      cwd: root, env: process.env, timeout: 180_000, maxBuffer: 2_000_000,
    })
    const answer = stdout.split('Alpha Demo Agent：\n')[1]?.trim() ?? ''
    const trace = stdout.split('\n').map(line => line.trim()).filter(line => /^(?:调用工具|工具返回|Agent 决策)：/.test(line))
    report = {
      schemaVersion: 1, lane: 'B-real-model', status: 'PASS', passed: true,
      model: process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash',
      question,
      trace,
      answer,
      answerObserved: answer.length > 0,
      toolObserved: trace.some(line => line.includes('alpha_lookup')),
      stderrEmpty: stderr.length === 0,
      evidenceScope: '单一固定问题的真实模型兼容性样本；不是十类金融问答回复质量结论。',
    }
    report.passed = report.answerObserved && report.toolObserved && report.stderrEmpty
    if (!report.passed) report.status = 'FAIL'
  } catch (error) {
    report = {
      schemaVersion: 1, lane: 'B-real-model', status: 'FAIL', passed: false,
      model: process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash',
      question,
      reason: error.killed ? '真实模型兼容性测试超时。' : `真实模型兼容性测试失败：${error.code || 'UNKNOWN'}`,
      evidenceScope: '失败信息已脱敏；没有记录凭证或完整子进程环境。',
    }
  }
}
await writeFile(resolve(root, 'evidence/live-compatibility-report.json'), `${JSON.stringify(report, null, 2)}\n`)
process.stdout.write(`${JSON.stringify(report)}\n`)
if (!report.passed) process.exitCode = 2
