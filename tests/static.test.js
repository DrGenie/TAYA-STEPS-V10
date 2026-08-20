const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = process.cwd();
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const localRefs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
  .map(m => m[1])
  .filter(ref => !ref.startsWith('#') && !ref.startsWith('http') && !ref.startsWith('mailto:'));

for (const ref of localRefs) {
  const target = path.join(root, ref.split('?')[0]);
  assert.ok(fs.existsSync(target), `Missing local asset referenced by index.html: ${ref}`);
}

for (const required of [
  'assets/config.js',
  'assets/model.js',
  'assets/research.js',
  'assets/app.js',
  'assets/styles.css',
  'data/research-record.schema.json',
  'data/simulated-dce.json',
  'data/service-scenarios.json',
  'README.md',
  'METHODS.md',
  'STUDY3-IMPLEMENTATION.md',
  'ACCESSIBILITY.md',
  'DATA-AND-SECURITY.md',
  'DEPLOYMENT.md',
  'TEAM-DEMO-GUIDE.md'
]) {
  assert.ok(fs.existsSync(path.join(root, required)), `Missing required file: ${required}`);
}

assert.ok(html.includes('quick-exit-action'));
assert.ok(html.includes('research-view-button'));
assert.ok(html.includes('Simulation version'));

const app = fs.readFileSync(path.join(root, 'assets/app.js'), 'utf8');
for (const phrase of [
  'I am not sure',
  'These would work about the same',
  'Three quick checks before your results',
  'Young person results are now hidden',
  'No automatic averaging',
  'Try a must-have feature',
  'Study 3 feasibility feedback',
  'Download research record'
]) {
  assert.ok(app.includes(phrase), `Expected V10 flow text not found: ${phrase}`);
}

console.log('static tests passed');
