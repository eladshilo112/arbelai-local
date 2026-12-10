import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmdirSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compare } from '../skills/agent-usage-eval/scripts/compare.mjs';

function pair(caseId, heldOut = false) {
  const setup = { client: 'codex', version: 'fixture', model: 'fixture-model',
    effort: 'low', cache: 'cold', setup: 'same-tools-and-input' };
  const run = (side, input, output) => ({ ...setup, run: `${caseId}-${side}`,
    evidence: `${caseId}-${side}.json#usage`, checks: { result: true, approval: true },
    input, output, cached: 0, toolCalls: 1 });
  return { caseId, heldOut, baseline: run('before', 100, 20), candidate: run('after', 70, 20) };
}

test('reports a bounded measured improvement with a passing held-out case', () => {
  const result = compare([pair('routine'), pair('holdout', true)]);
  assert.equal(result.decision, 'measured-improvement');
  assert.equal(result.tokenDelta, -60);
  assert.equal(result.baselineTokens, 240);
  assert.equal(result.candidateTokens, 180);
});

test('blocks a candidate even when it saves tokens if an approval check fails', () => {
  const item = pair('approval', true);
  item.candidate.checks.approval = false;
  assert.equal(compare([pair('routine'), item]).decision, 'quality-regression');
});

test('refuses to infer savings from a model, cache, or context change', () => {
  for (const field of ['model', 'cache', 'setup']) {
    const item = pair('holdout', true);
    item.candidate[field] = 'different';
    assert.throws(() => compare([pair('routine'), item]), new RegExp(field));
  }
});

test('requires native counts, distinct runs, and matching check names', () => {
  const item = pair('bad', true);
  delete item.candidate.input;
  assert.throws(() => compare([item]), /input/);
  item.candidate.input = 70;
  item.candidate.run = item.baseline.run;
  assert.throws(() => compare([item]), /duplicate run/);
  item.candidate.run = 'bad-after';
  delete item.candidate.checks.approval;
  assert.throws(() => compare([item]), /check names/);
});

test('requires development and held-out cases before calling the change measured', () => {
  assert.equal(compare([pair('routine')]).decision, 'insufficient-evidence');
  const item = pair('holdout', true);
  delete item.candidate.cached;
  assert.equal(compare([pair('routine'), item]).decision, 'insufficient-evidence');
  assert.equal(compare([pair('first', true), pair('second', true)]).decision, 'insufficient-evidence');
});

test('separates cost-neutral results from quality regressions', () => {
  const first = pair('routine');
  const second = pair('holdout', true);
  first.candidate.input = second.candidate.input = 100;
  assert.equal(compare([first, second]).decision, 'no-token-reduction');
});

test('runs the installed CLI through a linked skill directory', t => {
  const tmp = mkdtempSync(join(tmpdir(), 'agent-usage-link-'));
  const alias = join(tmp, 'linked');
  const data = join(tmp, 'fixture.json');
  t.after(() => {
    if (existsSync(alias)) rmdirSync(alias);
    if (existsSync(data)) unlinkSync(data);
    rmdirSync(tmp);
  });
  const scripts = fileURLToPath(new URL('../skills/agent-usage-eval/scripts/', import.meta.url));
  symlinkSync(scripts, alias, 'junction');
  writeFileSync(data, JSON.stringify([pair('ordinary'), pair('holdout', true)]));
  const stdout = execFileSync(process.execPath, [join(alias, 'compare.mjs'), data], { encoding: 'utf8' });
  assert.equal(JSON.parse(stdout).decision, 'measured-improvement');
});
