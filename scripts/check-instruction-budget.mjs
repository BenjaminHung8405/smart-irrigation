// scripts/check-instruction-budget.mjs
//
// Adapted from ai-coworkers scripts/check-instruction-budget.mjs
// (same estimator, same caps, scopes adapted to this repo).
//
// ESTIMATOR (stated, not hidden): tokens ≈ ceil(chars / 4).
// Words are reported alongside for cross-check; the verdict uses
// chars / 4 only.
//
// WHAT IS MEASURED (the per-task loaded set — what one role agent
// actually reads for one task):
//   scope A: each role card alone
//            (docs/agent-instructions/roles/*.md)
//   scope B: role card + AGENTS.md
//   scope C: role card + AGENTS.md +
//            docs/agent-instructions/verification-gates.md
//   scope D: scope C + docs/agent-instructions/orchestrator.md
//   scope E: the whole docs/ tree (all *.md under docs/, recursive)
//            — reported for reference only; NOBODY loads all of it
//            per task, so the cap never applies to this scope.
//
// THE CAPS apply to scope C (2500) and scope D (5000) per role.
// This is enforced by CI (.github/workflows/ci.yml, job
// instruction-budget) on every push and pull request to main — see
// docs/ci.md. Run this script before changing a role
// card, AGENTS.md, the gates, or the orchestrator card, and keep
// every role's scope C under 2500 and scope D under 5000 tokens.
// If it fails, slim the text — do not raise a cap silently (raising
// a cap needs a Ben decision, recorded in
// docs/agent-instructions/instruction-budget.md).
//
// Usage:
//   node scripts/check-instruction-budget.mjs [--cap N] [--cap-d N] [--root PATH]
//   --cap N    exit 1 if any role's scope C exceeds N tokens (default: report only)
//   --cap-d N  exit 1 if any role's scope D exceeds N tokens (default: report only)
//   --root     repo root (default: parent of scripts/)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(
  process.argv.includes('--root')
    ? process.argv[process.argv.indexOf('--root') + 1]
    : path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
);

const args = process.argv.slice(2);
function capFlag(flag) {
  const i = args.indexOf(flag);
  if (i < 0) return null;
  const v = Number(args[i + 1]);
  if (!Number.isFinite(v) || v <= 0) {
    console.error(`error: ${flag} needs a positive number`);
    process.exit(2);
  }
  return v;
}
const CAP_C = capFlag('--cap');
const CAP_D = capFlag('--cap-d');

function read(p) {
  return fs.readFileSync(path.join(ROOT, p), 'utf-8');
}

function stats(text) {
  const chars = text.length;
  const words = text.split(/\s+/).filter(Boolean).length;
  const tokens = Math.ceil(chars / 4);
  return { chars, words, tokens };
}

function sumStats(texts) {
  return stats(texts.join('\n'));
}

function mdFilesUnder(dir) {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile() && e.name.endsWith('.md')) out.push(p);
    }
  };
  walk(path.join(ROOT, dir));
  return out.sort();
}

const ROLES = ['ba-discovery', 'architect', 'reviewer', 'qa', 'coder'];
const agents = read('AGENTS.md');
const gates = read('docs/agent-instructions/verification-gates.md');
const orchestrator = read('docs/agent-instructions/orchestrator.md');

const rows = [];
for (const role of ROLES) {
  const card = read(`docs/agent-instructions/roles/${role}.md`);
  const a = stats(card);
  const b = sumStats([card, agents]);
  const c = sumStats([card, agents, gates]);
  const d = sumStats([card, agents, gates, orchestrator]);
  rows.push({ role, a, b, c, d });
}

const docsFiles = mdFilesUnder('docs');
const docsAll = sumStats(docsFiles.map((f) => fs.readFileSync(f, 'utf-8')));

const pad = (s, n) => String(s).padStart(n);
console.log(`Instruction budget — repo root: ${ROOT}`);
console.log('Estimator: tokens ≈ ceil(chars / 4); words shown for cross-check.');
console.log('');
console.log('Per-role loaded set (tokens):');
console.log('role           A card   B +AGENTS   C +gates     D +orchestrator');
for (const r of rows) {
  console.log(
    `${r.role.padEnd(14)} ${pad(r.a.tokens, 6)} ${pad(r.b.tokens, 11)} ${pad(r.c.tokens, 12)} ${pad(r.d.tokens, 14)}`,
  );
}
console.log('');
console.log('Detail (chars / words / tokens):');
for (const r of rows) {
  console.log(
    `${r.role}: A ${r.a.chars}/${r.a.words}/${r.a.tokens}` +
      `  B ${r.b.chars}/${r.b.words}/${r.b.tokens}` +
      `  C ${r.c.chars}/${r.c.words}/${r.c.tokens}` +
      `  D ${r.d.chars}/${r.d.words}/${r.d.tokens}`,
  );
}
console.log('');
console.log(
  `Whole docs/ tree (reference only, ${docsFiles.length} files): ` +
    `${docsAll.chars} chars / ${docsAll.words} words / ~${docsAll.tokens} tokens — cap does NOT apply here.`,
);
const worstC = rows.reduce((m, r) => (r.c.tokens > m.c.tokens ? r : m), rows[0]);
const worstD = rows.reduce((m, r) => (r.d.tokens > m.d.tokens ? r : m), rows[0]);
console.log(`Largest scope C load: ${worstC.role} at ~${worstC.c.tokens} tokens.`);
console.log(`Largest scope D load: ${worstD.role} at ~${worstD.d.tokens} tokens.`);

let failed = false;
if (CAP_C !== null) {
  const over = rows.filter((r) => r.c.tokens > CAP_C);
  if (over.length > 0) {
    console.error(
      `FAIL: scope C exceeds cap ${CAP_C} for: ` +
        over.map((r) => `${r.role} (~${r.c.tokens})`).join(', '),
    );
    failed = true;
  } else {
    console.log(`PASS: every role's scope C is within cap ${CAP_C}.`);
  }
}
if (CAP_D !== null) {
  const over = rows.filter((r) => r.d.tokens > CAP_D);
  if (over.length > 0) {
    console.error(
      `FAIL: scope D exceeds cap ${CAP_D} for: ` +
        over.map((r) => `${r.role} (~${r.d.tokens})`).join(', '),
    );
    failed = true;
  } else {
    console.log(`PASS: every role's scope D is within cap ${CAP_D}.`);
  }
}
if (failed) process.exit(1);
