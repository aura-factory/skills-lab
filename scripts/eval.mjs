import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { configs, prepareSuite } from './eval-config.mjs'

const [subject, ...options] = process.argv.slice(2)
const validate = subject === '--validate'
function option(flag) {
  const index = options.findIndex(arg => arg === flag || arg.startsWith(flag + '='))
  if (index < 0) return
  const [arg, next] = options.splice(index, options[index] === flag ? 2 : 1)
  const value = next ?? arg.slice(flag.length + 1)
  if (!value.trim() || value.startsWith('--')) throw new Error('Provide a value for ' + flag)
  if (options.some(arg => arg === flag || arg.startsWith(flag + '='))) throw new Error('Duplicate ' + flag)
  return value
}
const smoke = options.includes('--smoke')
if (smoke) options.splice(options.indexOf('--smoke'), 1)
const selected = option('--agent')
const ref = option('--ref')
const judgeAgent = option('--judge-agent')
const judgeModel = option('--judge-model')
const model = option('--model')
if (model) options.push('--model', model)
if (judgeModel && !/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(judgeModel)) {
  throw new Error('Use a bare Codex or ACP model ID for --judge-model')
}
const skills = readdirSync('evals')
if (!validate && (!skills.includes(subject) || (selected && !Object.hasOwn(configs, selected)))) {
  throw new Error('Usage: mise run eval <skill> [--smoke] [--agent codex|agy] [--model ID] [--judge-agent codex|agy] [--judge-model ID] [Skill-up flags]')
}
const dryRun = options.some(arg => ['--dry-run', '--dry-run=true', '--dry-run=1', '--help', '-h'].includes(arg))
const env = { ...process.env, PATH: resolve('scripts') + ':' + process.env.PATH }
for (const key of ['OPENAI_API_KEY', 'CODEX_API_KEY', 'GEMINI_API_KEY', 'GOOGLE_API_KEY']) delete env[key]

function skillUp(args) {
  const result = spawnSync('skill-up', args, { stdio: 'inherit', env })
  if (result.error) throw result.error
  if (result.signal) throw new Error('Skill-up interrupted by ' + result.signal)
  // Failed assertions still produce useful results. Finish the other runs and
  // comparisons before returning a failing exit status to the caller.
  if (result.status !== 0) process.exitCode = 1
  return result.status === 0
}

function compare(runs, destination) {
  const iterations = new Set(runs.flatMap(({ output }) =>
    readdirSync(output).filter(name => /^iteration-\d+$/.test(name))))
  if (!iterations.size) {
    console.error('Cannot compare agents. No iteration results were produced.')
    process.exitCode = 1
  }
  for (const iteration of iterations) {
    const files = runs.map(({ output }) => join(output, iteration, 'result.json'))
    const missing = files.filter(path => !existsSync(path))
    if (missing.length) {
      console.error('Skipping comparison. Missing results:', ...missing)
      process.exitCode = 1
      continue
    }
    mkdirSync(destination, { recursive: true })
    const html = join(destination, iteration + '.html')
    const labels = runs.flatMap(({ label }, i) => [i ? '--candidate-label' : '--baseline-label', label])
    if (skillUp(['compare', ...files, ...labels, '--format', 'html', '--output', html])) {
      console.log('Comparison:', html)
    }
  }
}

function execute(skill) {
  const agents = Object.keys(configs).filter(name => existsSync(join('evals', skill, configs[name])))
  if (!agents.length || (selected && !agents.includes(selected))) {
    throw new Error('No matching agent configuration for ' + skill)
  }
  if (!selected && agents.length > 1 && model) throw new Error('Select one --agent when using --model')
  const revision = ref ? execFileSync('git', ['rev-parse', '--verify', '--end-of-options', ref + '^{commit}'],
    { encoding: 'utf8' }).trim() : 'worktree'
  const stamp = new Date().toISOString().replaceAll(':', '-')
  const outputFor = name => resolve('.results', skill, name, revision.slice(0, 12), stamp)
  const temp = mkdtempSync(join(tmpdir(), 'skills-lab-'))
  try {
    // All runners start from the same skill and unexpanded case files.
    const source = join(temp, 'source')
    if (ref) {
      mkdirSync(source)
      const archive = execFileSync('git', ['archive', revision + ':skills/' + skill], { maxBuffer: 32 * 1024 * 1024 })
      execFileSync('tar', ['-xf', '-', '-C', source], { input: archive })
    } else {
      cpSync(join('skills', skill), source, { recursive: true })
    }
    cpSync(join('evals', skill), join(source, 'evals'), { recursive: true })

    const runs = (selected ? [selected] : agents).map(agent => {
      const dir = join(temp, agent, skill)
      cpSync(source, dir, { recursive: true })
      const { file, runner, judge } = prepareSuite(dir, configs[agent], { judgeAgent, judgeModel, smoke })
      const label = runner.name + ' ' + (model ?? runner.model?.name ?? '(CLI default)')
      return { file, label, judge, output: outputFor(agent) }
    })
    for (const { file, label, judge, output } of runs) {
      console.log('Runner:', label)
      if (judge) console.log('Behavior judge:', judge.name, judge.model.name)
      if (validate) {
        skillUp(['validate', file])
        continue
      }
      if (!dryRun) {
        mkdirSync(output, { recursive: true })
        writeFileSync(join(output, 'revision.txt'), revision + '\n')
      }
      skillUp(['run', file, '--output-dir', output, ...options])
    }
    if (!validate && !dryRun && runs.length > 1) compare(runs, outputFor('compare'))
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}

if (validate) {
  for (const skill of skills) execute(skill)
} else {
  if (process.env.CI || options.some(arg => /^--(api-key|output-dir|workspace|engine)(=|$)/.test(arg))) {
    throw new Error('Local runs only. The lab manages authentication, engine and workspace paths.')
  }
  execute(subject)
}
