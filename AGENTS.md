# Skills Lab

- Write skill instructions, shared guidance and Conventional Commit messages in English.
- Use one branch and Git worktree per change. Keep installable files under skills/
  and keep cases, fixtures and routing prompts under evals/ with the same skill name.
- Use mise install and mise run setup in a trusted clone. Run mise run check before pushing.
- Run agent evaluations locally with subscription logins. Keep model calls out of CI.
  Never commit credentials, local results or conversation transcripts.
- Compare main and the candidate with the same worktree scenarios and agent settings.
  Inspect unexpected failures and repeat only the affected cases as needed.
- Release Please manages per-skill SemVer, changelogs and tags such as discuss-v0.2.0.
  Register new skills in release-please-config.json and .release-please-manifest.json.

## Keep evaluations fixed

- When improving a skill, change only its files under `skills/<name>/`. Keep cases,
  prompts, fixtures, routing, judges, thresholds, tests, models, runner settings
  and permissions fixed unless the user explicitly requests a specific change.
- A request to improve a score or fix a failing skill does not authorize changing
  the evaluation. If a check looks wrong, show the original input, observed
  behavior and verdict, explain the proposed correction and wait for approval.
- Keep approved evaluation or infrastructure changes separate from skill edits.
  Preserve the original results and evaluate both versions under the same revised
  conditions. Re-score saved answers only when execution conditions are unchanged.
- Report passes, failures and execution errors against the full case count.
  Show targeted retries separately. Never replace a failed result with a retry
  or present results from different skill versions as one run.
