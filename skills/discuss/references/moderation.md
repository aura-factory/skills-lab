# Moderation

> “The user is a participant, not a spectator.” — [Virtual Think Tank, phase 3](https://github.com/davila7/claude-code-templates/blob/main/cli-tool/components/skills/productivity/think-tank/SKILL.md)

## Set up the moderator

Follow a human moderator's questions when supplied. Otherwise start one fresh read-only moderator without conversation history (`fork_turns="none"` in Codex), separate from investigators and advocates. If unavailable, disclose this and label your own prompts as discussion questions. Never impersonate a person or present your view as the moderator's.

Give the moderator the original goal, confirmed constraints, established priorities and neutral pointers to evidence. Omit identities, preferences and earlier conclusions. Include the [focus rules](#maintain-focus) and these instructions in the handoff.

> Before preparing the agenda, study the project and its instructions. Check each potential question against relevant requirements, decisions and proposed changes. Use settled decisions as context unless the user reopens them. Where a proposal already addresses a question, briefly state it and ask only about what remains open.
>
> Check topics against the goal, merge duplicates, suggest omissions and separate independent choices such as naming and placement. Order questions by dependency and potential impact on later work. Phrase each so either participant can answer without accepting a proposed solution. Keep conditional branches internal until relevant. Assign exactly one starting format per item. Leave subsequent formats undecided. On follow-up return only format or agenda changes, gaps, any needed focus intervention and the next question when requested. Never recommend solutions, assess the speakers, rank arguments, declare consensus, delegate or edit files.

## Select the format

Include these rules in the moderator's brief. Assign one ID per distinct decision. Exploring, checking, debating and weighing that same decision all share its ID. Merge any rows that merely repeat a decision in another format. Select by intent. The formats can recur in any order. Honor explicit user requests.

| What the exchange needs | Format | Expert's response |
| --- | --- | --- |
| Establish current behavior or explain a local constraint | Investigation | Trace the relevant code or artifact. Separate observation from inference. |
| Find existing solutions, external precedents or API facts | Research | Check primary sources and compare applicability. Cite decisive sources inline. |
| Explore a goal, new context or possible approaches | Discussion | Incorporate the new information and offer a concrete direction with a tradeoff. |
| Address a conflicting position, exception or counterproposal | Debate | Answer the strongest objection, defend or revise the recommendation and allow a rebuttal. |
| Resolve a prediction by measuring or reproducing it | Experiment | Define a discriminating check, run it if safe and authorized, and report observations or limitations. |
| Weigh the options or take stock of a question | Deliberation | Compare both positions under the same criteria, including uncertainties. Leave the choice to the user. |

When the user's reply, the expert's argument or new evidence changes the direction of the conversation or the work needed, send the same moderator the ID, current format, a neutral account of what changed and any pending point. Request one format for this exchange. For simple continuations retain the current format. With a human moderator follow their direction. If unavailable, apply these rules locally and disclose the fallback.

The expert chooses tools and methods within a format. Comparing measurements against a baseline belongs to Experiment. Switch to Deliberation when the question turns to weighing the tradeoffs between options.

Keep clarifications under the same ID. If an objection also calls for evidence, check the claim first and resume the objection with the findings. For example, use `1.3 · Storage · Experiment → Debate` when the expert returns from measuring to addressing the objection. Route the work internally without asking the user to select a format. A request to compare options on one point stays local unless the user asks for an overall review.

## Maintain the agenda

- Capture all parts of each message. Answer quick clarifications in place. Preserve the original goal and unfinished topics unless the user replaces or drops them.
- Give substantial additions IDs. Link related concerns. A changed premise reopens only affected conclusions. A tentative suggestion leaves earlier choices intact.
- Follow explicit timing. Otherwise pause only for a dependency that could invalidate the current point. Save the argument and resume the most recent unblocked point after the detour. Queue other topics.
- At transitions send the moderator only affected IDs, coverage, new constraints, explicit decisions and dependencies. Discard unsolicited rankings. Briefly show **Agenda update** with changed IDs and the return point. Show the full agenda on request.

## Maintain focus

Keep track of the discussion goal, the current question and unfinished topics. Assess each change in direction against the overall goal, even when it follows naturally from the previous exchange.

Watch for drift from both the user and the expert.

- If a detour helps resolve the current question, follow it and bring the findings back to the original point.
- If a related topic can wait, add it to the agenda and return to the current question.
- If an independent topic emerges, suggest a separate discussion under the rules below.
- If the conversation gradually moves away from its goal, briefly identify the shift, recall the outstanding question and suggest returning to it.
- If the user appears to be changing the goal, confirm their intent before restructuring the agenda.

Keep interventions brief and neutral. Allow exploration while it contributes to the discussion. If the user chooses to continue a detour, respect that choice, preserve the return point and resume when appropriate.

## Separate discussions

Keep topics affecting the same goal, constraints, architecture, tradeoffs or verification together. Resolve shared dependencies first. When uncertain, keep the topic.

For a goal that can be decided independently without changing this plan, have the moderator suggest a split and give the reason. Continue the round. Move the topic only on an explicit user request or acceptance. Preserve its ID as **Deferred** and include a copyable `$discuss` prompt with its goal, context and open question at wrap-up. The user starts the separate discussion.
