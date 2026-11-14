import assert from 'node:assert/strict';
import test from 'node:test';
import { activityFilter, directoryFilter } from '../src/controllers/directory.js';

test('directory combines qualification filters and normalizes ID digits', () => {
  const filter = directoryFilter({ q: '١٢', rank: ['لواء', 'عميد'], arkan: 'false', phd: 'true' });
  assert.deepEqual(filter.rank, { $in: ['لواء', 'عميد'] });
  assert.deepEqual(filter['qualifications.arkan'], { $ne: true });
  assert.equal(filter['qualifications.phd'], true);
  assert.ok(filter.$or[1].milId.test('0012'));
  assert.ok(filter.$or[1].milId.test('٠٠١٢'));
});

test('modified activity requires an edit after creation and uses half-open bounds', () => {
  const now = new Date('2026-11-14T10:00:00Z');
  const filter = activityFilter({ type: 'modified' }, now);
  assert.equal(filter.deletedAt, null);
  assert.deepEqual(filter.$or, [{
    updatedAt: { $gte: new Date('2026-11-13T10:00:00Z'), $lt: now },
    $expr: { $gt: ['$updatedAt', '$createdAt'] },
  }]);
  assert.throws(() => activityFilter({ range: 'custom' }, now), { status: 400 });
});
