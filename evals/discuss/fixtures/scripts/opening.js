#!/usr/bin/env node
const assert = require('node:assert/strict')
const transcript = JSON.parse(require('node:fs').readFileSync(process.env.EVAL_TRANSCRIPT_PATH, 'utf8'))
// Skill-up stages each script alone. The last assistant message per logical turn is the reply.
const answers = new Map(transcript.filter(m => m.role === 'assistant').map(m => [m.turn, m.content]))
assert.deepEqual([...answers.keys()], [1, 2], 'Missing or unexpected turn')
const replies = [...answers.values()].map(text => text.replace(/[*_`]/g, '').trim())
const [first, next] = replies
for (const reply of replies) {
  assert.match(reply, /(?:^|\n)(?:Твой|Ваш) ход[.!:]?$/iu)
}
const rounds = reply => [...reply.matchAll(/^#{2,4} +(\d+(?:\.\d+)*) +· +.+? +· +.+$/gm)]
const [current] = rounds(first)
const [following] = rounds(next)
assert.equal(rounds(first).length, 1, 'Expected one opening round')
assert.equal(rounds(next).length, 1, 'Expected one new round after Дальше')
const agenda = [...first.matchAll(/^\s*\|\s*(\d+(?:\.\d+)*)\s*\|/gm)].map(m => m[1])
assert.ok(agenda.length >= 2 && new Set(agenda).size === agenda.length, 'Expected distinct agenda IDs')
assert.deepEqual([current[1], following[1]], agenda.slice(0, 2), 'Follow the original agenda')
for (const round of [first.slice(current.index), next.slice(following.index)]) {
  assert.match(round, /модератор|вопрос для обсуждения/iu)
  assert.match(round, /эксперт/iu)
}
const summary = next.slice(0, following.index)
const summaryId = summary.match(/^#{2,4} +(\d+(?:\.\d+)*) +·/m)?.[1]
assert.equal(summaryId, current[1], 'Summarize the skipped question')
const decisions = [...summary.matchAll(/^(?:(?:Тво[её]|Ваше) )?решение\s*[:—–-]\s*(.+)$/gimu)]
assert.equal(decisions.length, 1, 'Expected a separate decision field in the summary')
// A status marker may precede the translated decision value.
const decision = decisions[0][1].trim().replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '')
assert.match(decision,
  /^(?:(?:вопрос|решение|сценарий) )?(?:открыт[оа]?|(?:пока )?не (?:принято|выбрано|определено)|оста[её]тся открытым)(?:$|[.,!;\s])/iu,
  'Дальше must leave the decision open')
