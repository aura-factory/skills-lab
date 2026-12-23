# Evidence checks

> “Name the specific methods and tools they would use.” — [pstack, Sharpen](https://github.com/cursor/plugins/blob/main/pstack/skills/sharpen/SKILL.md)

For the current question ID, identify the claim that could change the expert's advice. Start with the relevant section below. Switch methods only when a specific gap remains. Reuse earlier findings while their assumptions still hold.

## Investigation

Use for questions about what the project does today, what depends on it or why it behaves that way.

1. Pick a concrete user action or input. Use code search, call sites and configuration to trace it to the state owner and the observable result. Verify which implementation the current build selects.
2. Check the nearest contract, test and relevant design decision. Look for an exception, such as a fallback, different platform or error path. For historical intent, consult the change history or decision record.
3. Stop when you can explain the behavior and its limits with a source location. Identify differences between intended, implemented and observed behavior. If a runtime claim remains uncertain, use an experiment when feasible.

## Research

Use when the decision depends on an external API, a library version, existing solutions or practices beyond this project. A question about a local convention can usually stay in Investigation.

1. Check existing research notes for relevant findings, dates and versions. Define the capability and constraints before searching for a named solution.
2. Use official documentation, specifications, upstream source or maintained examples. Match the project's versions and environment. For a design choice, look for a viable alternative and evidence against the leading option. For a narrow fact, verify it at the source that owns it.
3. Stop when the decisive claim is supported and you can explain how it applies here. Cite the source beside that claim. If sources conflict or remain inaccessible, report the gap and qualify the recommendation.

For a broad comparison or an assumption that warrants an independent check, use a fresh investigator when permitted. Give it the question, constraints and primary evidence without the discussion or either side's preference. Ask for sources, counterexamples and uncertainties. Verify decisive findings yourself.

The optional `research` skill already delegates and writes a cited Markdown note. Use it when that output is authorized. Otherwise work read-only and report in chat. Avoid duplicate searches.

## Experiment

Use when an observation can distinguish predictions, such as whether an option improves latency or preserves behavior under failure.

1. Before running anything, name the competing predictions, observable result and what would change your advice. Choose a baseline. Use the user's threshold if provided.
2. Run the smallest safe, authorized check with an existing test, query plan, profiler or isolated prototype. Compare on the same representative input and environment. Check correctness first. Repeat noisy measurements and distinguish cold from warm runs when relevant.
3. Stop once the observation separates the predictions or the check reaches its limits. Report the setup, result and limitations. A proxy measurement supports only the behavior it measures. If blocked or inconclusive, name the smallest remaining check and keep the prediction provisional.

## Return to the exchange

Start requested checks when feasible. Continue unrelated work while waiting, then bring findings back to the original ID before resolving dependent questions. In the existing expert reply, distinguish what you read, what you ran and what you infer. Explain whether the result changes your position. Carry unresolved evidence gaps into the plan.
