// Lexical routing checks inspired by addyosmani/agent-skills, evals/README.md.
// Aliases are explicit vocabulary for this offline approximation only.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const tokens = text => (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
  .filter(word => word.length > 2 && !['the', 'and', 'for', 'with', 'это', 'для'].includes(word))

const catalog = readdirSync('skills').map(name => {
  const skill = readFileSync(`skills/${name}/SKILL.md`, 'utf8')
  const description = skill.split(/^---\s*$/m)[1]?.match(/^description: +(.+)$/m)?.[1]
  assert(description, `${name}: expected a single-line description`)
  const { aliases = [], trigger } = JSON.parse(readFileSync(`evals/${name}/routing.json`, 'utf8'))
  return { name, trigger, words: tokens([name, description, ...aliases].join(' ')) }
})

const idf = new Map()
for (const { words } of catalog) {
  for (const word of new Set(words)) idf.set(word, (idf.get(word) ?? 0) + 1)
}
for (const [word, count] of idf) idf.set(word, 1 + Math.log((1 + catalog.length) / (1 + count)))

function vector(words) {
  const weights = new Map()
  for (const word of words) weights.set(word, (weights.get(word) ?? 0) + (idf.get(word) ?? 0))
  const length = Math.hypot(...weights.values()) || 1
  return new Map([...weights].map(([word, weight]) => [word, weight / length]))
}

function rank(prompt) {
  const query = vector(tokens(prompt))
  return catalog.map(({ name, words }) => {
    let score = 0
    for (const [word, weight] of vector(words)) score += weight * (query.get(word) ?? 0)
    return { name, score }
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score)
}

for (const { name, trigger } of catalog) {
  assert(trigger.positive.length && trigger.negative.length, `${name}: supply both prompt types`)
  for (const { prompt, top_k = 1 } of trigger.positive) {
    const matches = rank(prompt)
    const score = matches.find(item => item.name === name)?.score
    assert(score && matches.filter(item => item.score >= score).length <= top_k,
      `${name} outside unambiguous top ${top_k}: ${prompt}`)
  }
  for (const { prompt, owner } of trigger.negative) {
    const matches = rank(prompt)
    const score = matches.find(item => item.name === name)?.score ?? 0
    assert(!score || score < matches[0].score, `${name} unexpectedly ranked first: ${prompt}`)
    if (owner) assert(matches.find(item => item.name === owner)?.score > score, `Expected ${owner}: ${prompt}`)
  }
  console.log(`${name}: ${trigger.positive.length} positive and ${trigger.negative.length} negative routing checks passed`)
}
