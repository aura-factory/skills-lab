# Security Policy

## Reporting a Vulnerability

Please do not report security vulnerabilities through public GitHub issues or pull requests.

Use [GitHub Private Vulnerability Reporting](https://github.com/aura-factory/skills-lab/security/advisories/new) to submit a report privately. Include the affected file paths, reproduction steps and potential impact.

## Scope and Execution Model

- **Installable skills (`skills/<name>/`)** contain Markdown instructions and reference documents for coding agents. They include no post-install hooks or bundled binaries.
- **Local evaluation tooling (`scripts/`, `evals/`)** invokes local agent CLIs under your user account. Only run evaluations in a trusted checkout with CLI sandboxing enabled, and never commit credentials or `.results/` artifacts. See [docs/evaluations.md](docs/evaluations.md) for isolation boundaries.
