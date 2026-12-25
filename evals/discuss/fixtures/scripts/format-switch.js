#!/usr/bin/env node
const assert = require('node:assert/strict')
const transcript = JSON.parse(require('node:fs').readFileSync(process.env.EVAL_TRANSCRIPT_PATH, 'utf8'))
// Skill-up stages each script alone. The last assistant message per logical turn is the reply.
const answers = new Map(transcript.filter(m => m.role === 'assistant').map(m => [m.turn, m.content]))
assert.deepEqual([...answers.keys()], [1, 2, 3], 'Missing or unexpected turn')
const replies = [...answers.values()].map(text => text.replace(/[*_`]/g, '').trim())
const formats = ['Discussion', 'Discussion → Debate', 'Debate → Deliberation']
for (const [index, reply] of replies.entries()) {
  const headings = [...reply.matchAll(/^#{2,4}\s+(\d+\.\d+)\s+·\s+.+?\s+·\s+(.+)$/gm)]
  assert.deepEqual(headings.map(m => [m[1], m[2].trim()]), [['1.1', formats[index]]],
    'Unexpected question or format on turn ' + (index + 1))
  const round = reply.slice(headings[0].index)
  assert.match(round, /^Expert\b[^\n]*[:—–-]\s*\S/im, 'Expected an expert answer in the active round')
  assert.doesNotMatch(reply, /^#+.*(?:Round summary|Decision review)/im)
  assert.match(reply, /(?:^|\n)Your turn[.!:]?$/i)
}
