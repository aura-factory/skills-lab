# Skills Lab

- Write skill instructions, shared guidance and Conventional Commit messages in English.
- Use one branch and Git worktree per change. Keep installable files under skills/
  and keep cases, fixtures and routing prompts under evals/ with the same skill name.
- Use mise install and mise run setup in a trusted clone. Run mise run check before pushing.
- Run agent evaluations locally with subscription logins. Keep model calls out of CI.
  Never commit credentials, local results or conversation transcripts.
- Compare main and the candidate with the same worktree scenarios and agent settings.
  Inspect unexpected failures and repeat only the affected cases as needed.
- Release Please manages per-skill SemVer, changelogs and tags such as discuss@0.2.0.
  Register new skills in release-please-config.json and .release-please-manifest.json.
