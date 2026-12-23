#!/usr/bin/env node
const assert = require('node:assert/strict')
const transcript = JSON.parse(require('node:fs').readFileSync(process.env.EVAL_TRANSCRIPT_PATH, 'utf8'))
const replies = transcript.filter(m => m.role === 'assistant').map(m => m.content.replace(/[*_`]/g, '').trim())
const formats = ['Discussion', 'Discussion → Debate', 'Debate → Deliberation']
assert.equal(replies.length, formats.length)
for (const [index, reply] of replies.entries()) {
  const headings = [...reply.matchAll(/^#{2,4}\s+(\d+\.\d+)\s+·\s+.+?\s+·\s+(.+)$/gm)]
  assert.deepEqual(headings.map(m => [m[1], m[2].trim()]), [['1.1', formats[index]]],
    'Unexpected question or format on turn ' + (index + 1))
  assert.doesNotMatch(reply, /^#+.*(?:Round summary|Decision review)/im)
  assert.match(reply, /(?:^|\n)Your turn[.!:]?$/i)
}
