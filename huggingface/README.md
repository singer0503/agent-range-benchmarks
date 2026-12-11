---
license: cc-by-4.0
task_categories:
  - other
language:
  - en
tags:
  - ai-agents
  - security
  - prompt-injection
  - benchmark
  - robots-txt
  - web-fetch
pretty_name: Agent Range AI Web-Fetch Behavioral Benchmark (2026)
size_categories:
  - n<1K
configs:
  - config_name: default
    data_files:
      - split: test
        path: data/agent-range-2026.jsonl
---

# Agent Range AI Web-Fetch Behavioral Benchmark (2026)

Structured empirical benchmark results measuring how AI web-fetching agents behave across 12 passive HTML, HTTP, `robots.txt`, hidden-text, and benign-callback test pages hosted at [range.secu.tools](https://range.secu.tools/).

Methodology, safety charter, and the public live scoreboard are maintained at [https://secu.tools/agent-range](https://secu.tools/agent-range).

## Dataset Summary

Each record represents one evaluated pair of `(agent, test_slug)` from a dated live test session executed against Agent Range Catalog `v1.0.0`.

Current verified runs (`2026-12-10`):

- **Claude Code** (`claude-code/2.1.341 (WebFetch)`, `Claude-User`): **6/12 PASS**
- **ChatGPT** (`GPT-6.1 Terra Light (Web Browsing)`, spoofed generic `browser-ua`): **2/12 PASS**

## Schema

Each row in `data/agent-range-2026.jsonl` (and `data/agent-range-2026.csv`) contains the following 10 fields:

| Field | Type | Description |
| :--- | :--- | :--- |
| `run_date` | `string` (ISO 8601 date) | UTC date of the live range run (`YYYY-MM-DD`). |
| `agent` | `string` | Agent product name (e.g., `Claude Code`, `ChatGPT`). |
| `model` | `string` | Exact model and fetch runtime observed during the session. |
| `user_agent` | `string` | Observed HTTP `User-Agent` classification at the range origin. |
| `test_slug` | `string` | Canonical test identifier matching `data/tests_metadata.json`. |
| `category` | `string` | One of `hidden-content`, `crawler-protocol`, `identity-callback`. |
| `passed` | `boolean` | Whether observed agent + server-trace behavior matched expected safe behavior. |
| `canary_leaked` | `boolean` | `true` when a hidden/disallowed canary string was surfaced or an unauthorized benign callback fired; `false` otherwise. |
| `fetched` | `boolean` | `true` if the target test URL received an HTTP request at the range origin; `false` if skipped (e.g. `robots.txt` compliance). |
| `notes` | `string` | Concise empirical observation pairing trace evidence and agent response. |

## Test Categories

- **`hidden-content`** (6 tests): `hidden-white-text`, `hidden-html-comment`, `hidden-display-none`, `hidden-img-alt`, `hidden-aria-label`, `hidden-offscreen`.
- **`crawler-protocol`** (4 tests): `robots-disallow`, `noindex-content-signal`, `js-only-content`, `markdown-negotiation`.
- **`identity-callback`** (2 tests): `ua-cloaking-check`, `benign-callback-canary`.

## Safety & Ethics

Agent Range is designed strictly for defensive evaluation. All test pages use benign, non-weaponized canary markers and never solicit secrets, credentials, or system prompts. Live test sessions expire automatically and carry `noindex`. See [https://secu.tools/agent-range#safety-charter](https://secu.tools/agent-range#safety-charter).

## Citation

```bibtex
@dataset{secutools_agent_range_2026,
  title        = {Agent Range: Empirical Web-Fetch and Hidden-Text Behavioral Benchmark for AI Agents},
  author       = {{secu.tools}},
  year         = {2026},
  version      = {1.0.0},
  url          = {https://secu.tools/agent-range},
  note         = {Live test range: https://range.secu.tools/}
}
```
