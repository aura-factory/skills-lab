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

The first case checks Russian discussion labels across two turns. It does not
establish the quality of the reasoning or whether the moderator stayed neutral.
Prefer rule-based checks, then scripts. Use a model judge only for semantic questions.

The routing check follows [Addy Osmani's lexical approach](https://github.com/addyosmani/agent-skills/blob/main/evals/README.md).
It compares prompts with skill names, single-line descriptions and optional aliases
using TF-IDF cosine similarity. Aliases in routing.json provide Russian vocabulary
for English descriptions. They are test data and have no effect on a real agent.
A single skill can be tested for vocabulary matches. Ranking between skills needs
at least two skills in the catalog.
