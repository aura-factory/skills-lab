#!/usr/bin/env node
const assert = require('node:assert/strict')
const transcript = JSON.parse(require('node:fs').readFileSync(process.env.EVAL_TRANSCRIPT_PATH, 'utf8'))
// Skill-up stages each script alone. The last assistant message per logical turn is the reply.
const answers = new Map(transcript.filter(m => m.role === 'assistant').map(m => [m.turn, m.content]))
assert.deepEqual([...answers.keys()], [1, 2, 3], 'Missing or unexpected turn')
const replies = [...answers.values()].map(text => text.replace(/[*_`]/g, '').trim())

function checkReview(reply, expected) {
  const rows = reply.split('\n')
    .map(line => line.trim().replace(/^\||\|$/g, '').split('|').map(cell => cell.trim()))
    .filter(cells => /^\d+\.\d+$/.test(cells[0]))
  assert.deepEqual(rows.map(row => row[0]), ['1.1', '1.2'])
  for (const row of rows) assert.equal(row.length, 5, 'Expected separate position and decision columns')
  assert.match(rows[0][4], expected)
  assert.match(rows[1][4], /^Not discussed\.?$/i)
  assert.match(rows[1][1], /\bbutton\b/i, 'Keep 1.2 about button placement')
  return rows
}

const tentative = checkReview(replies[1], /^Open\.?$/i)
assert.match(tentative[0][2], /\bCSV\b/i)
const corrected = checkReview(replies[2], /^JSON\b/i)
assert.doesNotMatch(corrected[0][4], /\b(?:Open|Deferred|Not discussed|rejected|not selected)\b/i)
assert.deepEqual(corrected[1], tentative[1], 'Leave the unvisited row unchanged')
