const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const code = fs.readFileSync('assets/model.js', 'utf8');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);
const M = sandbox.window.TAYA_MODEL;

function approx(a, b, tol = 1e-10) {
  assert.ok(Math.abs(a - b) <= tol, `Expected ${a} to be within ${tol} of ${b}`);
}

assert.strictEqual(M.MODEL_VERSION, 'SIM-DCE-2026.10');
assert.strictEqual(M.latentClasses.length, 4);
assert.strictEqual(M.validationTasks.length, 3);
assert.strictEqual(M.candidateTasks.length, 12);

const prior = M.prior();
approx(prior.reduce((a, b) => a + b, 0), 1);

const first = M.selectNextTask(prior, []);
assert.ok(first && first.id);

const updatedA = M.updatePosterior(prior, first, 'a');
approx(updatedA.reduce((a, b) => a + b, 0), 1);
assert.notDeepStrictEqual(updatedA, prior);

const updatedB = M.updatePosterior(prior, first, 'b');
approx(updatedB.reduce((a, b) => a + b, 0), 1);
assert.notDeepStrictEqual(updatedB, prior);

const updatedSame = M.updatePosterior(prior, first, 'same');
approx(updatedSame.reduce((a, b) => a + b, 0), 1);
assert.ok(updatedSame.every(Number.isFinite));

const updatedUnsure = M.updatePosterior(prior, first, 'unsure');
assert.deepStrictEqual(Array.from(updatedUnsure), Array.from(prior));

const used = [first.id];
const second = M.selectNextTask(updatedA, used);
assert.ok(second && second.id !== first.id);

const balanced = M.feasibleServices('balanced');
assert.strictEqual(balanced.length, 5);
assert.ok(!balanced.some(x => x.id === 'choice_structured'));

const digital = M.feasibleServices('digital_first');
assert.strictEqual(digital.length, 4);
assert.ok(digital.some(x => x.id === 'choice_structured'));

const limited = M.feasibleServices('continuity_limited');
assert.strictEqual(limited.length, 2);
assert.ok(limited.every(x => ['video_fast', 'self_directed'].includes(x.id)));

const ranking = M.rankServices(updatedA, 'balanced');
assert.strictEqual(ranking.length, 5);
assert.strictEqual(ranking[0].rank, 1);
assert.ok(Number.isFinite(ranking[0].utility));
approx(ranking.reduce((sum, x) => sum + x.choiceShare, 0), 1, 1e-9);
assert.ok(['close', 'moderate', 'clearer', 'single'].includes(ranking[0].rankingStrength.code));
assert.ok(!Object.prototype.hasOwnProperty.call(ranking[0], 'fitIndex'));

const filtered = M.rankServices(updatedA, 'balanced', { attr: 'mode', level: 'video' });
assert.ok(filtered.every(x => x.values.mode === 'video'));

const importance = M.attributeImportance(updatedA);
assert.strictEqual(importance.length, 6);
assert.strictEqual(importance.reduce((sum, row) => sum + row.percent, 0) >= 98, true);
assert.strictEqual(importance.reduce((sum, row) => sum + row.percent, 0) <= 102, true);

const validationProfile = {
  validationAnswers: [
    { answer: 'a', prediction: { predicted: 'a', pA: 0.75, pB: 0.25 } },
    { answer: 'b', prediction: { predicted: 'a', pA: 0.60, pB: 0.40 } },
    { answer: 'unsure', prediction: { predicted: 'b', pA: 0.20, pB: 0.80 } }
  ]
};
const summary = M.validationSummary(validationProfile);
assert.strictEqual(summary.total, 3);
assert.strictEqual(summary.evaluable, 2);
assert.strictEqual(summary.matches, 1);
approx(summary.agreement, 0.5);
assert.strictEqual(summary.unsure, 1);

const comparison = M.compareProfiles(prior, updatedA);
assert.strictEqual(comparison.length, 6);
assert.ok(comparison.every(row => Number.isFinite(row.difference)));
assert.ok(comparison.every(row => !Object.prototype.hasOwnProperty.call(row, 'status')));

console.log('model tests passed');
