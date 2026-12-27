import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { clean, read, verdict, type Model } from '../../src/scripts/greek.ts';

const model = JSON.parse(fs.readFileSync(new URL('../../src/data/greek.json', import.meta.url), 'utf8')) as Model;
// What the Python model says about the same messages. `python letters.py` in the classifier repo makes both.
const expected = JSON.parse(fs.readFileSync(new URL('./greek-expected.json', import.meta.url), 'utf8')) as [string, number][];

test('the browser model agrees with the Python one', () => {
  for (const [message, greek] of expected) {
    const reading = read(message, model);
    assert.ok(reading, message);
    assert.ok(Math.abs(reading.greek - greek) < 0.001, `${message}: ${reading.greek} here, ${greek} in Python`);
  }
});

test('links, accents and capitals are cleaned the same way as in training', () => {
  assert.equal(clean('  Kalimera!!  https://example.com/x?y=1 TI kaneis; '), 'kalimera ti kaneis');
  assert.equal(clean('8elw na\nfygw'), '8elw na fygw');
});

test('a message without Latin letters gives no reading', () => {
  for (const message of ['', '   ', '123', 'καλημέρα', '؟؟']) assert.equal(read(message, model), null);
});

test('letters share the pull of their patterns', () => {
  const reading = read('pame gia kafe', model)!;
  assert.equal(reading.lean.length, 'pame gia kafe'.length);
  assert.equal(reading.lean[4], 0); // the space
  const sum = reading.lean.reduce((a, b) => a + b, model.bias);
  assert.ok(Math.abs(1 / (1 + Math.exp(-sum)) - reading.greek) < 1e-9);
});

test('the answer says so when it is not sure', () => {
  const base = { text: '', lean: [] };
  assert.equal(verdict({ ...base, greek: 0.9 }).answer, 'Greek');
  assert.equal(verdict({ ...base, greek: 0.1 }).answer, 'English');
  assert.equal(verdict({ ...base, greek: 0.5 }).answer, 'Could be either');
});
