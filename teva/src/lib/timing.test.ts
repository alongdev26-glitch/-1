import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatTime, wordAt } from './timing.ts';

test('wordAt finds the current word', () => {
  const t = [0.5, 1.2, 2.0, 3.4];
  assert.equal(wordAt(t, 0.1), -1);
  assert.equal(wordAt(t, 0.5), 0);
  assert.equal(wordAt(t, 1.9), 1);
  assert.equal(wordAt(t, 10), 3);
  assert.equal(wordAt([], 1), -1);
});

test('formatTime', () => {
  assert.equal(formatTime(75.4), '1:15');
  assert.equal(formatTime(NaN), '0:00');
});
