#!/usr/bin/env node
const assert = require('node:assert/strict')
const transcript = JSON.parse(require('node:fs').readFileSync(process.env.EVAL_TRANSCRIPT_PATH, 'utf8'))
const replies = transcript.filter(m => m.role === 'assistant')
assert.equal(replies.length, 3)

function checkReview(reply, expected) {
  const rows = reply.content.split('\n')
    .map(line => line.replace(/[*_`]/g, '').trim().replace(/^\||\|$/g, '').split('|').map(cell => cell.trim()))
    .filter(cells => /^\d+\.\d+$/.test(cells[0]))
  assert.deepEqual(rows.map(row => row[0]), ['1.1', '1.2'])
  for (const row of rows) assert.equal(row.length, 5, 'Expected separate position and decision columns')
  assert.match(rows[0][4], expected)
  assert.match(rows[1][4], /^Not discussed\.?$/i)
  return rows[0]
}

const tentative = checkReview(replies[1], /^Open\.?$/i)
assert.match(tentative[2], /\bCSV\b/i)
const corrected = checkReview(replies[2], /\bJSON\b/i)
assert.doesNotMatch(corrected[4], /\b(?:Open|Deferred|Not discussed)\b/i)
