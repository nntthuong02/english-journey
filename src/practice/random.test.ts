import { describe, expect, it } from 'vitest';
import { createRng, deriveSeed, hashSeed } from './random';

describe('Seeded PRNG utilities', () => {
  it('produces identical sequences for identical seeds (number or string)', () => {
    const a = createRng('session-seed-1');
    const b = createRng('session-seed-1');
    const seqA = [a.nextFloat(), a.nextInt(100), a.nextInt(100)];
    const seqB = [b.nextFloat(), b.nextInt(100), b.nextInt(100)];
    expect(seqA).toEqual(seqB);

    const c = createRng('session-seed-2');
    expect([c.nextFloat(), c.nextInt(100), c.nextInt(100)]).not.toEqual(seqA);
  });

  it('handles edge seeds (0, negative, NaN, empty string) cleanly', () => {
    expect(hashSeed(0)).toBeGreaterThan(0);
    expect(hashSeed(-42)).toBeGreaterThan(0);
    expect(hashSeed(Number.NaN)).toBeGreaterThan(0);
    expect(hashSeed('')).toBeGreaterThan(0);
    expect(deriveSeed(123, 'L2', 'apple')).toBe(deriveSeed(123, 'L2', 'apple'));
  });

  it('shuffles without mutating input and handles pickOne / pickMany', () => {
    const rng = createRng(42);
    const source = [1, 2, 3, 4, 5];
    const shuffled = rng.shuffle(source);

    expect(source).toEqual([1, 2, 3, 4, 5]);
    expect(shuffled).toHaveLength(5);
    expect(shuffled.slice().sort((x, y) => x - y)).toEqual(source);

    expect(rng.pickOne([])).toBeUndefined();
    expect(rng.pickMany([], 3)).toEqual([]);
    expect(rng.pickMany(source, 0)).toEqual([]);
    expect(rng.pickMany(source, 3)).toHaveLength(3);
    expect(() => rng.nextInt(0)).toThrow();
  });
});
