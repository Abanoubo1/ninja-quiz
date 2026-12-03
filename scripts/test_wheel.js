const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {webcrypto} = require('node:crypto');
const {join} = require('node:path');

const root = join(__dirname, '..');
const html = fs.readFileSync(join(root, 'question-bank.html'), 'utf8');
const upgrade = fs.readFileSync(join(root, 'game-upgrade.js'), 'utf8');
const randomIndex = html.match(/function randomIndex\(max\)\{[^\n]+\}/)[0];
const shuffle = html.match(/function shuffle\(items\)\{[^\n]+\}/)[0];
const wheelSlotsFor = upgrade.match(/function wheelSlotsFor\(teamIds\) \{[\s\S]*?\n\}/)[0];
const makeSlots = vm.runInNewContext(
  `${randomIndex}\n${shuffle}\n${wheelSlotsFor}\nwheelSlotsFor`,
  {crypto: webcrypto}
);

for (const count of [2, 3, 4]) {
  const ids = Array.from({length: count}, (_, index) => index);
  const pairings = new Set();
  for (let draw = 0; draw < 200; draw++) {
    const slots = Array.from(makeSlots(ids));
    assert.deepEqual([...slots].sort(), ids);
    pairings.add(slots.slice(0, 2).sort().join('-'));
  }
  assert.equal(pairings.size, count === 2 ? 1 : count === 3 ? 3 : 6);
}
console.log('Wheel test passed: one sector per team and varied pairings.');
