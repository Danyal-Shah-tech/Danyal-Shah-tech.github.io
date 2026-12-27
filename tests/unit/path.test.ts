import assert from 'node:assert/strict';
import { test } from 'node:test';
import { route } from '../../src/scripts/path.ts';

const wide = route({ x: 1274, y: 232, low: 690, end: 158, turnsDown: true });
const small = route({ x: 487, y: 103, low: 500, end: -220, turnsDown: false });

test('the way has no jumps and no sudden turns', () => {
  for (const way of [wide, small]) {
    let last = way.at(0);
    for (let s = 1; s <= way.length; s++) {
      const now = way.at(s);
      const step = Math.hypot(now.x - last.x, now.y - last.y);
      assert.ok(step > 0.98 && step < 1.02, `a step of ${step} at ${s}`);
      assert.ok(Math.abs(now.tilt - last.tilt) < 1, `turned ${now.tilt - last.tilt} degrees at ${s}`);
      last = now;
    }
  }
});

test('it goes through the glass and ends in the pipe beside the text', () => {
  const start = wide.at(0);
  assert.deepEqual([Math.round(start.x), Math.round(start.y)], [1274, 232]);
  const end = wide.at(wide.length);
  assert.ok(Math.abs(end.x - 72) < 0.01 && end.y > 776);
  assert.ok(small.at(small.length).x < 0);
});

test('words read left to right on the lower run', () => {
  const point = wide.at(wide.along(600));
  assert.ok(Math.abs(point.x - 600) < 0.01 && Math.abs(point.y - 690) < 0.01 && Math.abs(point.tilt) < 0.01);
});
