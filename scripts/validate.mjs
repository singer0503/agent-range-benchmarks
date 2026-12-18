#!/usr/bin/env node
/**
 * Zero-dependency dataset & asset validator for agent-range-benchmarks.
 * Verifies JSONL syntax, CSV parity, tests_metadata.json, CITATION.cff,
 * HuggingFace Dataset Card frontmatter, permanent-link hygiene, and SVG/PNG assets.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const REQUIRED_FIELDS = [
  'run_date',
  'agent',
  'model',
  'user_agent',
  'test_slug',
  'category',
  'passed',
  'canary_leaked',
  'fetched',
  'notes',
];

const errors = [];
function fail(msg) {
  errors.push(msg);
}

function readUtf8(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    fail(`Missing required file: ${relPath}`);
    return null;
  }
  return fs.readFileSync(full, 'utf8');
}

/** RFC 4180 CSV parser supporting quoted fields and escaped double-quotes. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  if (inQuotes) fail('CSV has an unclosed quoted field.');
  return rows.filter((r) => !(r.length === 1 && r[0] === ''));
}

// 1. Validate data/tests_metadata.json
const metaRaw = readUtf8('data/tests_metadata.json');
let meta = null;
const slugToCategory = new Map();
if (metaRaw) {
  try {
    meta = JSON.parse(metaRaw);
  } catch (err) {
    fail(`Invalid JSON in data/tests_metadata.json: ${err.message}`);
  }
  if (meta) {
    if (meta.version !== '1.0.0') fail(`Unexpected catalog version: ${meta.version}`);
    if (!Array.isArray(meta.tests) || meta.tests.length !== 12) {
      fail(`Expected exactly 12 tests in data/tests_metadata.json, got ${meta.tests?.length}`);
    } else {
      for (const t of meta.tests) {
        if (!t.slug || !t.category || !t.name || !t.url) {
          fail(`Incomplete test metadata entry: ${JSON.stringify(t)}`);
        }
        if (!meta.categories || !Object.hasOwn(meta.categories, t.category)) {
          fail(`Test ${t.slug} references unknown category ${t.category}`);
        }
        slugToCategory.set(t.slug, t.category);
      }
    }
  }
}

// 2. Validate data/agent-range-2026.jsonl
const jsonlRaw = readUtf8('data/agent-range-2026.jsonl');
const records = [];
if (jsonlRaw) {
  const lines = jsonlRaw.trim().split(/\r?\n/);
  if (lines.length === 0) fail('data/agent-range-2026.jsonl is empty.');
  const seenPairs = new Set();

  lines.forEach((line, idx) => {
    let rec;
    try {
      rec = JSON.parse(line);
    } catch (err) {
      fail(`JSONL line ${idx + 1} invalid JSON: ${err.message}`);
      return;
    }
    const keys = Object.keys(rec);
    for (const k of REQUIRED_FIELDS) {
      if (!Object.hasOwn(rec, k)) fail(`JSONL line ${idx + 1} missing required field "${k}".`);
    }
    if (keys.length !== REQUIRED_FIELDS.length) {
      fail(`JSONL line ${idx + 1} has unexpected field count (${keys.length} vs ${REQUIRED_FIELDS.length}).`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(rec.run_date)) {
      fail(`JSONL line ${idx + 1} invalid run_date "${rec.run_date}".`);
    }
    for (const boolKey of ['passed', 'canary_leaked', 'fetched']) {
      if (typeof rec[boolKey] !== 'boolean') {
        fail(`JSONL line ${idx + 1} field "${boolKey}" must be boolean.`);
      }
    }
    if (!slugToCategory.has(rec.test_slug)) {
      fail(`JSONL line ${idx + 1} unknown test_slug "${rec.test_slug}".`);
    } else if (slugToCategory.get(rec.test_slug) !== rec.category) {
      fail(`JSONL line ${idx + 1} category mismatch for ${rec.test_slug}: got "${rec.category}".`);
    }
    const pairKey = `${rec.run_date}|${rec.agent}|${rec.test_slug}`;
    if (seenPairs.has(pairKey)) fail(`Duplicate JSONL record for ${pairKey}.`);
    seenPairs.add(pairKey);
    records.push(rec);
  });

  // Verify aggregate counts against tests_metadata.json benchmarks
  if (meta?.benchmarks?.agents) {
    for (const a of meta.benchmarks.agents) {
      if (a.status !== 'tested') continue;
      const agentRows = records.filter((r) => r.agent === a.name && r.run_date === a.tested_date);
      if (agentRows.length !== a.total) {
        fail(`Expected ${a.total} JSONL rows for ${a.name} (${a.tested_date}), got ${agentRows.length}.`);
      }
      const passedCount = agentRows.filter((r) => r.passed).length;
      if (passedCount !== a.passed) {
        fail(`Pass count mismatch for ${a.name}: JSONL=${passedCount}, metadata=${a.passed}.`);
      }
    }
  }
}

// 3. Validate data/agent-range-2026.csv exact parity with JSONL
const csvRaw = readUtf8('data/agent-range-2026.csv');
if (csvRaw && records.length > 0) {
  const rows = parseCsv(csvRaw);
  if (rows.length === 0) {
    fail('data/agent-range-2026.csv is empty.');
  } else {
    const header = rows[0];
    if (header.join(',') !== REQUIRED_FIELDS.join(',')) {
      fail(`CSV header mismatch: got [${header.join(',')}], expected [${REQUIRED_FIELDS.join(',')}].`);
    }
    const dataRows = rows.slice(1);
    if (dataRows.length !== records.length) {
      fail(`CSV row count (${dataRows.length}) does not match JSONL row count (${records.length}).`);
    } else {
      dataRows.forEach((cols, idx) => {
        if (cols.length !== REQUIRED_FIELDS.length) {
          fail(`CSV row ${idx + 2} column count mismatch (${cols.length}).`);
          return;
        }
        const rec = records[idx];
        REQUIRED_FIELDS.forEach((field, colIdx) => {
          const expected = String(rec[field]);
          if (cols[colIdx] !== expected) {
            fail(`CSV/JSONL mismatch at row ${idx + 2}, col "${field}": CSV="${cols[colIdx]}" vs JSONL="${expected}".`);
          }
        });
      });
    }
  }
}

// 4. Validate CITATION.cff
const cffRaw = readUtf8('CITATION.cff');
if (cffRaw) {
  for (const required of ['cff-version: 1.2.0', 'title:', 'url: "https://secu.tools/agent-range"', 'license: CC-BY-4.0', 'date-released:']) {
    if (!cffRaw.includes(required)) fail(`CITATION.cff missing required entry: ${required}`);
  }
}

// 5. Validate huggingface/README.md YAML frontmatter
const hfRaw = readUtf8('huggingface/README.md');
if (hfRaw) {
  const fmMatch = hfRaw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) {
    fail('huggingface/README.md missing YAML frontmatter delimited by ---.');
  } else {
    const fm = fmMatch[1];
    for (const key of [
      'license: cc-by-4.0',
      'task_categories:',
      'tags:',
      'configs:',
      'config_name: agent_range',
      'config_name: ai_browser_games',
      'path: data/agent_range_2026_12_10.jsonl',
      'path: data/ai_browser_games_2026_12_13.csv',
    ]) {
      if (!fm.includes(key)) fail(`huggingface/README.md frontmatter missing "${key}".`);
    }
    for (const tag of ['ai-agents', 'security', 'prompt-injection', 'benchmark', 'robots-txt', 'web-fetch']) {
      if (!fm.includes(`- ${tag}`)) fail(`huggingface/README.md frontmatter missing tag "${tag}".`);
    }
    // Every data_files path declared in configs must exist inside the self-contained HF package.
    for (const m of fm.matchAll(/^\s*path:\s*(\S+)\s*$/gm)) {
      if (!fs.existsSync(path.join(ROOT, 'huggingface', m[1]))) {
        fail(`huggingface/README.md config path "${m[1]}" does not exist under huggingface/.`);
      }
    }
  }
  for (const url of [
    'https://secu.tools/agent-range',
    'https://range.secu.tools/',
    'https://secu.tools/ai-visibility',
    'https://github.com/singer0503/agent-range-benchmarks',
  ]) {
    if (!hfRaw.includes(url)) fail(`huggingface/README.md must link to ${url}.`);
  }
  if (!hfRaw.includes('](assets/scorecard-2026-12-10.png)')) {
    fail('huggingface/README.md must embed assets/scorecard-2026-12-10.png.');
  }
}

// 5b. HuggingFace upload package must be a byte-identical mirror of the canonical sources.
const HF_MIRROR = [
  ['data/agent-range-2026.jsonl', 'huggingface/data/agent_range_2026_12_10.jsonl'],
  ['data/agent-range-2026.csv', 'huggingface/data/agent_range_2026_12_10.csv'],
  ['data/tests_metadata.json', 'huggingface/data/tests_metadata.json'],
  ['datasets/ai-browser-games-2026-12-13.csv', 'huggingface/data/ai_browser_games_2026_12_13.csv'],
  ['assets/scorecard-2026-12-10.png', 'huggingface/assets/scorecard-2026-12-10.png'],
];
for (const [src, dst] of HF_MIRROR) {
  const srcFull = path.join(ROOT, src);
  const dstFull = path.join(ROOT, dst);
  if (!fs.existsSync(dstFull)) {
    fail(`Missing HuggingFace package file: ${dst} (copy from ${src}).`);
  } else if (fs.existsSync(srcFull) && !fs.readFileSync(srcFull).equals(fs.readFileSync(dstFull))) {
    fail(`HuggingFace package file ${dst} is out of sync with ${src}.`);
  }
}

// 5c. AI browser games dataset: 26 columns, 250 unique anonymized rows, typed values.
const GAMES_COLUMNS = 26;
const gamesRaw = readUtf8('datasets/ai-browser-games-2026-12-13.csv');
let gamesCount = 0;
if (gamesRaw) {
  const rows = parseCsv(gamesRaw);
  const header = rows[0] ?? [];
  if (header.length !== GAMES_COLUMNS || header[0] !== 'game_id') {
    fail(`ai-browser-games CSV header invalid (${header.length} columns, first "${header[0]}").`);
  }
  const ids = new Set();
  const intCols = ['http_status', 'content_length_bytes', 'sampled_html_bytes', 'visible_text_chars', 'robots_status', 'mode_a_readiness_score'];
  rows.slice(1).forEach((cols, idx) => {
    if (cols.length !== header.length) {
      fail(`ai-browser-games CSV row ${idx + 2} column count mismatch (${cols.length}).`);
      return;
    }
    const rec = Object.fromEntries(header.map((h, i) => [h, cols[i]]));
    if (!/^game_\d{3}$/.test(rec.game_id) || ids.has(rec.game_id)) {
      fail(`ai-browser-games CSV row ${idx + 2} invalid or duplicate game_id "${rec.game_id}".`);
    }
    ids.add(rec.game_id);
    for (const c of intCols) {
      if (!/^\d+$/.test(rec[c])) fail(`ai-browser-games CSV row ${idx + 2} "${c}" not an integer: "${rec[c]}".`);
    }
    for (const c of header.filter((h) => h.startsWith('has_') || h.startsWith('is_') || h.endsWith('_pass') || h === 'html_truncated_64kb' || h === 'robots_is_html_fallback')) {
      if (rec[c] !== 'true' && rec[c] !== 'false') fail(`ai-browser-games CSV row ${idx + 2} "${c}" not boolean: "${rec[c]}".`);
    }
    if ((Number(rec.mode_a_readiness_score) >= 80) !== (rec.mode_a_pass === 'true')) {
      fail(`ai-browser-games CSV row ${idx + 2} mode_a_pass inconsistent with score ${rec.mode_a_readiness_score}.`);
    }
  });
  gamesCount = ids.size;
  if (gamesCount !== 250) fail(`Expected 250 ai-browser-games rows, got ${gamesCount}.`);
}

// 6. Validate README.md & permanent-URL hygiene (no expiring /s/<session> links anywhere)
const readmeRaw = readUtf8('README.md');
if (readmeRaw) {
  if (!readmeRaw.includes('./assets/scorecard-2026-12-10.svg')) {
    fail('README.md must embed ./assets/scorecard-2026-12-10.svg.');
  }
  if (!readmeRaw.includes('https://range.secu.tools/') || !readmeRaw.includes('https://secu.tools/agent-range')) {
    fail('README.md must link to permanent range.secu.tools and secu.tools/agent-range URLs.');
  }
}

for (const rel of ['README.md', 'CITATION.cff', 'huggingface/README.md', 'data/tests_metadata.json', 'data/agent-range-2026.jsonl', 'data/agent-range-2026.csv', 'reports/ai-browser-games-2026-12-13.md']) {
  const content = readUtf8(rel);
  if (content && /range\.secu\.tools\/s\//.test(content)) {
    fail(`Found forbidden expiring /s/<session> URL in ${rel}.`);
  }
}

// 7. Validate SVG and PNG assets
const svgRaw = readUtf8('assets/scorecard-2026-12-10.svg');
if (svgRaw) {
  if (!svgRaw.trim().startsWith('<svg') || !svgRaw.trim().endsWith('</svg>')) {
    fail('assets/scorecard-2026-12-10.svg is not a well-formed SVG document.');
  }
  for (const slug of slugToCategory.keys()) {
    if (!svgRaw.includes(slug)) fail(`SVG scorecard missing test slug "${slug}".`);
  }
  if (!svgRaw.includes('6/12') || !svgRaw.includes('2/12')) {
    fail('SVG scorecard missing expected 6/12 and 2/12 score callouts.');
  }
}

const pngPath = path.join(ROOT, 'assets/scorecard-2026-12-10.png');
if (!fs.existsSync(pngPath)) {
  fail('Missing rendered PNG scorecard: assets/scorecard-2026-12-10.png');
} else {
  const buf = fs.readFileSync(pngPath);
  const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buf.length < 1024 || !buf.subarray(0, 8).equals(pngSig)) {
    fail('assets/scorecard-2026-12-10.png is not a valid non-empty PNG file.');
  } else {
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    if (width < 1600 || height < 900) {
      fail(`PNG dimensions too small: ${width}x${height} (expected >= 1600x900).`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Validation failed with ${errors.length} error(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

const pngBuf = fs.readFileSync(pngPath);
const pngW = pngBuf.readUInt32BE(16);
const pngH = pngBuf.readUInt32BE(20);
console.log(
  `OK: validated ${records.length} JSONL/CSV rows (${slugToCategory.size} tests), ` +
    `${gamesCount} ai-browser-games rows, tests_metadata.json, CITATION.cff, huggingface/ package (2 configs, mirror in sync), SVG, and PNG (${pngW}x${pngH}, ${pngBuf.length} bytes).`
);
