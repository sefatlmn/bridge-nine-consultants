import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCssDuration } from '../src/lib/duration.ts';

test('CSS durations are converted to milliseconds', () => {
  assert.equal(parseCssDuration('320ms', 100), 320);
  assert.equal(parseCssDuration('.42s', 100), 420);
  assert.equal(parseCssDuration('0s', 100), 0);
});

test('invalid CSS durations use the provided fallback', () => {
  for (const value of ['', '420', '-1s', '1sec', '1e3ms', 'Infinitys']) {
    assert.equal(parseCssDuration(value, 100), 100);
  }
});
