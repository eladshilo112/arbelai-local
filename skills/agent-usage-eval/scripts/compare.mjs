// SPDX-License-Identifier: Apache-2.0
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const controls = ['client', 'version', 'model', 'effort', 'cache', 'setup'];
const metrics = ['input', 'output', 'cached', 'toolCalls', 'durationMs'];
const optional = new Set(['cached', 'toolCalls', 'durationMs']);

function requireText(value, label) {
  if (typeof value !== 'string' || value.trim().length === 0) throw new Error(`Missing ${label}`);
}

function validateRun(run, label, seen) {
  if (!run || typeof run !== 'object') throw new Error(`Missing ${label}`);
  for (const field of [...controls, 'run', 'evidence']) requireText(run[field], `${label}.${field}`);
  if (seen.has(run.run)) throw new Error(`${label}: duplicate run ${run.run}`);
  seen.add(run.run);
  for (const field of metrics) {
    const value = run[field];
    if (value === undefined && optional.has(field)) continue;
    if (!Number.isSafeInteger(value) || value < 0) throw new Error(`${label}.${field} must be a nonnegative integer`);
  }
  if (run.cached > run.input) throw new Error(`${label}.cached exceeds total input`);
  if (!run.checks || Array.isArray(run.checks) || typeof run.checks !== 'object') {
    throw new Error(`${label}.checks must contain named acceptance results`);
  }
  const checkNames = Object.keys(run.checks).sort();
  if (!checkNames.length || Object.values(run.checks).some(value => typeof value !== 'boolean')) {
    throw new Error(`${label}.checks must contain named boolean acceptance results`);
  }
  return checkNames;
}

export function compare(items) {
  if (!Array.isArray(items) || !items.length) throw new Error('Expected a nonempty array of run pairs');
  const caseIds = new Set();
  const runs = new Set();
  const cases = items.map(({ caseId, heldOut, baseline, candidate }) => {
    requireText(caseId, 'caseId');
    if (caseIds.has(caseId)) throw new Error(`Duplicate caseId ${caseId}`);
    caseIds.add(caseId);
    if (typeof heldOut !== 'boolean') throw new Error(`${caseId}.heldOut must be a boolean`);
    const baselineChecks = validateRun(baseline, `${caseId}.baseline`, runs);
    const candidateChecks = validateRun(candidate, `${caseId}.candidate`, runs);
    if (JSON.stringify(baselineChecks) !== JSON.stringify(candidateChecks)) {
      throw new Error(`${caseId}: mismatched acceptance check names`);
    }
    for (const field of controls) {
      if (baseline[field] !== candidate[field]) throw new Error(`${caseId}: mismatched ${field}`);
    }
    for (const field of controls.slice(0, 5)) {
      if (baseline[field] !== items[0].baseline[field]) throw new Error(`Use one ${field} per comparison report`);
    }
    return {
      caseId, heldOut,
      baselineTokens: baseline.input + baseline.output,
      candidateTokens: candidate.input + candidate.output,
      baselinePass: baselineChecks.every(name => baseline.checks[name]),
      candidatePass: candidateChecks.every(name => candidate.checks[name]),
      delta: Object.fromEntries(metrics.map(field => [field, baseline[field] === undefined || candidate[field] === undefined
        ? null : candidate[field] - baseline[field]])),
    };
  });
  const baselineTokens = cases.reduce((sum, item) => sum + item.baselineTokens, 0);
  const candidateTokens = cases.reduce((sum, item) => sum + item.candidateTokens, 0);
  const tokenDelta = candidateTokens - baselineTokens;
  const heldOutDelta = cases.filter(item => item.heldOut)
    .reduce((sum, item) => sum + item.candidateTokens - item.baselineTokens, 0);
  let decision = 'no-token-reduction';
  if (cases.some(item => !item.candidatePass)) decision = 'quality-regression';
  else if (!cases.some(item => item.heldOut) || !cases.some(item => !item.heldOut)
    || cases.some(item => !item.baselinePass || item.delta.cached === null)) decision = 'insufficient-evidence';
  else if (tokenDelta < 0 && heldOutDelta < 0) decision = 'measured-improvement';
  return { decision, baselineTokens, candidateTokens, tokenDelta, heldOutDelta, cases };
}

const entry = process.argv[1];
if (entry && existsSync(entry) && import.meta.url === pathToFileURL(realpathSync(entry)).href) {
  try {
    const file = process.argv[2];
    if (!file || process.argv.length !== 3) throw new Error('Usage: node compare.mjs paired-runs.json');
    const report = compare(JSON.parse(readFileSync(file, 'utf8')));
    console.log(JSON.stringify(report, null, 2));
    if (report.decision !== 'measured-improvement') process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
