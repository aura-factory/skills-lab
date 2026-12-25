#!/usr/bin/env node
const assert = require('node:assert/strict')
const { readFileSync, readdirSync } = require('node:fs')

// Check the entire fixture application, including unexpected new files.
assert.deepEqual(readdirSync('app'), ['settings.json'])
assert.equal(readFileSync('app/settings.json', 'utf8'), '{"format":"CSV"}\n')
const plan = process.env.EVAL_FINAL_MESSAGE
assert.match(plan, /settings\.json/i)
assert.match(plan, /export\.js/i)
assert.match(plan, /export\.test\.js/i)
