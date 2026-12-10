---
name: agent-usage-eval
description: Measure token, quality, and tool-call changes with paired native-usage runs. Use for before-and-after tests of agent prompts, skills, or workflows.
license: Apache-2.0
---

# Agent usage evaluation

Define task acceptance and hard boundaries before collecting results. Pick a representative development case and at least one untouched holdout. Include an exception path where shortening could drop a necessary check or action boundary. Use repository tests or an output validator that never sees the variant name. Add human review where a judgment cannot be automated.

Run baseline and candidate in separate fresh sessions with the same input, exact model, client build, effort, tool permissions, dependency revisions and cache treatment. Change only the candidate instruction or workflow. Use sequential runs and counterbalance their order when possible. Save each raw usage record privately and record how model identity and acceptance were verified. Repeated trials support stronger claims than one pair per case.

Read [the measurement contract](references/measurement.md) to normalize native input, cached input and output. Capture wall time and tool calls from the client or trace when available. Record unavailable routes and metrics. Treat a mock or tokenizer count as a test of mechanics, separate from a measured workload result.

Run `node scripts/compare.mjs paired-runs.json` from this skill folder. Review per-case deltas and regressions before adopting. A positive result supports only the tested tasks, runtime, model, revision and cache treatment. Report observed usage separately from price, quota or estimated bill. Pin the release and keep a rollback point. Verify each deployed host can discover and run the pinned version.
