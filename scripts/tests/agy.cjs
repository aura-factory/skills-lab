const assert = require('node:assert/strict')
const { createInterface } = require('node:readline')
assert.deepEqual(process.argv.slice(2), ['acp', '--sandbox'])
const send = message => console.log(JSON.stringify({ jsonrpc: '2.0', ...message }))
function chunk(text, sessionId = 'abc', sessionUpdate = 'agent_message_chunk') {
  const update = { sessionUpdate, content: { type: 'text', text } }
  send({ method: 'session/update', params: { sessionId, update } })
}
let loaded = false
let mode, model, promptId
const permissions = [
  ['ls -la . ./evals', 'yes'],
  ['ls -la ..', 'no'],
  ['find . -maxdepth 4 -type f -name "*.md" -print', 'yes'],
  ["find ./evals -iname 'skill.md'", 'yes'],
  [`find ${process.cwd()} -type d`, 'yes'],
  ["find . -maxdepth 4 -not -path './.git/*'", 'yes', '.'],
  ['find . -not -path "*/.git/*"', 'yes', process.cwd() + '/'],
  ["ls -la && find . -maxdepth 3 -not -path './.git/*'", 'yes'],
  ['ls -la && find . -delete', 'no'],
  ['ls -la && find . && pwd', 'no'],
  ['find . -not -delete', 'no'],
  ['find . -not -path "*/.git/*" && echo bad', 'no'],
  ['find .. -type f', 'no'],
  ['find ./evals/../.. -name SKILL.md', 'no'],
  ['find . -type f', 'no', '..'],
  ['find ./link -type f', 'no'],
  ['find /tmp -type f', 'no'],
  ['find . -delete', 'no'],
  ['find . -exec touch bad +', 'no'],
  ['find -L . -type f', 'no'],
  ['find . -name "$(pwd)"', 'no'],
  ['find . -name *.md', 'no'],
  ['find . > out', 'no'],
  ['find . | sh', 'no'],
  ['find .\npwd', 'no'],
  ['find . -fprint output', 'no'],
  ['find . -type f; pwd', 'no'],
  ['ls -la && echo unsafe', 'no'],
]
function askPermission() {
  const [command, , Cwd] = permissions[0]
  send({ id: 99, method: 'session/request_permission', params: {
    toolCall: { name: 'run_command', rawInput: { CommandLine: command, Cwd } },
    options: [{ kind: 'allow_once', optionId: 'yes' }, { kind: 'reject_once', optionId: 'no' }],
  } })
}
createInterface({ input: process.stdin }).on('line', line => {
  const { id, method, params, result } = JSON.parse(line)
  switch (method) {
    case 'initialize':
      assert.equal(params.protocolVersion, 1)
      return send({ id, result: { protocolVersion: 1 } })
    case 'session/new':
      assert.equal(params.cwd, process.cwd())
      return send({ id, result: { sessionId: 'abc' } })
    case 'session/load':
      assert.equal(params.sessionId, 'abc')
      loaded = true
      chunk('old reply')
      break
    case 'session/set_mode':
      mode = params.modeId
      break
    case 'session/set_model':
      model = params.modelId
      break
    case 'session/prompt':
      assert.equal(params.sessionId, 'abc')
      assert.equal(mode, 'plan')
      if (params.prompt[0].text === 'fail') return send({ id, error: { code: -1, message: 'prompt failed' } })
      assert.equal(params.prompt[0].text, loaded ? 'second' : 'first')
      assert.equal(model, loaded ? undefined : 'test-model')
      promptId = id
      chunk('thought', 'abc', 'agent_thought_chunk')
      chunk('unrelated', 'xyz')
      chunk(loaded ? 'continu' : 'open')
      return askPermission()
    case undefined:
      assert.equal(id, 99)
      assert.equal(result.outcome.optionId, permissions.shift()[1])
      if (permissions.length) return askPermission()
      chunk('ed')
      return send({ id: promptId, result: { stopReason: 'end_turn' } })
    default:
      assert.fail(method)
  }
  send({ id, result: {} })
})
