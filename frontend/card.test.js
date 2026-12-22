import test from 'node:test';
import assert from 'node:assert/strict';
import { digits, cardDate, duration } from './src/components/cardFormat.js';

test('card preserves leading zeros and prints year first', () => {
  assert.equal(digits('0102'), '٠١٠٢');
  assert.equal(cardDate('2020-01-02T00:00:00Z'), '٢٠٢٠/٠١/٠٢');
  assert.equal(cardDate('07/2025'), '٢٠٢٥/٠٧');
  assert.equal(cardDate(null), '');
});

test('service counts completed months and leaves missing dates blank', () => {
  const today = new Date(2026, 0, 9);
  assert.deepEqual(duration('2021-11-10', today), ['١', '٤']);
  assert.deepEqual(duration('2021-11-09', today), ['٢', '٤']);
  assert.deepEqual(duration(null, today), ['', '']);
});

