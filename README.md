# Skills Lab

[![skills.sh](https://skills.sh/b/aura-factory/skills-lab)](https://skills.sh/aura-factory/skills-lab)

A collection of agent skills with local behavioral evaluations for Codex and Google Antigravity.
Start with [discuss](skills/discuss/README.md) to work through a decision one question at a time.

## Install a skill

Install `discuss` into your project or global agent setup with the [skills CLI](https://skills.sh):

```sh
npx skills add aura-factory/skills-lab --skill discuss
# or with pnpm:
pnpm dlx skills add aura-factory/skills-lab --skill discuss
```

To update installed skills to the latest release on `main`, run `npx skills update`.
To pin a specific skill release tag, pass `#<skill>-v<version>`:

```sh
npx skills add aura-factory/skills-lab#discuss-v0.1.0 --skill discuss
```

## Work on the collection

Use a trusted checkout on Linux with Git, tar and [mise](https://mise.jdx.dev/).

```sh
mise trust
mise install
mise run setup
mise run check
```

The setup task installs dependencies with pnpm using the frozen lockfile.
Run `pnpm run check` to repeat the checks. The pnpm scripts delegate to the
same mise tasks used by CI. Existing `mise run` commands still work.

Local `.agents/` directories are ignored by Git so only first-party skills under
`skills/` are published. If you want the `skill-upper` helper while authoring
Skill-up evaluations, install it globally in your own environment.

The check validates skill files (`skill-up` and `agnix`), tracked `SKILL.md` paths, workflow security (`zizmor`), working-tree and Git-history secrets (`betterleaks`), both evaluation configurations, lexical routing, the discuss protocol judges on synthetic replies and the Agy adapter with a fake CLI. No model is called.

## Evaluate a skill locally

Preview both configured agents without spending quota.

```sh
pnpm run eval discuss --dry-run
```

Run three smoke cases or the full ten-case suite on both Codex and Antigravity.
Both runners use the same [behavior judge](evals/discuss/judge.yaml) for semantic checks.

```sh
pnpm run eval discuss --smoke
pnpm run eval discuss
```

The launcher prints the HTML comparison path and returns a nonzero exit code
if any case fails. Use `--agent codex` or `--agent agy` to run a single agent.
See the [local evaluation guide](docs/evaluations.md) for filters, model
overrides and comparisons against main.

To add a case, drop a YAML file into [cases](evals/discuss/cases/) and run
`mise run check`. The [authoring guide](docs/evaluations.md#add-a-case) shows
how to inherit the shared judge and choose a deterministic check.

## Releases and contributing

- Use [Conventional Commits](https://www.conventionalcommits.org/) scoped to the skill (for example, `feat(discuss): ...` or `fix(discuss): ...`) and run `mise run check` before opening a pull request.
- Keep skill changes under `skills/<name>/` separate from evaluation changes under `evals/<name>/`.
- [Release Please](.github/workflows/release-please.yml) opens a release PR on pushes to `main`. Merging that PR updates `metadata.version` in `SKILL.md`, updates `CHANGELOG.md`, tags `<skill>-v<version>` and publishes the new version on `main` for `npx skills update` and [skills.sh](https://skills.sh).

## License

[MIT](LICENSE) · [Security Policy](SECURITY.md)
