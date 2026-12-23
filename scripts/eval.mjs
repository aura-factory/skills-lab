import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const [subject, ...options] = process.argv.slice(2)
const validate = subject === '--validate'
const agentIndex = options.indexOf('--agent')
const agent = agentIndex < 0 ? 'codex' : options.splice(agentIndex, 2)[1]
const refIndex = options.indexOf('--ref')
const ref = refIndex < 0 ? undefined : options.splice(refIndex, 2)[1]
if (refIndex >= 0 && !ref) throw new Error('Provide a Git revision after --ref')
const configs = { codex: 'eval.yaml', agy: 'eval-agy.yaml' }
const skills = readdirSync('evals')
if (!validate && (!skills.includes(subject) || !Object.hasOwn(configs, agent))) {
  throw new Error('Usage: mise run eval <skill> [--agent codex|agy] [Skill-up flags]')
}

function execute(skill, config) {
  // Skill-up discovers the skill above evals/. Never put cases in the distributed skill.
  const temp = mkdtempSync(join(tmpdir(), 'skills-lab-'))
  try {
    const dir = join(temp, skill)
    let revision = 'worktree'
    if (ref) {
      revision = execFileSync('git', ['rev-parse', '--verify', '--end-of-options', ref + '^{commit}'], { encoding: 'utf8' }).trim()
      mkdirSync(dir)
      const archive = execFileSync('git', ['archive', revision + ':skills/' + skill], { maxBuffer: 32 * 1024 * 1024 })
      execFileSync('tar', ['-xf', '-', '-C', dir], { input: archive })
    } else {
      cpSync(join('skills', skill), dir, { recursive: true })
    }
    cpSync(join('evals', skill), join(dir, 'evals'), { recursive: true })
    const file = join(dir, 'evals', config)
    const output = resolve('.results', skill, agent, revision.slice(0, 12), new Date().toISOString().replaceAll(':', '-'))
    const args = validate ? ['validate', file] : [
      'run', file, '--output-dir', output,
      ...options,
    ]
    const env = { ...process.env, PATH: resolve('scripts') + ':' + process.env.PATH }
    for (const key of ['OPENAI_API_KEY', 'CODEX_API_KEY', 'GEMINI_API_KEY', 'GOOGLE_API_KEY']) delete env[key]
    if (!validate && !options.includes('--dry-run')) {
      mkdirSync(output, { recursive: true })
      writeFileSync(join(output, 'revision.txt'), revision + '\n')
    }
    execFileSync('skill-up', args, { stdio: 'inherit', env })
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}

if (validate) {
  for (const skill of skills) {
    for (const file of readdirSync(join('evals', skill)).filter(f => /^eval.*\.yaml$/.test(f))) {
      execute(skill, file)
    }
  }
} else {
  if (process.env.CI || options.some(arg => /^--(api-key|output-dir|workspace|engine)(=|$)/.test(arg))) {
    throw new Error('Local runs only. The lab manages authentication, engine and workspace paths.')
  }
  execute(subject, configs[agent])
}
