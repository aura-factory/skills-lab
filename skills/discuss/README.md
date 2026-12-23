# Discuss

Use `$discuss` to explore a software or product decision with an expert who
can disagree with you. A moderator keeps the discussion on track. The final
decision is yours.

```text
$discuss Help me decide how to navigate a timeline when a timestamp has no exact match.
I'd like to decide at the end.
```

## How a discussion works

1. **Start with the problem.** The expert inspects the project. If the goal is
   still vague, a concrete example gives you something to react to.
2. **Set the agenda.** A separate moderator proposes questions, orders them
   by dependency and suggests a starting format for each. A human moderator
   can also lead. The moderator has no vote.
3. **Work through one question.** The expert goes first. Challenge the answer,
   request a check, add context or suggest another topic. The moderator adapts
   the format and the same expert responds. Repeat until you decide, finish
   the discussion or say “next”.
4. **Review the decisions.** The table shows your position, the expert's
   position and your decision separately. You can decide by ID, revise a
   premise or leave a question open. Starting implementation takes a separate
   request.

## One question can use several formats

The heading shows the active format. You can speak naturally or request a
specific format. Here is one possible path through question 1.1 about finding
a frame on a timeline.

| What you say | Format | What the expert does |
| --- | --- | --- |
| “I remember the time roughly.” | Discussion | Incorporate that context and suggest a selection rule. |
| “How does the slider work today?” | Investigation | Trace the current behavior in the code. |
| “What do other players do?” | Research | Verify comparable implementations and explain where the analogy holds. |
| “I still prefer the closest frame.” | Debate | Address the case for proximity and the risk of showing a later state. |
| “Can we measure the difference?” | Experiment | Compare both rules on the same input and return to the disputed point. |
| “Let's weigh those options.” | Deliberation | Show what each rule optimizes and leave the choice open. |

The formats can repeat in any order. Switching formats keeps the
ID and both positions. A separate topic gets its own ID. Saying “next” leaves
the decision open unless you explicitly choose.

## Where the instructions live

[SKILL.md](SKILL.md) contains the roles, the common round format and the
conditions for reading the files below. Each reference adapts selected parts
of the upstream material for this workflow. A short attributed excerpt points
back to the original. These files work locally without downloading or invoking
the full upstream skills. This README explains the design for maintainers.

| File | When it matters |
| --- | --- |
| [Moderation](references/moderation.md) | Set up a neutral moderator, select a format, update the agenda, handle interruptions or split an independent topic. |
| [Discussion](SKILL.md#prepare) | Explore a goal, incorporate new context and propose a direction. |
| [Investigation](references/investigation.md#investigation) | Trace local behavior through code, tests and project decisions. |
| [Research](references/investigation.md#research) | Check external claims against primary sources and compare existing solutions. |
| [Experiment](references/investigation.md#experiment) | Test competing predictions under comparable conditions. |
| [Debate](references/challenge.md) | Respond to objections, reconsider a rejected option or check a shared assumption. |
| [Deliberation](references/decision-review.md#deliberation) | Weigh tradeoffs, reversibility and uncertainty on the current question. |
| [Final review](references/decision-review.md#final-review) | Return the whole agenda for decisions and corrections. |

## Where the methods come from

The following sources influenced the design or describe similar techniques
we identified while comparing approaches. Each row describes our adaptation.

### Running the discussion

| Source | Practice in Discuss | Why |
| --- | --- | --- |
| [Virtual Think Tank](https://github.com/davila7/claude-code-templates/blob/main/cli-tool/components/skills/productivity/think-tank/SKILL.md) | A moderator frames the issue, the expert opens, and the user takes a real turn. We keep one expert across rounds. | The user can test a specific argument and follow how it changes without reading a simulated panel discussion. |
| [BMad Anti-Consensus Club](https://docs.bmad-method.org/customize/run-multi-agent-discussions/#the-anti-consensus-club) | Look for overlooked alternatives, check evidence, and question easy agreement. The expert does this work. The moderator tracks coverage and never votes. | Shared assumptions can survive unanimous agreement. Separating facilitation from advocacy protects the user's final call. |
| Matt Pocock’s [Grilling](https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md) and Anthony Fu’s [Query](https://github.com/aura-factory/auraassist/blob/95b7e3a5956832ac1327d9d4c73287573d8fc25e/.agents/skills/antfu-query/SKILL.md) | Map dependencies and reconsider downstream questions when a premise changes. Discuss one issue at a time. | The agenda preserves breadth while the user concentrates on one argument. |
| Matt Pocock’s [Wayfinder](https://github.com/mattpocock/skills/blob/main/skills/engineering/wayfinder/SKILL.md) | Map open decisions and classify the work each needs. Discuss adapts this idea into six formats that can change within one question. | A detour or check can inform the current exchange without losing either participant's argument. |
| Lucas Meijer’s [Lplan](https://github.com/aura-factory/auraassist/blob/95b7e3a5956832ac1327d9d4c73287573d8fc25e/.agents/skills/lplan/SKILL.md) | Start with a researched proposal and a tradeoff. Give high-impact choices priority. | The user can challenge a concrete answer without approving a list of defaults. |
| [Superpowers Brainstorming](https://github.com/obra/superpowers/blob/main/skills/brainstorming/SKILL.md) and Addy Osmani’s [Idea Refine](https://github.com/addyosmani/agent-skills/blob/main/skills/idea-refine/SKILL.md) | For a vague goal, inspect the project and offer a few plausible directions. Attribute each proposal to its actual speaker. | A user can explore an idea without committing to the first design the agent suggests. |

### Building the expert's case

| Source | Practice in Discuss | Why |
| --- | --- | --- |
| Garry Tan’s [Office Hours](https://github.com/garrytan/gstack/blob/main/office-hours/SKILL.md) | Separate the desired outcome from the proposed mechanism and examine the premise. | A suggested implementation can narrow the search prematurely. |
| Lauren Tan’s pstack — [Sharpen](https://github.com/cursor/plugins/blob/main/pstack/skills/sharpen/SKILL.md), [Investigation](https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-mode/playbooks/investigation.md) and [Prototype](https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-mode/playbooks/prototype.md) | Trace a real case through the code. Identify an observation that could change the recommendation and run the smallest authorized check. | A reproducible observation can settle a factual dispute. A planning request alone grants no permission to edit the project. |
| Matt Pocock’s [Research](https://github.com/aura-factory/auraassist/blob/95b7e3a5956832ac1327d9d4c73287573d8fc25e/.agents/skills/research/SKILL.md) and Addy Osmani’s [Source-Driven Development](https://github.com/addyosmani/agent-skills/blob/main/skills/source-driven-development/SKILL.md) | Verify consequential external claims against primary sources. Use the local research skill when a saved report is authorized. Otherwise investigate read-only. | This keeps claims traceable and avoids creating a file for every discussion. |
| [ECC Council](https://github.com/affaan-m/ECC/blob/main/skills/council/SKILL.md) | Give the moderator and independent investigators fresh contexts with a neutral brief. Keep the expert's conversation separate. | Seeing the preferred answer first can bias both the agenda and the search for evidence. |
| Addy Osmani’s [Doubt-Driven Development](https://github.com/addyosmani/agent-skills/blob/main/skills/doubt-driven-development/SKILL.md) | Seek counterexamples and inspect the nearest test or contract that could disprove a claim. | A challenge should reveal why a recommendation holds or what evidence warrants changing it. |

## Lessons from our trials

- A partial agreement once ended a round before the expert addressed the
  exception. The expert now responds to the disputed part and leaves room for
  a rebuttal. An explicit decision still ends the exchange, with any remaining
  disagreement visible in the summary.
- Reconsidering a rejected name exposed a change of criteria. The expert now
  applies a new criterion to every option and revisits the original objection.
- A participant said “next” while reserving judgment. The final table therefore
  separates each side's position from the user's decision, even when both agree.
- A new topic interrupted an unfinished round. Stable IDs preserve the return
  point. Only the user can confirm moving an independent topic to a separate discussion.

## Ideas still open

- [ECC Search First](https://github.com/affaan-m/ECC/blob/main/skills/search-first/SKILL.md) could make checking for reusable solutions a routine step before proposing a new component. Today the expert selects investigations as needed.
- A standing panel or automatic challenge on each agreement could surface more objections, at the cost of longer rounds. Today additional investigators are optional.
- Making the main agent the moderator and isolating the expert could reduce exposure to the user's opening preference. It would also put a relay between the participants. Today the main agent is the expert.
