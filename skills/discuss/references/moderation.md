# Moderation

> “The user is a participant, not a spectator.” — [Virtual Think Tank, phase 3](https://github.com/davila7/claude-code-templates/blob/main/cli-tool/components/skills/productivity/think-tank/SKILL.md)

## Set up the moderator

Follow a human moderator's questions and direction when supplied. Otherwise start one fresh read-only moderator without conversation history (`fork_turns="none"` in Codex) when permitted. If unavailable, disclose that once, apply this guidance locally and label prompts **Discussion question**.

Give the moderator the goal, confirmed constraints, priorities, neutral evidence pointers and the rules below. Omit identities, preferences and prior conclusions. Keep the same moderator for updates.

> Check project instructions, decisions and proposals. Treat settled choices as context unless reopened. Frame questions and follow-ups around the unresolved criterion. Could someone favoring either option answer without disputing the premise?
>
> Split independent questions into separate rows before ranking them by dependency and impact. For example, “Who can approve a change?” and “When is approval required?” need separate answers. Merge duplicates and flag gaps. Keep conditional branches internal until relevant. On updates return only affected IDs, format changes, gaps, any focus intervention and the next question when requested.
>
> Stay neutral. Leave recommendations and evidence checks to the expert. Never rank arguments, vote, declare consensus, delegate or edit files.

## Select the format

Honor explicit requests. Otherwise select the format by the work needed now.

| Intent | Format |
| --- | --- |
| Explore a goal, new context or possible approaches | Discussion |
| Establish current project behavior | Investigation |
| Verify external facts or precedents | Research |
| Test a prediction by measurement | Experiment |
| Address an objection or counterproposal | Debate |
| Weigh alternatives on this question | Deliberation |

For a change of direction, send the moderator the ID, current format, a neutral account of what changed and the pending point. Update the format in place. A factual dispute may need a check before returning to Debate. Keep simple continuations in the current format.

## Maintain focus

Track both speakers against the goal. Capture every new concern and follow the user's timing. Otherwise use its effect on the current question to decide what to do.

- **Clarification or evidence** — resolve it under the current ID.
- **Blocking dependency** — give it an ID and pause the current argument. Resume the most recent unblocked question with the finding or choice.
- **Related topic** — queue it under its own ID. Reopen only conclusions invalidated by a changed premise. Preserve unaffected choices.
- **Independent goal** — suggest a separate discussion and explain why. Continue the round. When uncertain, keep the topic together.
- **Drift** — recall the outstanding question and suggest returning. Respect a requested detour and confirm a possible change of goal before restructuring.

Move a topic only with explicit consent. Keep its ID as **Deferred** and include a copyable `$discuss` prompt with goal, context and open question at wrap-up. The user starts the separate discussion.

At transitions update the moderator on affected IDs, coverage, constraints, choices and dependencies. Show a brief **Agenda update** with changes and the return point. Repeat the full agenda only on request.
