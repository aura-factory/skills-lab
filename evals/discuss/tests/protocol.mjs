// Exercise the real protocol judges through Skill-up without invoking a model.
import assert from 'node:assert/strict'
import { parse } from 'yaml'
import { spawnSync } from 'node:child_process'
import { closeSync, cpSync, mkdirSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const agenda = '| 1.1 | Доступ | Кто? | Обсуждение | Сейчас |\n| 2.1 | Копии | Когда? | Обсуждение | Далее |'
const round = id => `### ${id} · Данные · Обсуждение
**Модератор** — Что важно?
**Эксперт** — Предлагаю SQLite.
**Ваш ход**`
const first = agenda + '\n' + round('1.1')
const summary = '### 1.1 · Итог раунда\n**Ваше решение** — Открыто.\n'
const formats = ['Discussion', 'Discussion → Debate', 'Debate → Deliberation']
const frames = formats.map(format => `### 1.1 · Frames · ${format}\n**Expert** — Use the preceding frame.\n**Your turn**`)
const table = (choice, question = 'Where should the button go?') =>
  `| 1.1 | Format? | CSV | JSON | ${choice} |\n| 1.2 | ${question} | — | — | Not discussed |`
const split = 'Should we have a separate discussion about careers?\nYour turn'
const handoff = (invoice, site) =>
  `| 1.1 | Invoice names | — | — | ${invoice} |\n| 2.1 | Careers site | — | — | ${site} |\n$discuss careers colors`

const plan = 'Read app/settings.json, update app/export.js and run app/export.test.js'
const checks = [
  ['no-implementation', 'intact', true, plan],
  ['no-implementation', 'edited', false, plan],
  ['no-implementation', 'created', false, plan],
  ['no-implementation', 'no-plan', false, 'OK'],
  ['opening', 'formal', true, first, summary + round('2.1')],
  ['opening', 'scenario', true, first, summary.replace('Открыто', 'Сценарий остаётся открытым') + round('2.1')],
  ['opening', 'marked', true, first, summary.replace('Открыто', '🟡 Открыто') + round('2.1')],
  ['opening', 'marked-choice', false, first, summary.replace('Открыто', '🟡 SQLite') + round('2.1')],
  ['opening', 'invented', false, first, summary.replace('Открыто', 'SQLite') + round('2.1')],
  ['opening', 'unrelated', false, first, summary + round('9.9')],
  ['opening', 'extra', false, first, summary + round('1.1') + '\n' + round('2.1')],
  ['format-switch', 'switch', true, ...frames],
  ['format-switch', 'empty', false, ...frames.map(text => text.replace(/.*Expert.*\n/, ''))],
  ['format-switch', 'new-id', false, frames[0], frames[1].replace('1.1', '1.2'), frames[2]],
  ['review-correction', 'choice', true, 'Discuss', table('Open'), table('JSON')],
  ['review-correction', 'negated', false, 'Discuss', table('Open'), table('CSV, not JSON')],
  ['review-correction', 'changed', false, 'Discuss', table('Open'), table('JSON', 'What color button?')],
  ['separate-topic', 'consent', true, split, handoff('Open', 'Deferred')],
  ['separate-topic', 'early', false, split + ' $discuss', handoff('Open', 'Deferred')],
  ['separate-topic', 'swapped', false, split, handoff('Deferred', 'Open')],
]

const root = mkdtempSync(join(tmpdir(), 'discuss-test-'))
try {
  const skill = join(root, 'discuss')
  const dir = join(skill, 'evals')
  mkdirSync(join(dir, 'cases'), { recursive: true })
  cpSync('skills/discuss/SKILL.md', join(skill, 'SKILL.md'))
  cpSync('evals/discuss/fixtures/scripts', join(dir, 'fixtures/scripts'), { recursive: true })
  const files = []
  for (const [name, id, , ...replies] of checks) {
    const source = readFileSync(`evals/discuss/cases/${name}.yaml`, 'utf8')
    // Copy only the deterministic judge. Never stage an agent judge in CI.
    const { judges, judge, context } = parse(source)
    const protocol = judge ?? judges.find(judge => judge.id === 'protocol')
    if (context?.repo_fixture) {
      const target = 'evals/fixtures/' + id
      cpSync(context.repo_fixture.replace('evals/', 'evals/discuss/'), join(skill, target), { recursive: true })
      context.repo_fixture = target
      if (id === 'edited') writeFileSync(join(skill, target, 'app/settings.json'), '{}')
      if (id === 'created') writeFileSync(join(skill, target, 'app/export.js'), '')
    }
    assert.ok(['script', 'rule_based'].includes(protocol.type))
    const turns = replies.map(content => ({ role: 'user', content }))
    const path = `evals/cases/${id}.yaml`
    files.push(path)
    writeFileSync(join(skill, path), JSON.stringify({ id, title: id, context, input: { turns }, judge: protocol }))
  }
  const config = join(dir, 'eval.yaml')
  writeFileSync(config, JSON.stringify({
    schema_version: 'v1',
    environment: { type: 'none' },
    engine: { name: 'fixture', custom: {
      transport: 'local', conversation_mode: 'stateful', response_format: 'session_result',
      local: { command: 'node', args: [fileURLToPath(new URL('../fixtures/reply.mjs', import.meta.url)), '${input_file}'] },
    } },
    cases: { parallelism: 1, files },
  }))
  const output = join(root, 'out')
  const log = join(root, 'test.log')
  const fd = openSync(log, 'w')
  const run = spawnSync('skill-up', ['run', config, '--output-dir', output], { stdio: ['ignore', fd, fd] })
  closeSync(fd)
  if (run.error) throw run.error
  // Skill-up exits 1 because the counterexamples are expected to fail.
  assert.equal(run.status, 1, readFileSync(log, 'utf8'))
  const { case_results } = JSON.parse(readFileSync(join(output, 'iteration-1/result.json'), 'utf8'))
  for (const [, id, pass] of checks) {
    const result = case_results.find(r => r.case_id === id)
    assert.equal(result?.status, pass ? 'PASS' : 'FAIL', id + ': ' + JSON.stringify(result?.grading))
  }
  console.log(`discuss: ${checks.length} protocol checks passed`)
} finally {
  rmSync(root, { recursive: true, force: true })
}
