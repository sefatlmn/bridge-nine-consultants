import test from 'node:test';
import assert from 'node:assert/strict';
import { confirmDecision, scoreUnits, formatScore, scoreBand, needsReloadWarning } from '../src/lib/simulation.ts';

const question = { correct: 'B', options: [{ id: 'A' }, { id: 'B' }, { id: 'C' }] };
const emptyRun = () => Array(7).fill(null);

test('correct decisions earn one point, or half a point with a tip', () => {
  for (const [tipUsed, expected] of [[false, 2], [true, 1]]) {
    const original = emptyRun();
    const result = confirmDecision(original, 0, 'B', question, tipUsed);
    assert.equal(result[0].points, expected);
    assert.equal(result[0].tipUsed, tipUsed);
    assert.equal(result[0].correct, true);
    assert.equal(original[0], null);
    assert.equal(result.slice(1).filter(Boolean).length, 0);
  }
});

test('incorrect decisions earn zero with and without a tip', () => {
  for (const tipUsed of [true, false]) {
    const result = confirmDecision(emptyRun(), 0, 'A', question, tipUsed);
    assert.equal(result[0].points, 0);
    assert.equal(result[0].correct, false);
  }
});

test('repeated confirmation cannot change or re-award a locked answer', () => {
  const confirmed = confirmDecision(emptyRun(), 0, 'B', question, true);
  assert.equal(confirmDecision(confirmed, 0, 'A', question, false), confirmed);
  assert.equal(confirmDecision(confirmed, 0, 'B', question, false), confirmed);
  assert.equal(scoreUnits(confirmed), 1);
});

test('missing, invalid and out-of-range selections are rejected', () => {
  const original = emptyRun();
  for (const selected of [null, '', 'D', '<script>alert(1)</script>']) {
    assert.equal(confirmDecision(original, 0, selected, question, false), original);
  }
  for (const index of [-1, 7, 0.5, NaN]) {
    assert.equal(confirmDecision(original, index, 'B', question, false), original);
  }
});

test('all seven decisions accumulate exactly once, including half-points', () => {
  let run = emptyRun();
  for (let i = 0; i < 7; i++) run = confirmDecision(run, i, 'B', question, i === 0);
  assert.equal(run.filter(Boolean).length, 7);
  assert.equal(scoreUnits(run), 13);
  assert.equal(formatScore(scoreUnits(run)), '6.5');
  assert.equal(formatScore(0), '0');
  assert.equal(formatScore(14), '7');
  assert.equal(scoreUnits(emptyRun()), 0);
});

test('result bands preserve the supplied boundary values', () => {
  for (let units = 0; units <= 14; units++) {
    assert.equal(scoreBand(units), units <= 7 ? 'preparation' : units <= 11 ? 'on-track' : 'prepared');
  }
});

test('reload warning protects started runs and results, not welcome or finish', () => {
  assert.equal(needsReloadWarning('question'), true);
  assert.equal(needsReloadWarning('results'), true);
  assert.equal(needsReloadWarning('welcome'), false);
  assert.equal(needsReloadWarning('end'), false);
});
