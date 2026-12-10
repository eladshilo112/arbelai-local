---
name: agent-context-audit
description: Audit loaded agent instructions, tool context, or repeated workflow steps for token overhead. Use before slimming AGENTS.md, CLAUDE.md, GEMINI.md, or agent skills.
license: Apache-2.0
---

# Agent context audit

Start with the actual task, the instructions and tool definitions the client saw, and a bounded native usage trace. Pin the client, model, effort and source revision. Separate content that loads every run from references read on demand. Record evidence of what was discovered or loaded on each host. Use file size only as a static measurement.

Find one evidenced candidate: a repeated lookup with identical inputs, overlapping instructions, a prescribed route that adds calls, large tool results, forced delegation, stale rules, or generic effort boosters. Note the source location, observed behavior, why it might be safe to change, and what would disprove that. Inspect the original source before relying on summaries or graph results.

Make one reversible edit at the owning source. Prefer one authoritative instruction, a selective pointer, bounded tool output, or a concrete final check. Preserve policy, approvals, provenance, independent checks with distinct purposes, and escalation for risky actions. Keep the failure path. If no candidate has evidence, return the evidence gap.

For Claude Code, use the installed `/doctor prompt-audit` if supported. For custom Claude Platform agents, use the maintained `claude-api` skill's prompt or harness audit as applicable. On Codex or Gemini, inspect their loaded hierarchy and relevant tools directly. Read [the provider notes](references/providers.md) only for the client in scope.

Use the `agent-usage-eval` skill for paired runs on a development case and an untouched case. Adopt only at the scope supported by the evidence. Return the diff, checks, evidence locations, exact revision, and a rollback point. For a second host, require its own discovery or execution receipt for that revision.
