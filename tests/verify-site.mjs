import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { filterRepos, sumVerifiedTests, STACK_FILTERS } from '../assets/app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const HTML_FILES = [
  'index.html',
  'writing/prospect-engine.html',
  'writing/fail-closed-agents.html',
  'writing/anti-overfit-evals.html',
];

const TEXT_EXTENSIONS = new Set(['.html', '.css', '.js', '.mjs', '.json', '.md', '.yml', '.yaml']);
const SKIP_DIRS = new Set(['.git', 'node_modules', '_site']);

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else if (TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

// Build hygiene regexes dynamically so this verifier never embeds forbidden literals.
const FORBIDDEN_PATTERNS = [
  new RegExp(['\\b', 'reb', 'ar'].join(''), 'i'),
  new RegExp(['reb', 'ar', '[\\s_-]*', 'hq'].join(''), 'i'),
  new RegExp(['rent', 'vine'].join(''), 'i'),
  new RegExp(['full', 'bay'].join(''), 'i'),
  new RegExp(['floor', 'zap'].join(''), 'i'),
  new RegExp(['breeze', 'way'].join(''), 'i'),
  new RegExp(['inn', 'flow'].join(''), 'i'),
  new RegExp(['pro', 'shop', 'erp'].join(''), 'i'),
  new RegExp(['service', 'core'].join(''), 'i'),
  new RegExp(['safety', 'chain'].join(''), 'i'),
  new RegExp(['smart', 'moving'].join(''), 'i'),
  new RegExp(['pilot', 'base'].join(''), 'i'),
  new RegExp(['boost', 'lingo'].join(''), 'i'),
  new RegExp(['sequencer', '[_\\s-]*v[23]'].join(''), 'i'),
  new RegExp(['/', 'Users', '/'].join('')),
];

const AI_SLOP_PATTERNS = [
  ['del', 've'],
  ['vib', 'rant'],
  ['testa', 'ment'],
  ['pivo', 'tal'],
  ['show', 'case[sd]?'],
  ['under', 'score[sd]?'],
  ['land', 'scape'],
  ['seam', 'less(?:ly)?'],
  ['fos', 'ter(?:ing|ed|s)?'],
  ['uti', 'lize[sd]?'],
  ['leve', 'rage[sd]?'],
  ['para', 'digm'],
  ['fly', 'wheel'],
  ['north ', 'star'],
  ['sub', 'strate'],
  ['ne', 'xus'],
  ['ele', 'vate[sd]?'],
  ['un', 'leash(?:ed|es|ing)?'],
  ['game-', 'changer'],
].map((parts) => new RegExp(`\\b${parts.join('')}\\b`, 'i'));

const HANDLE_MASK = new RegExp(['Mark', 'Lern', 'Re', 'Bar'].join(''), 'gi');

test('data/repos.json contains all 50 verified repositories summing to 7,920 CI tests', () => {
  const raw = fs.readFileSync(path.join(ROOT, 'data/repos.json'), 'utf8');
  const data = JSON.parse(raw);

  assert.equal(data.repos.length, 50, 'Expected exactly 50 repositories');
  assert.equal(data.meta.repoCount, 50);
  assert.equal(data.meta.verifiedTestCount, 7920);
  assert.equal(data.meta.greenCiCount, 50);

  const seen = new Set();
  const layerCounts = new Map();
  let testSum = 0;
  let flagshipCount = 0;

  for (const repo of data.repos) {
    assert.ok(repo.name && !seen.has(repo.name), `Duplicate or empty repo name: ${repo.name}`);
    seen.add(repo.name);
    assert.equal(
      repo.url,
      `https://github.com/MarkLernReBar/${repo.name}`,
      `Unexpected GitHub URL for ${repo.name}`,
    );
    assert.ok(Number.isInteger(repo.tests) && repo.tests > 0, `Invalid test count on ${repo.name}`);
    assert.ok(typeof repo.testsLabel === 'string' && repo.testsLabel.length > 0);
    assert.ok(typeof repo.failureSolved === 'string' && repo.failureSolved.length > 15);
    assert.ok(typeof repo.guarantee === 'string' && repo.guarantee.length > 15);
    assert.ok(Array.isArray(repo.stackTags) && repo.stackTags.length > 0);
    assert.match(repo.ciHead, /^[0-9a-f]{7,40}$/);
    assert.ok(Number.isInteger(repo.ciRunId) && repo.ciRunId > 0);

    testSum += repo.tests;
    if (repo.flagship) flagshipCount += 1;
    layerCounts.set(repo.layer, (layerCounts.get(repo.layer) || 0) + 1);
  }

  assert.equal(testSum, 7920, `Expected test sum 7920, got ${testSum}`);
  assert.equal(flagshipCount, 6, 'Expected exactly 6 flagship systems');

  const expectedLayers = new Map([
    [1, 11],
    [2, 12],
    [3, 6],
    [4, 5],
    [5, 7],
    [6, 9],
  ]);
  for (const [layerId, expectedCount] of expectedLayers) {
    assert.equal(layerCounts.get(layerId), expectedCount, `Layer ${layerId} count mismatch`);
  }
});

test('assets/app.js filterRepos and sumVerifiedTests work across layers, search, and stack pills', () => {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/repos.json'), 'utf8'));
  const all = data.repos;

  assert.equal(filterRepos(all).length, 50);
  assert.equal(sumVerifiedTests(all), 7920);
  assert.equal(filterRepos(all, { layer: '1' }).length, 11);
  assert.equal(filterRepos(all, { layer: '2' }).length, 12);
  assert.equal(filterRepos(all, { layer: '3' }).length, 6);
  assert.equal(filterRepos(all, { layer: '4' }).length, 5);
  assert.equal(filterRepos(all, { layer: '5' }).length, 7);
  assert.equal(filterRepos(all, { layer: '6' }).length, 9);

  for (const stack of STACK_FILTERS) {
    const matched = filterRepos(all, { stacks: [stack] });
    assert.ok(matched.length > 0, `Stack filter ${stack} returned zero repositories`);
  }

  const pgMcp = filterRepos(all, { query: 'NOBYPASSRLS' });
  assert.ok(pgMcp.some((r) => r.name === 'binah'));
  assert.ok(pgMcp.some((r) => r.name === 'pg-rls-shield'));

  const prospect = filterRepos(all, { layer: '1', stacks: ['MCP', 'Skills'], query: 'prospect-engine' });
  assert.equal(prospect.length, 1);
  assert.equal(prospect[0].name, 'prospect-engine');
});

test('all local asset and article links resolve on disk across index.html and writing/*.html', () => {
  for (const relPath of HTML_FILES) {
    const absPath = path.join(ROOT, relPath);
    assert.ok(fs.existsSync(absPath), `Missing HTML file: ${relPath}`);
    const html = fs.readFileSync(absPath, 'utf8');
    const baseDir = path.dirname(absPath);

    const linkRegex = /\b(?:href|src)="([^"]+)"/g;
    let match;
    while ((match = linkRegex.exec(html)) !== null) {
      const target = match[1];
      if (
        target.startsWith('http://') ||
        target.startsWith('https://') ||
        target.startsWith('#') ||
        target.startsWith('mailto:') ||
        target.startsWith('data:')
      ) {
        continue;
      }
      const cleanTarget = target.split('#')[0].split('?')[0];
      if (!cleanTarget) continue;
      const resolved = path.resolve(baseDir, cleanTarget);
      assert.ok(
        fs.existsSync(resolved),
        `Broken local link "${target}" in ${relPath} (resolved ${resolved})`,
      );
    }
  }
});

test('valid HTML structure, metadata, and accessibility landmarks across all HTML pages', () => {
  for (const relPath of HTML_FILES) {
    const html = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.match(html, /^<!DOCTYPE html>/i, `${relPath} missing DOCTYPE`);
    assert.match(html, /<html lang="en">/i, `${relPath} missing lang="en"`);
    assert.match(html, /<title>[^<]+<\/title>/, `${relPath} missing <title>`);
    assert.match(html, /<meta name="description" content="[^"]+">/, `${relPath} missing meta description`);
    assert.match(html, /<main\b[^>]*>/, `${relPath} missing <main> landmark`);
    assert.match(html, /<nav\b[^>]*aria-label="[^"]+"/, `${relPath} missing labeled <nav> landmark`);
    assert.match(html, /<footer\b/, `${relPath} missing <footer> landmark`);

    const h1Matches = html.match(/<h1\b[^>]*>/g) || [];
    assert.equal(h1Matches.length, 1, `${relPath} must have exactly one <h1>, found ${h1Matches.length}`);
  }
});

test('zero forbidden client terms, local paths, em/en dashes, or AI slop words across all text files', () => {
  const files = walkFiles(ROOT);
  assert.ok(files.length >= 9, 'Expected site source files to be scanned');

  for (const fullPath of files) {
    const rel = path.relative(ROOT, fullPath);
    const content = fs.readFileSync(fullPath, 'utf8');

    assert.equal(content.includes('\u2014'), false, `${rel} contains an em dash`);
    assert.equal(content.includes('\u2013'), false, `${rel} contains an en dash`);

    const masked = content.replace(HANDLE_MASK, '__GH_HANDLE__');
    for (const pattern of FORBIDDEN_PATTERNS) {
      const hit = masked.match(pattern);
      assert.equal(hit, null, `${rel} matched forbidden pattern ${pattern}: ${hit?.[0]}`);
    }

    if (rel === 'tests/verify-site.mjs') continue;

    for (const slop of AI_SLOP_PATTERNS) {
      const hit = masked.match(slop);
      assert.equal(hit, null, `${rel} matched banned AI wording ${slop}: ${hit?.[0]}`);
    }
  }
});
