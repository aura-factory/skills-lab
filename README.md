# Skills Lab

A collection of agent skills with local behavioral evaluations for Codex and Google Antigravity.
Start with [discuss](skills/discuss/README.md) to work through a decision one question at a time.

## Install a skill

With read access to this repository and GitHub authentication configured, run this in the consuming project.

```sh
pnpm dlx skills add aura-factory/skills-lab --skill discuss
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

The check validates skill files, both evaluation configurations, lexical routing, the discuss protocol judges on synthetic replies and the Agy adapter with a fake CLI. No model is called.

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
