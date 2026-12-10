# Provider notes

| Client | First-party raw material |
|---|---|
| Claude Code | Active `CLAUDE.md` imports, skills, commands, agents and MCP tool declarations. Check `/context` when available. Read [the supported audit commands](https://claude.dev/blog/unhobbling-agent-harnesses/) and [the maintained audit source](https://github.com/anthropics/skills/blob/main/skills/claude-api/shared/prompt-audit.md). Use `/claude-api harness-audit` for the loop of a custom Claude Platform agent. |
| Codex | Active `AGENTS.md` precedence, chosen skills, enabled MCPs and task trace. See [the agent loop](https://openai.com/index/unrolling-the-codex-agent-loop/) and [non-interactive execution](https://developers.openai.com/codex/noninteractive/). |
| Gemini CLI | Active `GEMINI.md`, imported instructions, activated skills and enabled tools. See [Agent Skills](https://geminicli.com/docs/cli/skills/) and [project context](https://geminicli.com/docs/cli/gemini-md/). |

Prefer the client's working connector for exact records. Use Git for revisions and diffs, local repository tests for acceptance, and graph tools such as Graphify as locators for sources and owners. Verify the record through the original system. Keep raw traces, account data and policy files outside public repos. Use only approved providers and destinations for model calls, indexing, or data transfer.

Keep an audit small. Generic quality boosters and extra routing can add cost, but the effect depends on the specific model and task. Retain deliberate checks that demonstrate a required outcome. The numbers in Anthropic's support experiment belong to that experiment.
