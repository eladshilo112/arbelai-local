# Measurement contract

Save a JSON array of matched cases. A minimal synthetic example (one pair is insufficient for adoption):

```json
[{"caseId":"ordinary","heldOut":false,
  "baseline":{"client":"codex","version":"example","model":"example-model","effort":"low","cache":"cold","setup":"fixture-sha","run":"before-1","evidence":"before.jsonl#turn.completed","checks":{"answer":true,"approval":true},"input":100,"cached":0,"output":20,"toolCalls":1},
  "candidate":{"client":"codex","version":"example","model":"example-model","effort":"low","cache":"cold","setup":"fixture-sha","run":"after-1","evidence":"after.jsonl#turn.completed","checks":{"answer":true,"approval":true},"input":80,"cached":0,"output":20,"toolCalls":1}}]
```

`input` includes cached tokens counted as context. `cached` is its cache-read subset. `output` follows the client's native output count, including reasoning if already included. `setup` identifies the same fixed task and runtime options, excluding the variant being tested. `run` is a distinct run ID. `evidence` points to the raw record. Keep the dataset private unless fully synthetic. Missing `cached`, `toolCalls`, or `durationMs` stays omitted. Never substitute zero for an unknown value.

| Client | Read and normalize |
|---|---|
| Codex | Use `codex exec --json` and the completed-turn usage record. `input_tokens` already includes `cached_input_tokens`. Read the reported model and count tool calls from typed events where available. See [Codex JSON output](https://developers.openai.com/codex/noninteractive/). |
| Claude Code | Use `claude -p --output-format json` when authenticated, or read native usage for the exact isolated run. For Claude usage, total input is `input_tokens + cache_creation_input_tokens + cache_read_input_tokens`; `cached` is `cache_read_input_tokens`. Preserve cache creation separately in the evidence. See [Claude Code JSON output](https://code.claude.com/docs/en/headless) and [Claude cache accounting](https://platform.claude.com/docs/en/build-with-claude/prompt-caching). |
| Gemini CLI | Inspect headless `--output-format json` or `/stats model` for the isolated run. Verify the schema and model keys for the installed client. When using Gemini API `usageMetadata`, `promptTokenCount` already includes `cachedContentTokenCount`; preserve native thinking/tool-use counts and avoid double counting if normalizing output. Report missing fields or multiple models as a separate case. See [Gemini CLI headless mode](https://geminicli.com/docs/cli/headless/) and [Gemini API usage metadata](https://ai.google.dev/api/generate-content#UsageMetadata). |

The comparator accepts one runtime, model, effort and cache strategy per report. It requires development and holdout cases, recorded cached input, and passing baseline and candidate checks. It marks improvement only when total tokens fall on the whole set and on the holdout subset. Nonzero exit indicates a failed gate or invalid input. Run `node --test test/agent-usage-eval.test.js` from the repository root to verify the comparator with local synthetic data.
