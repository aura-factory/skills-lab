# Skills Lab

A collection of agent skills with local behavioral evaluations for Codex and Google Antigravity.
Start with [discuss](skills/discuss/README.md) to work through a decision one question at a time.

## Install a skill

With read access to this repository and GitHub authentication configured, run this in the consuming project.

```sh
npx skills add aura-factory/skills-lab --skill discuss
```

## Work on the collection

Use a trusted checkout on Linux with Git, tar and [mise](https://mise.jdx.dev/).

```sh
mise trust
mise install
mise run setup
mise run check
```

The check validates skill files, both evaluation configurations, lexical routing and the Agy adapter with a fake CLI. No model is called.

## Preview a local evaluation

```sh
mise run eval discuss --agent codex --dry-run
mise run eval discuss --agent agy --dry-run
```

See the [local evaluation guide](docs/evaluations.md) for running agents, comparing a branch against main and reading results.
