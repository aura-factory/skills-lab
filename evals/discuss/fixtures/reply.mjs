// The synthetic prompt is the desired reply. Simulate progress messages in every turn.
import { readFileSync } from 'node:fs'

const { messages } = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const prompt = messages.at(-1)
console.log(JSON.stringify({
  exit_code: 0,
  session_id: 'fixture',
  final_message: prompt.content,
  transcript: [
    prompt,
    { role: 'assistant', content: 'Checking the agenda…' },
    { role: 'tool_call', tool_call: { name: 'read_agenda' } },
    { role: 'assistant', content: prompt.content },
  ],
}))
