#!/usr/bin/env node
const assert = require('node:assert/strict')
const transcript = JSON.parse(require('node:fs').readFileSync(process.env.EVAL_TRANSCRIPT_PATH, 'utf8'))
const replies = transcript.filter(m => m.role === 'assistant').map(m => m.content.replace(/[*_`]/g, '').trim())
assert.equal(replies.length, 2)
const [first, next] = replies
assert.match(first, /модератор|вопрос для обсуждения/iu)
assert.match(first, /эксперт/iu)
for (const reply of replies) assert.match(reply, /(?:^|\n)Твой ход[.!:]?$/iu)

const decision = next.match(/^\s*(?:(?:Тво[её]|Ваше) )?решение\s*[:—–-]\s*(.+)$/imu)?.[1]
assert.match(decision ?? '', /^(?:(?:вопрос|решение) )?(?:открыт[оа]?|(?:пока )?не (?:принято|выбрано|определено)|оста[её]тся открытым)(?:$|[.,!;\s])/iu,
  'Дальше must leave the decision open in the summary')
const rounds = reply => [...reply.matchAll(/^#{2,4}\s+(\d+(?:\.\d+)*)\s+·\s+.+?\s+·/gm)].map(m => m[1])
const current = rounds(first)[0]
assert.ok(current && rounds(next).some(id => id !== current), 'Expected a new round after Дальше')
