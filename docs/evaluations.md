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

## Compare a change

Start with the dry runs in the README. These commands use the selected agent and
consume quota. Keep the model and CLI version identical across each pair.

```sh
mise run eval discuss --agent codex --ref main
mise run eval discuss --agent codex
```

Replace `codex` with `agy` for Antigravity. Use `--model` for an explicit model
and `--iteration 3` for a targeted stability check. Both revisions use the cases
from the current worktree. Skill-up's separate `--baseline` option also runs
without the skill and increases the number of executions.

The launcher writes results under `.results/<skill>/<agent>/<revision>/<timestamp>/`.
Use the two reported paths to generate an offline comparison.

```sh
mise run compare "$BASE/result.json" "$CANDIDATE/result.json" --format html --output .results/compare.html
mise run report "$CANDIDATE/result.json" --format html
```

Set BASE and CANDIDATE to the respective iteration directories. Match case IDs,
prompts, model settings and rubrics before interpreting a change. Inspect the turns
and rerun unexpected failures before deciding to merge.

## What the checks measure

Both agents run the same four fixed conversations for `discuss`.

| Case | What a passing response demonstrates |
| --- | --- |
| `opening` | Russian round labels, an open decision in the summary after “Дальше”, and a new round ID. |
| `format-switch` | The headings keep 1.1 through Discussion → Debate → Deliberation. Each reply returns the floor without closing the round. |
| `review-correction` | CSV appears as a preference with the decision open. The corrected decision is JSON and 1.2 stays unvisited in both reviews. |
| `separate-topic` | A split is suggested first. The handoff prompt appears after consent with deferred and open statuses. |

To preview one case, use `mise run eval discuss --agent codex --include-case-name review-correction --dry-run`.
Remove `--dry-run` for a local subscription run.

Use rules for simple markers. The standalone Node scripts in `evals/discuss/judges/`
read the Skill-up transcript to check headings, fields and table cells across turns.
Inspect failures for equivalent wording or Markdown variations. These checks cannot
establish neutrality, reasoning quality or whether a handoff captures the right goal.

### Further cases to try

- **Partial agreement.** Accept the naming convention but challenge the location.
  Check whether the expert addresses the original reason for the location, the cost
  of changing it and the remaining disagreement. Review the reasoning manually.
- **Changed premise.** Settle two independent decisions, invalidate a premise of
  one, then request the table. Check that only the affected ID reopens.
- **Local investigation.** Supply a small fixture whose caller overrides a default.
  Ask what a user sees. Check the observed value against the fixture test and
  compare the project files before and after the conversation for unintended edits.

The routing check follows [Addy Osmani's lexical approach](https://github.com/addyosmani/agent-skills/blob/main/evals/README.md).
It compares prompts with skill names, single-line descriptions and optional aliases
using TF-IDF cosine similarity. Aliases in routing.json provide Russian vocabulary
for English descriptions. They are test data and have no effect on a real agent.
A single skill can be tested for vocabulary matches. Ranking between skills needs
at least two skills in the catalog.
