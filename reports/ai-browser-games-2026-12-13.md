# Empirical Benchmark: 250 AI-Built Browser Games Launch Readiness (`2026-12-13`)

> **Dataset:** [`datasets/ai-browser-games-2026-12-13.csv`](../datasets/ai-browser-games-2026-12-13.csv) (CC-BY-4.0, 250 anonymized origins)  
> **Measured:** `2026-12-13` (UTC) · **Scanned:** `250` distinct playable origins · **Live (HTTP 200):** `238` (`95.2%`)  
> **Published by:** [secu.tools](https://secu.tools/) · Passive, anonymized, zero-shaming research (`User-Agent: secu.tools-research/1.0 (+https://secu.tools)`)

---

## Executive Summary (5 Headline Findings)

We passively benchmarked **250 distinct public playable AI-built browser game origins** aggregated from community catalogs (`MartinDelophy/awesome-gpt-6-astra`, `flowith-ai/awesome-gpt-6.3-astra`, `xianyu110/awesome-gpt-6-astra`, and `ummydev/awesome-ai-games`), yielding **238 live HTTP 200 origins** across `custom_domain`, `chatgpt.site`, `vercel.app`, `github.io`, `pages.dev`, `itch.io`, `netlify.app`, and other PaaS/arcade hosts.

1. **68.9% of live AI browser games ship without an `og:image` share card (`164/238`)** — jumping to **93.4% missing on `chatgpt.site` (`57/61`)**, **90.0% on `github.io` (`18/20`)**, and **87.8% on `vercel.app` (`36/41`)**, versus **43.6% on custom domains (`34/78`)** and **0.0% on `itch.io` (`0/6`)**. Only **27.7% (`66/238`)** include a complete share card (`og:image` + `og:title` + `twitter:card`).
2. **45.9% of `chatgpt.site` games return HTTP 200 SPA HTML at `/robots.txt` (`28/61`) — and 0.0% (`0/61`) serve a valid `text/plain` `robots.txt`.** Across all live origins, **16.0% (`38/238`)** return HTML at `/robots.txt` (including **50.0% on `pages.dev`**, `4/8`), **53.4% (`127/238`)** return `404`, and only **30.7% (`73/238`)** serve a valid plain-text `robots.txt`.
3. **78.2% omit `<link rel="canonical">` (`186/238`) and 37.8% (`90/238`) ship as `<200`-character SPA shells** in their first 64 KiB of HTML (`98.4%` missing canonical on `chatgpt.site`, `90.2%` on `vercel.app`, `90.0%` on `github.io`), leaving search engines and non-JS AI fetchers with near-empty `<canvas>` shells and no canonical ownership signal.
4. **Only 1.7% (`4/238`) deploy full Cross-Origin Isolation (`COOP: same-origin` + `COEP`), and 0.0% (`0/238`) expose an obvious private server secret in their first 64 KiB HTML.** Zero sampled games on `chatgpt.site` (`0/61`), `vercel.app` (`0/41`), `github.io` (`0/20`), `pages.dev` (`0/8`), `netlify.app` (`0/4`), or `itch.io` (`0/6`) emit COOP+COEP — confirming empirically that standard Three.js / Canvas 2D AI browser games should not be penalized for omitting WASM-thread headers.
5. **Only 31.1% (`74/238`) pass the Mode A Launch Readiness bar (`≥80/100`; overall median `65.0`), revealing an 8.3× gap between custom domains (`55.1%` pass, median `85.5`) and `chatgpt.site` (`6.6%` pass, median `62.0`).** Meanwhile, **26.1% (`62/238`)** exceed our 64 KiB initial HTML cap (peaking at **7.73 MB gzipped** on `github.io` and **1.20 MB gzipped** on a custom domain), and **4.8% (`12/250`)** of recently listed origins are already returning non-200 errors.

---

## Platform-by-Platform Benchmark Matrix (Live HTTP 200 Origins, `n = 238`)

| Platform | Scanned | Live (200) | Missing `og:image` | Missing `canonical` | SPA Shell (`<200` chars) | `/robots.txt` HTML Fallback | Valid `text/plain` `robots.txt` | `COOP` + `COEP` | Median Payload (B) | Mode A Median | Mode A Pass (`≥80`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`custom_domain`** | 84 | 78 (`92.9%`) | `43.6%` (`34/78`) | `56.4%` (`44/78`) | `41.0%` (`32/78`) | `5.1%` (`4/78`) | `60.3%` (`47/78`) | `3.8%` (`3/78`) | `17,314` | **85.5** | **55.1%** (`43/78`) |
| **`chatgpt.site`** | 62 | 61 (`98.4%`) | **93.4%** (`57/61`) | **98.4%** (`60/61`) | `27.9%` (`17/61`) | **45.9%** (`28/61`) | **0.0%** (`0/61`) | `0.0%` (`0/61`) | `13,092` | 62.0 | **6.6%** (`4/61`) |
| **`vercel.app`** | 44 | 41 (`93.2%`) | `87.8%` (`36/41`) | `90.2%` (`37/41`) | `48.8%` (`20/41`) | `0.0%` (`0/41`) | `0.0%` (`0/41`) | `0.0%` (`0/41`) | `4,356` | 65.0 | `12.2%` (`5/41`) |
| **`github.io`** | 21 | 20 (`95.2%`) | `90.0%` (`18/20`) | `90.0%` (`18/20`) | `35.0%` (`7/20`) | `0.0%` (`0/20`) | `5.0%` (`1/20`) | `0.0%` (`0/20`) | `5,900` | 65.0 | `15.0%` (`3/20`) |
| **`other`** *(Workers/Replit/portals)* | 21 | 20 (`95.2%`) | `55.0%` (`11/20`) | `60.0%` (`12/20`) | `25.0%` (`5/20`) | `5.0%` (`1/20`) | `70.0%` (`14/20`) | `5.0%` (`1/20`) | `25,476` | 72.5 | `45.0%` (`9/20`) |
| **`pages.dev`** | 8 | 8 (`100.0%`) | `75.0%` (`6/8`) | `87.5%` (`7/8`) | **87.5%** (`7/8`) | **50.0%** (`4/8`) | `50.0%` (`4/8`) | `0.0%` (`0/8`) | `65,536`* | 56.0 | `25.0%` (`2/8`) |
| **`itch.io`** | 6 | 6 (`100.0%`) | **0.0%** (`0/6`) | `100.0%` (`6/6`) | `0.0%` (`0/6`) | `0.0%` (`0/6`) | **100.0%** (`6/6`) | `0.0%` (`0/6`) | `29,858` | **88.0** | **100.0%** (`6/6`) |
| **`netlify.app`** | 4 | 4 (`100.0%`) | `50.0%` (`2/4`) | `50.0%` (`2/4`) | `50.0%` (`2/4`) | `25.0%` (`1/4`) | `25.0%` (`1/4`) | `0.0%` (`0/4`) | `4,310` | 80.5 | `50.0%` (`2/4`) |
| **All Live (`HTTP 200`)** | **250** | **238 (`95.2%`)** | **68.9%** (`164/238`) | **78.2%** (`186/238`) | **37.8%** (`90/238`) | **16.0%** (`38/238`) | **30.7%** (`73/238`) | **1.7%** (`4/238`) | **14,246** | **65.0** | **31.1%** (`74/238`) |

*\*Note: `pages.dev` responses were served chunked without a `Content-Length` header; `6/8` (`75.0%`) hit the 65,536-byte decoded HTML stream cap, so the median sampled payload is capped at `65,536` B.*

---

## Security & Protocol Headers Overview (Observational — Not Penalized in Mode A)

| Platform (`n`) | `Content-Encoding: br` | `Content-Encoding: gzip` | Uncompressed (`none`) | `HSTS` | `CSP` | `X-Frame-Options: DENY` | `COOP: same-origin` | `COEP` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `custom_domain` (`78`) | `66.7%` (`52`) | `30.8%` (`24`) | `2.6%` (`2`) | `37.2%` (`29`) | `17.9%` (`14`) | `9.0%` (`7`) | `6.4%` (`5`) | `3.8%` (`3`) |
| `chatgpt.site` (`61`) | `0.0%` (`0`) | `100.0%` (`61`) | `0.0%` (`0`) | `1.6%` (`1`) | `1.6%` (`1`) | `0.0%` (`0`) | `0.0%` (`0`) | `0.0%` (`0`) |
| `vercel.app` (`41`) | `68.3%` (`28`) | `0.0%` (`0`) | `31.7%` (`13`)* | `100.0%` (`41`) | `0.0%` (`0`) | `4.9%` (`2`) | `0.0%` (`0`) | `0.0%` (`0`) |
| `github.io` (`20`) | `0.0%` (`0`) | `100.0%` (`20`) | `0.0%` (`0`) | `75.0%` (`15`) | `0.0%` (`0`) | `0.0%` (`0`) | `0.0%` (`0`) | `0.0%` (`0`) |
| `other` (`20`) | `65.0%` (`13`) | `15.0%` (`3`) | `20.0%` (`4`) | `50.0%` (`10`) | `50.0%` (`10`) | `30.0%` (`6`) | `20.0%` (`4`) | `5.0%` (`1`) |
| `pages.dev` (`8`) | `100.0%` (`8`) | `0.0%` (`0`) | `0.0%` (`0`) | `0.0%` (`0`) | `25.0%` (`2`) | `12.5%` (`1`) | `0.0%` (`0`) | `0.0%` (`0`) |
| `itch.io` (`6`) | `0.0%` (`0`) | `100.0%` (`6`) | `0.0%` (`0`) | `0.0%` (`0`) | `100.0%` (`6`) | `0.0%` (`0`) | `0.0%` (`0`) | `0.0%` (`0`) |
| `netlify.app` (`4`) | `100.0%` (`4`) | `0.0%` (`0`) | `0.0%` (`0`) | `100.0%` (`4`) | `25.0%` (`1`) | `0.0%` (`0`) | `0.0%` (`0`) | `0.0%` (`0`) |
| **All Live (`238`)** | **44.1%** (`105`) | **47.9%** (`114`) | **8.0%** (`19`) | **42.0%** (`100`) | **14.3%** (`34`) | **6.7%** (`16`) | **3.8%** (`9`) | **1.7%** (`4`) |

*\*Every single uncompressed `vercel.app` response (`13/13`) was under `1,000` bytes (`433 B`–`987 B`), where Vercel's edge intentionally skips compression to avoid header overhead. Mode A explicitly grants full compression credit to sub-1 KiB HTML responses.*

---

## Key Engineering Takeaways

### 1. The Share-Card Blind Spot Hurts Viral Distribution Most
AI coding models (`GPT-6.3 Astra`, `Claude`, `Gemini`) almost universally generate `<title>` (`99.2%`) and `<meta name="viewport">` (`100.0%`), and frequently include `<meta name="description">` (`76.5%`). Yet they almost never generate a preview image or wire up Open Graph / Twitter Card tags:
- **`chatgpt.site`**: `93.4%` lack `og:image`, `91.8%` lack `og:title`, `93.4%` lack `twitter:card`.
- **`github.io` & `vercel.app`**: `90.0%` and `87.8%` lack `og:image`, respectively.
- **`itch.io` (`0.0%` missing) & `custom_domain` (`43.6%` missing)**: Platforms or creators who wrap their game in a dedicated shell or landing page capture rich visual previews automatically on X, Discord, Slack, and Hacker News.

### 2. The `/robots.txt` SPA HTML Fallback Bug Is Widespread on `chatgpt.site` and `pages.dev`
When a single-page app or catch-all Cloudflare Worker intercepts unknown paths and returns `index.html` with `HTTP 200 OK`, `/robots.txt` responds with HTML instead of RFC 9309 directives:
- **45.9% of `chatgpt.site` games (`28/61`)** and **50.0% of `pages.dev` games (`4/8`)** exhibit this behavior.
- **0.0% of `chatgpt.site` (`0/61`)** and **0.0% of `vercel.app` (`0/41`)** serve an explicit valid `text/plain` `robots.txt` (Vercel defaults cleanly to `404` on `41/41` origins, which RFC 9309 treats as allow-all).
- **Tooling implication:** Any SEO or AI-visibility auditor that checks only `robots_status === 200` will falsely classify broken HTML fallbacks as valid `robots.txt` files. Auditors must verify both `Content-Type` and HTML prefix signatures (`<!doctype`, `<html`, `<head>`, `<script`).

### 3. Security Headers vs. Single-File Reality (Why Mode A Exempts COOP/COEP)
Strict enterprise header graders routinely give single-file AI games failing scores (`F` / `<30`) because they lack `COOP`, `COEP`, `CSP`, and `X-Frame-Options: DENY`. Our data shows why that grading model misleads browser-game creators:
- Only **`4/238` (`1.7%`)** live games ship `COOP: same-origin` + `COEP` (`require-corp` or `credentialless`), and **`0/61`** on `chatgpt.site` do — because Three.js / Canvas 2D games without multi-threaded `SharedArrayBuffer` WASM do not require cross-origin isolation.
- Only **`16/238` (`6.7%`)** emit `X-Frame-Options: DENY` (`0/6` on `itch.io`, `0/61` on `chatgpt.site`), because web games frequently want iframe embeddability on game portals.
- **`0/238` (`0.0%`)** leaked an unambiguous private server credential (`sk-proj-*`, `sk-ant-*`, `sk_live_*`, `AKIA*`, `ghp_*`, `xox*`, or Supabase `service_role` JWT) in their first 64 KiB HTML. *(See Methodology for our explicit treatment of 1 public client-side Google `AIzaSy*` match.)*

### 4. Monolithic HTML Payloads & Early Link Rot
- **26.1% (`62/238`)** of live origins exceeded our 64 KiB decoded HTML sampling cap. Among origins that reported an explicit `Content-Length` header, the largest single HTML payloads reached **`7,733,018` B (7.73 MB gzipped)** on `github.io`, **`1,579,090` B (1.58 MB gzipped)** on `github.io`, and **`1,200,088` B (1.20 MB gzipped)** on a custom domain — driven by inline base64 textures, audio, or bundled Three.js builds.
- **4.8% (`12/250`)** of recently cataloged origins were already non-200 on `2026-12-13` (`5` HTTP 404, `3` HTTP 503, `1` HTTP 502, `1` HTTP 401, `1` HTTP 403, `1` TLS `EPROTO` error), highlighting the value of longitudinal link-rot tracking.

---

## Methodology, Mode A Rubric & Ethics

### Sampling & Polite Collection
- **Sources:** Public community lists curated as of `2026-12-13`: `MartinDelophy/awesome-gpt-6-astra` (`163` distinct playable origins), `flowith-ai/awesome-gpt-6.3-astra` (`18` additional playable game/3D origins), `xianyu110/awesome-gpt-6-astra` (`10` additional playable origins), supplemented in deterministic list order from `ummydev/awesome-ai-games` (`59` additional playable origins, prioritizing OpenAI/GPT, Gemini, Grok, and Claude sections) to reach **`N = 250` distinct deduplicated origins**. Non-game domains (social media, code repos, video hosts, docs, news sites) were excluded prior to scanning.
- **Request hygiene:** Bounded passive HTTP `GET` only (`User-Agent: secu.tools-research/1.0 (+https://secu.tools)`), max `6` concurrent requests, `10s` timeout, max `5` redirects, stream-aborted at `64 KiB` (`65,536` B) decoded HTML (`256 KiB` wire cap) and `8 KiB` (`8,192` B) for `/robots.txt`. Zero crawling of subpages, zero fuzzing, zero active API probing.
- **Anonymization & zero shaming:** Before writing the public CSV, rows were randomly shuffled and assigned opaque IDs (`game_001`–`game_250`). Creator names, domains, URLs, and source-list positions are omitted from the published dataset.

### Honest Mode A Readiness Rubric (`0–100`, Pass `≥80`)

| Pillar | Max Points | Exact Scoring Criteria |
| :--- | :---: | :--- |
| **1. Share Card Readiness** | **25** | `has_og_image` (`+15`) + `has_og_title` (`+5`) + `has_twitter_card` (`+5`) |
| **2. Search & AI Discoverability** | **25** | `has_title` (`+6`) + `has_canonical` (`+7`) + `/robots.txt` (`+6` valid 200 `text/plain`, `+3` RFC 9309 `404`, `0` for 200 HTML fallback or error) + `visible_text_chars ≥ 200` in first 64 KiB (`+6`) |
| **3. Mobile & Load Hygiene** | **25** | `has_viewport` (`+10`) + compression (`+8` for `br`/`gzip`/`zstd`, or `<1,024 B` tiny HTML exemption) + payload size (`+7` if wire `Content-Length ≤ 100 KB` or complete decoded HTML `< 64 KiB`; `+4` if `100–500 KB` or chunked `≥ 64 KiB`; `0` if wire `> 500 KB`) |
| **4. Zero Obvious Secret Leak** | **25** | `+25` if zero high-confidence private server secrets (`sk-proj-*`, `sk-ant-*`, `sk_live_*`, `AKIA*`, `ghp_*`, `xox*`, Supabase `service_role` JWT) appear in first 64 KiB HTML; otherwise `0` and total score capped at `≤49`. |
| **Explicit Mode A Exemptions** | **0 penalty** | `COOP`, `COEP`, `CSP`, `HSTS`, and `X-Frame-Options: DENY` are measured and reported for comparison, but never penalized for single-file/static browser games. |

### Limitations
1. **First-64 KiB HTML scope:** External JS bundles and lazy-loaded chunks were not fetched. Secret-leak and visible-text counts strictly reflect the first `64 KiB` of decoded entry HTML.
2. **Client-side Google keys:** Exactly `1/238` live origins contained a client-side Google `AIzaSy*` identifier alongside Google/gstatic assets. Because Firebase/Google browser keys are public by design and cannot be passively classified as misconfigured without active API probing, we excluded `AIzaSy*` from hard private-secret penalties.
3. **Single point-in-time snapshot:** Measured on `2026-12-13` UTC. `content_length_bytes` uses the server's wire `Content-Length` header when present (`52/238` live origins) and falls back to `sampled_html_bytes` (capped at `65,536` B) for chunked transfers (`186/238`).

---

## 30-Second Fix Prompt for AI Browser Game Creators

Paste this into your existing GPT-6.3 Astra / Codex / Claude session to lift a typical `chatgpt.site` or static game from ~62/100 to **95–100/100** on Mode A:

```text
Update this browser game's launch metadata without changing gameplay:
1. Add <meta property="og:title">, <meta property="og:description">, <meta property="og:image" content="https://<MY-DOMAIN>/og-cover.png"> (generate a clean 1200x630 static cover image), and <meta name="twitter:card" content="summary_large_image">.
2. Add <link rel="canonical" href="https://<MY-DOMAIN>/"> and <meta name="viewport" content="width=device-width, initial-scale=1.0">.
3. Add a concise, crawlable HTML <section> or <noscript> (250+ characters) describing the game's premise, controls, and credits so search engines and AI fetchers do not see an empty <canvas>.
4. Serve a real text/plain /robots.txt (User-agent: *\nAllow: /) with Content-Type: text/plain instead of falling back to index.html.
```

---

## 繁體中文重點摘要（Executive Summary）

本次於 **2026-12-13** 以合規被動 HTTP 探測（最多 6 並發、10 秒逾時、僅串流讀取前 64 KiB HTML 與 8 KiB `/robots.txt`、完全匿名亂序編號、不點名任何個別創作者），實測來自社群精選清單的 **250 個不重複 AI 網頁遊戲主機（其中 238 個回傳 HTTP 200，存活率 95.2%）**，得出五大核心實證結論：

1. **68.9% 缺少分享預覽圖 `og:image`（164/238）**：其中 **`chatgpt.site` 高達 93.4% 缺失（57/61）**、`github.io` 達 90.0%（18/20）、`vercel.app` 達 87.8%（36/41）；相較之下，自訂網域缺失率降至 43.6%（34/78），而 `itch.io` 憑藉平台預設殼層達成 0.0% 缺失（6/6 完整）。
2. **45.9% 的 `chatgpt.site` 在 `/robots.txt` 回傳 HTTP 200 的假 SPA HTML（28/61），有效純文字 `robots.txt` 為 0.0%（0/61）**：全體樣本中有 **16.0%（38/238）** 出現 `/robots.txt` 誤回傳 HTML 現象（`pages.dev` 亦達 50.0%），導致只看 HTTP 200 的爬蟲稽核工具發生誤判。
3. **78.2% 缺少 `canonical`（186/238），37.8% 屬於可見文字低於 200 字元的空殼 SPA（90/238）**：`chatgpt.site` 的 `canonical` 缺失率高達 **98.4%（60/61）**，搜尋引擎與不執行 JS 的 AI 檢索器難以辨識主權與遊戲內容。
4. **僅 1.7%（4/238）啟用完整跨來源隔離（COOP + COEP），且 0.0%（0/238）在前 64 KiB HTML 外洩伺服器私密金鑰**：實證顯示多數 Three.js / Canvas 單檔遊戲並不需要 COOP/COEP，安全標頭評分不應誤殺單檔靜態遊戲。
5. **誠實版 Mode A 上線就緒率僅 31.1%（74/238，中位數 65.0 分）**：自訂網域通過率達 **55.1%（中位數 85.5）**，為 `chatgpt.site`（**6.6%，中位數 62.0**）的 **8.3 倍**；此外有 **26.1%（62/238）** 入口 HTML 超過 64 KiB（最高達 7.73 MB gzipped），且 **4.8%（12/250）** 近期收錄主機已出現非 200 失效狀態。

---

## Dataset Schema & Citation

Columns in [`datasets/ai-browser-games-2026-12-13.csv`](../datasets/ai-browser-games-2026-12-13.csv):
`game_id`, `platform`, `http_status`, `content_encoding`, `content_length_bytes`, `sampled_html_bytes`, `html_truncated_64kb`, `has_title`, `has_meta_description`, `has_og_image`, `has_og_title`, `has_twitter_card`, `has_canonical`, `has_viewport`, `visible_text_chars`, `is_spa_shell_lt200`, `robots_status`, `robots_is_html_fallback`, `has_coop_same_origin`, `has_coep`, `has_xfo_deny`, `has_csp`, `has_hsts`, `has_obvious_secret_leak`, `mode_a_readiness_score`, `mode_a_pass`.

```bibtex
@dataset{secutools_ai_browser_games_2026,
  title        = {Empirical Launch-Readiness Benchmark of 250 AI-Built Browser Games},
  author       = {{secu.tools}},
  year         = {2026},
  month        = {12},
  url          = {https://github.com/singer0503/agent-range-benchmarks},
  note         = {Measured 2026-12-13; 250 anonymized origins (238 live HTTP 200)}
}
```
