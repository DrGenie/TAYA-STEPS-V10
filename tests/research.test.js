const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const code = fs.readFileSync('assets/research.js', 'utf8');
const sandbox = {
  window: {
    TAYA_CONFIG: { build: 'V10', dataMode: 'local-export', studyEndpoint: null },
    TAYA_MODEL: { MODEL_VERSION: 'SIM-DCE-2026.10', SCENARIO_VERSION: 'SIM-SVC-2026.10' }
  },
  Math,
  Date,
  JSON,
  console
};
vm.createContext(sandbox);
vm.runInContext(code, sandbox);
const R = sandbox.window.TAYA_RESEARCH;

let record = R.getRecord();
assert.strictEqual(record.build, 'V10');
assert.ok(record.sessionId.startsWith('SESSION-'));
assert.ok(record.dyadId.startsWith('DYAD-'));
assert.ok(Array.isArray(record.events));

const initialEvents = record.events.length;
R.log('unit_test_event', { answer: 'unsure' });
record = R.getRecord();
assert.strictEqual(record.events.length, initialEvents + 1);
assert.strictEqual(record.events[record.events.length - 1].payload.answer, 'unsure');

R.setScenario('digital_first');
record = R.getRecord();
assert.strictEqual(record.activeScenarioId, 'digital_first');

R.saveSharedDecision({ optionId: 'video_fast', reason: 'first_recommended' });
R.saveFeedback({ easy_use: 5, confidence: 4 });
R.complete();
record = R.getRecord();
assert.strictEqual(record.sharedDecision.optionId, 'video_fast');
assert.strictEqual(record.feedback.easy_use, 5);
assert.ok(record.completedAt);
assert.strictEqual(record.transport.endpointConfigured, false);

console.log('research record tests passed');
