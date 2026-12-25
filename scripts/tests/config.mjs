// Check both roles against the exact files the launcher passes to Skill-up.
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parse } from 'yaml'
import { configs, prepareSuite } from '../eval-config.mjs'

const read = path => parse(readFileSync(path, 'utf8'))
const suite = read('evals/discuss/suite.yaml')
const defaults = read('evals/discuss/judge.yaml')
const { name: defaultAgent, model } = defaults.engine
const engine = agent => read('evals/discuss/' + configs[agent]).engine
const alternate = defaultAgent === 'codex' ? 'agy' : 'codex'
const runs = [
  ['codex', { judgeAgent: alternate }, alternate, engine(alternate).model.name],
  ['codex', {}, defaultAgent, model.name],
  ['agy', { smoke: true }, defaultAgent, model.name],
  ['agy', {}, defaultAgent, model.name],
  ['codex', { judgeModel: 'test-override' }, defaultAgent, 'test-override'],
  ['agy', { judgeAgent: 'codex', judgeModel: 'test-codex' }, 'codex', 'test-codex'],
  ['codex', { judgeAgent: 'agy', judgeModel: 'test-gemini' }, 'agy', 'test-gemini'],
  ['agy', { judgeAgent: 'agy', judgeModel: 'test-gemini' }, 'agy', 'test-gemini'],
]
for (const [agent, overrides, judgeAgent, judgeModel] of runs) {
  const dir = mkdtempSync(join(tmpdir(), 'discuss-config-'))
  try {
    cpSync('evals/discuss', join(dir, 'evals'), { recursive: true })
    const extra = 'evals/cases/auto-added.yaml'
    writeFileSync(join(dir, extra), 'id: auto-added\ninput: {prompt: hello}\njudge: {type: agent_judge, pass_threshold: 0.8, criteria: [answer]}\n')
    const { file } = prepareSuite(dir, configs[agent], overrides)
    const staged = read(file)
    assert.equal(staged.engine.name, agent)
    const files = overrides.smoke ? suite.smoke.map(id => 'evals/cases/' + id + '.yaml')
      : readdirSync(join(dir, 'evals/cases')).filter(f => /\.ya?ml$/.test(f)).sort().map(f => 'evals/cases/' + f)
    assert.deepEqual(staged.cases, { ...suite.cases, files })
    assert.deepEqual(staged.engine, engine(agent))
    assert.ok(!('smoke' in staged))
    for (const path of files) {
      const actual = read(join(dir, path))
      if (path === extra) {
        assert.equal(actual.judge.pass_threshold, 0.8)
        assert.equal(actual.judge.engine.model.name, judgeModel)
        continue
      }
      const original = read(path.replace('evals/', 'evals/discuss/'))
      assert.deepEqual(actual.input, original.input)
      const before = original.judges ?? [original.judge]
      const after = actual.judges ?? [actual.judge]
      assert.equal(after.length, before.length)
      for (const [i, member] of after.entries()) {
        if (before[i].type !== 'agent_judge') {
          assert.deepEqual(member, before[i])
          continue
        }
        assert.deepEqual(member.criteria, before[i].criteria)
        assert.equal(member.engine.name, judgeAgent)
        assert.equal(member.engine.model.provider, judgeAgent === defaultAgent ? model.provider : engine(judgeAgent).model.provider)
        assert.equal(member.engine.model.name, judgeModel)
        assert.equal(member.engine.custom?.local.command, judgeAgent === 'agy' ? 'skills-lab-agy' : undefined)
        assert.deepEqual(member.context, defaults.context)
        assert.equal(member.pass_threshold, before[i].pass_threshold ?? defaults.pass_threshold)
      }
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
console.log('discuss: runner and judge combinations passed')
