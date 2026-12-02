import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activeOccasions } from './occasions.ts';

test('winter weekday in Kislev', () => {
  const on = activeOccasions(new Date(2026, 11, 2));
  assert.ok(on.has('winter') && on.has('rain'));
  assert.ok(!on.has('aseret') && !on.has('chanukah'));
});
test('Chanukah 2026', () => {
  assert.ok(activeOccasions(new Date(2026, 11, 7)).has('chanukah'));
  assert.ok(activeOccasions(new Date(2026, 11, 7)).has('miracles'));
});
test('summer after Pesach', () => {
  const on = activeOccasions(new Date(2026, 5, 10));
  assert.ok(on.has('summer') && on.has('dew'));
});
test('Yom Kippur week and Rosh Chodesh', () => {
  assert.ok(activeOccasions(new Date(2026, 8, 15)).has('aseret'));
  assert.ok(activeOccasions(new Date(2026, 9, 12)).has('rc')); // Rosh Chodesh Cheshvan 5787
});
test('Tzom Gedaliah is a fast', () => {
  assert.ok(activeOccasions(new Date(2026, 8, 14)).has('fast'));
});
