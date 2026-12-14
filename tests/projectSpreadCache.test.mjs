import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createProjectSpreadCache } from '../src/scene/projectSpreadCache.ts';

function setup() {
  const created = [];
  const disposed = [];
  const cache = createProjectSpreadCache((index) => {
    const spread = { index, dispose: () => disposed.push(spread) };
    created.push(spread);
    return spread;
  });
  return { cache, created, disposed };
}

test('creates only requested spreads and reuses cached textures', () => {
  const { cache, created } = setup();
  assert.equal(created.length, 0);
  const current = cache.get(4);
  assert.equal(cache.get(4), current);
  assert.deepEqual(created.map((spread) => spread.index), [4]);
});

test('keeps both turning pages and neighbors, then releases obsolete spreads on landing', () => {
  const { cache, disposed } = setup();
  const previous = cache.get(0);
  const from = cache.get(1);
  const to = cache.get(5);
  const leftNeighbor = cache.get(4);
  const rightNeighbor = cache.get(6);

  cache.retain([1, 4, 5, 6]);
  assert.deepEqual(disposed, [previous]);
  assert.equal(cache.get(1), from);
  assert.equal(cache.get(5), to);

  cache.retain([4, 5, 6]);
  assert.deepEqual(disposed, [previous, from]);
  assert.equal(cache.get(4), leftNeighbor);
  assert.equal(cache.get(6), rightNeighbor);

  cache.retain([5]);
  assert.deepEqual(disposed, [previous, from, leftNeighbor, rightNeighbor]);
  assert.notEqual(cache.get(1), from);
});

test('cleanup releases each texture once and permits StrictMode effect setup again', () => {
  const { cache, created, disposed } = setup();
  const initial = cache.get(0);
  cache.get(1);
  cache.dispose();
  cache.dispose();
  assert.deepEqual(disposed, created);

  assert.notEqual(cache.get(0), initial);
  cache.dispose();
  assert.deepEqual(disposed, created);
});
