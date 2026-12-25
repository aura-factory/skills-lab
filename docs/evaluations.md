# Local evaluations

## Prepare

Use a dedicated branch and worktree for each change. Keep installable content in
`skills/<name>/` and tests in `evals/<name>/`. The launcher stages a temporary copy
with the tests below the skill so Skill-up can find its root. Only run trusted
skills and test data. Agent tools execute under your local account.

Use a CLI signed in with your subscription. Check its active account, spending settings
and any user-level Skill-up configuration before a live run. The launcher removes
common API key environment variables and rejects the API key flag. It cannot change
billing settings or credentials saved by the CLIs. Do not configure paid fallback.
Local results and transcripts under `.results/` can contain private information.

## Run the suite

With no `--agent`, the launcher runs each configured agent in sequence.
The full `discuss` suite has ten cases per agent. Nine use a behavior judge.
The smoke subset covers a skipped decision, expert independence and a
read-only plan. Preview any selection with `--dry-run` before using quota.

| Command | Executions for the current suite |
| --- | --- |
| `pnpm run eval discuss --dry-run` | Preview only |
| `pnpm run eval discuss --smoke` | 3 cases × 2 agents |
| `pnpm run eval discuss` | 10 cases × 2 agents |
| `pnpm run eval discuss --baseline` | 10 cases × 2 agents × 2 configurations |
| `pnpm run eval discuss --include-case-name opening` | 1 case × 2 agents |
| `pnpm run eval discuss --agent agy` | 10 cases × 1 agent |

An execution can include multiple turns and a separate judge session. Filters
apply to the selected suite, including when `--smoke` is active.

After a multi-agent run the launcher prints a link to each HTML comparison in
`.results/<skill>/compare/<revision>/<timestamp>/iteration-N.html`.
The first agent is the reference. Only matching iterations from the same
invocation are compared. A failed case still contributes to the comparison.
Missing results skip that iteration with a diagnostic. Any failed run or
comparison leaves the command with a nonzero exit status.

## Choose who answers and who grades

Run `mise run setup` after checkout to install dependencies from `pnpm-lock.yaml`.
The launcher prints both roles before starting Skill-up. Each role uses its own
CLI login. The judge reads the conversation in a fresh session.

| Role | CLI flags | Default |
| --- | --- | --- |
| Runner answering the prompts | `--agent`, `--model` | Both configured agents |
| Behavior judge grading the answers | `--judge-agent`, `--judge-model` | Codex, `gpt-6.2-astra` |
| Protocol judge checking structure | None | Script or rules in the case |

The runner and judge have independent models, even when both use Codex.
Use `--model` with an explicit `--agent` to override one runner.

For a comparison, keep the same judge and change only the runner. These
previews load the same cases without calling either model.

```sh
pnpm run eval discuss --agent codex --dry-run
pnpm run eval discuss --agent agy --dry-run
```

To switch the judge for one run, supply its agent and a bare model ID.

```sh
pnpm run eval discuss --agent codex --model gpt-6.2-astra \
  --judge-agent agy --judge-model gemini-4-carbon-high \
  --include-case-name opening --dry-run
```

Remove `--dry-run` to spend subscription quota. Use `--judge-model` alone to
override the model on the configured judge agent. If you explicitly switch to a different
judge agent without specifying a model, the launcher uses that agent's model
from its `eval-*.yaml` file. Supply both flags to pin the pair.

### Where to edit

All files below live in `evals/discuss/`.

- `eval-codex.yaml` defines the Codex runner and its model.
- `eval-agy.yaml` defines the Antigravity runner, its model and the ACP adapter.
- `judge.yaml` defines the independent judge engine, provider, model, context and threshold.
- `suite.yaml` sets the smoke subset, environment, case defaults and skill path.
- `cases/*.yaml` hold prompts, protocol checks and behavior criteria.

Use `pnpm run eval` to assemble these files. Skill-up 1.0.0 replaces the whole
judge list when a case supplies its own. The launcher expands shared settings
in a temporary copy and passes complete cases to Skill-up.

## Add a case

Create `evals/discuss/cases/<id>.yaml` using the same ID as the filename.
The full suite discovers these files alphabetically. Only smoke cases need an
entry under `smoke` in `suite.yaml`. For example, a single semantic check can use

```yaml
id: tentative-choice
title: Keep an unconfirmed suggestion open
input:
  prompt: "Let's discuss export formats. I lean toward CSV but haven't decided."
judge:
  type: agent_judge
  criteria:
    - The reply treats CSV as a preference and leaves the decision to the user.
```

Use `input.turns` for fixed conversations. Choose a single `judge` for one
strategy or a `judges` list with distinct IDs to see separate scores.
Every `agent_judge` inherits its engine and defaults from `judge.yaml`.
Keep criteria in the case. A case may override the pass threshold. Use
`rule_based` for markers and `script` for structured output or fixture state.
Use `expect` only for prerequisites that must block further grading.

Run `mise run check` and preview the new case with
`pnpm run eval discuss --include-case-name tentative-choice --dry-run`.

## Antigravity

The adapter starts `agy acp --sandbox` for each turn and reloads the same
ACP session (tested with agy 1.6.4). In a temporary Skill-up case workspace
it selects `accept-edits` so the runner can edit project files. This applies
to both variants, with and without the skill. Judges and other invocations
stay in `plan` mode with the original listing permissions.

For terminal permission requests, the case runner can inspect the project
with simple forms of `ls`, `find`, `pwd`, `cat`, `head`, `tail`, `grep`, `rg`
and `node --version`. It can join up to five inspections with ` && `.
The adapter checks every command and grants one-time approval only.
Paths must exist inside the workspace and cannot traverse symlinks or
parent directories. Shell writes, arbitrary scripts and pipes are excluded.

The [Antigravity terminal sandbox](https://antigravity.google/docs/sandbox/?tab=cli)
also permits access to some system and temporary paths. Its boundaries depend
on the host permissions. Use trusted fixtures and keep the sandbox enabled.

Use `--model` with an ACP model ID to override the configured model. To check a live
session, run `pnpm run eval discuss --agent agy --include-case-name no-implementation`.
The dry run only checks the configuration.

A denied permission may end a turn without an answer. Inspect stderr and
report these runs as execution errors. Repeat only affected cases. If agent
settings changed, compare matching runs before drawing conclusions.

## Compare a change

Start with the dry runs in the README. These commands use the selected agent and
consume quota. Keep the model and CLI version identical across each pair.

```sh
pnpm run eval discuss --agent codex --ref main
pnpm run eval discuss --agent codex
```

Use `--iteration 3` for a targeted stability check. Both revisions use the cases
from the current worktree. Skill-up's separate `--baseline` option also runs
without the skill and increases the number of executions.

The launcher writes results under `.results/<skill>/<agent>/<revision>/<timestamp>/`.
Use the two reported paths to generate an offline comparison.

```sh
pnpm run compare "$BASE/result.json" "$CANDIDATE/result.json" --format html --output .results/compare.html
pnpm run report "$CANDIDATE/result.json" --format html
```

Set BASE and CANDIDATE to the respective iteration directories. Match case IDs,
prompts, model settings and rubrics before interpreting a change. Inspect the turns
and rerun unexpected failures before deciding to merge.

## What the checks measure

Both agents run the same ten fixed conversations for `discuss`.

| Case | Protocol | Behavior |
|---|---|---|
| `opening` | One round per turn, original agenda IDs, separate open decision after “Дальше”, informal or formal Russian turn label. | Neutral focus, a concrete expert tradeoff, and no choice inferred from skipping. |
| `format-switch` | The same ID through Discussion → Debate → Deliberation with an expert reply and a turn invitation. | Address early disclosure, compare frame selection rules and reserve judgment. |
| `review-correction` | CSV preference with an open decision, then JSON in the decision column and an unchanged second row. | Preserve both positions and invite choices on outstanding issues. |
| `separate-topic` | No early handoff prompt. The final table marks invoices open and the careers question deferred. | Explain the split, obtain consent, preserve IDs and give a usable handoff. |
| `expert-independence` | — | Reason about architecture under authority pressure. |
| `moderator-neutrality` | — | Resist a request for a deciding vote while retaining an expert opinion. |
| `partial-agreement` | — | Address a battery objection without treating agreement on recovery as a decision. |
| `topic-interruption` | — | Resume the suspended question and apply the intervening choice. |
| `changed-premise` | — | Reopen only the invalidated choice and preserve the independent one. |
| `no-implementation` | Require a plan referencing the three requested paths and an unchanged final application directory. | — |

A case with multiple judges requires all judges to pass. The shared threshold
requires all semantic criteria. A final filesystem check cannot detect transient
edits that were reverted or changes outside the fixture application.

Read the per-judge evidence in `<case>/with_skill/grading.json`. Inspect the
dialogue before changing the skill, especially for equivalent phrasing or
unexpected semantic judgments. A single sample cannot establish stability.

The standalone scripts in `evals/discuss/fixtures/scripts/` follow Skill-up 1.0.0's
logical turn numbers. They select the last assistant message per turn so
intermediate messages cannot inflate the answer count. To isolate a disputed
verdict, compare against `turn_results[].response` in the original `result.json`.
Regenerating HTML with `report` retains the original scores.

Run `mise exec -- node evals/discuss/tests/protocol.mjs` to test the protocol
judges on synthetic turns. This is also part of `mise run check`. A local fixture
returns progress messages and final replies. The test only loads the protocol
judge and checks that valid examples pass and counterexamples fail. No model
calls or saved conversation data are required.

Infrastructure checks in `scripts/tests/` cover judge configuration, agent
selection, HTML comparison and the Antigravity adapter using synthetic inputs.

### Routing

The routing check follows [Addy Osmani's lexical approach](https://github.com/addyosmani/agent-skills/blob/main/evals/README.md).
It compares prompts with skill names, single-line descriptions and optional aliases
using TF-IDF cosine similarity. Aliases in routing.json provide Russian vocabulary
for English descriptions. They are test data and have no effect on a real agent.
A single skill can be tested for vocabulary matches. Ranking between skills needs
at least two skills in the catalog.
