import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse, stringify } from 'yaml'

export const configs = { codex: 'eval-codex.yaml', agy: 'eval-agy.yaml' }

// Skill-up replaces the entire judges list at case level. Expand the shared
// behavior settings only in the launcher's temporary skill directory.
export function prepareSuite(dir, config, { judgeAgent, judgeModel, smoke = false } = {}) {
  const read = file => parse(readFileSync(join(dir, 'evals', file), 'utf8'))
  const suite = { ...read('suite.yaml'), engine: read(config).engine }
  const file = join(dir, 'evals', config)
  const files = readdirSync(join(dir, 'evals/cases')).filter(f => /\.ya?ml$/.test(f)).sort()
  const cases = new Map(files.map(f => [f.replace(/\.ya?ml$/, ''), 'evals/cases/' + f]))
  if (!cases.size || cases.size !== files.length) throw new Error('Empty suite or duplicate case filename')
  for (const id of suite.smoke ?? []) {
    if (!cases.has(id)) throw new Error('Unknown smoke case: ' + id)
  }
  if (smoke && !suite.smoke?.length) throw new Error('No smoke cases configured in suite.yaml')
  suite.cases.files = smoke ? suite.smoke.map(id => cases.get(id)) : [...cases.values()]
  delete suite.smoke
  const shared = existsSync(join(dir, 'evals/judge.yaml'))
  if (!shared && (judgeAgent || judgeModel)) throw new Error('This suite has no judge.yaml')
  let judge
  if (shared) {
    const { engine, ...settings } = read('judge.yaml')
    const name = judgeAgent ?? engine?.name
    if (!Object.hasOwn(configs, name)) throw new Error('Unknown judge agent: ' + name)
    if (!engine?.model?.name || !engine.model.provider) {
      throw new Error('Set engine.model.provider and engine.model.name in judge.yaml')
    }
    // An explicit switch to a different judge CLI uses that agent's model
    // as a fallback. Runner CLI overrides never enter the judge configuration.
    const adapter = read(configs[name]).engine
    const model = name === engine.name ? engine.model : adapter.model
    judge = { name, model: { ...model, name: judgeModel ?? model.name } }
    if (adapter.custom) judge.custom = adapter.custom
    for (const path of suite.cases.files) {
      if (!/^evals\/cases\/[\w.-]+\.ya?ml$/.test(path)) throw new Error('Invalid case path: ' + path)
      const target = join(dir, path)
      const example = parse(readFileSync(target, 'utf8'))
      const members = example.judges ?? [example.judge]
      for (const member of members) {
        if (member?.type !== 'agent_judge') continue
        if (member.engine || member.model) {
          throw new Error(path + ' must use the shared behavior judge from judge.yaml')
        }
        // Keep per-case criteria and any explicit scoring overrides.
        Object.assign(member, { ...settings, ...member, engine: judge })
      }
      writeFileSync(target, stringify(example, { lineWidth: 0 }))
    }
  }
  writeFileSync(file, stringify(suite, { lineWidth: 0 }))
  return { file, runner: suite.engine, judge }
}
