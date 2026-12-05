export type SeedInput = number | string;

export interface SeededRng {
  readonly seed: number;
  nextFloat: () => number;
  nextInt: (maxExclusive: number) => number;
  shuffle: <T>(items: readonly T[]) => T[];
  pickOne: <T>(items: readonly T[]) => T | undefined;
  pickMany: <T>(items: readonly T[], count: number) => T[];
}

/**
 * Converts a number or string seed into an unsigned 32-bit integer using FNV-1a.
 */
export function hashSeed(seed: SeedInput): number {
  if (typeof seed === 'number') {
    if (!Number.isFinite(seed)) {
      return 0x9e3779b9;
    }
    const normalized = Math.trunc(seed) >>> 0;
    return normalized === 0 ? 0x6d2b79f5 : normalized;
  }

  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const unsigned = hash >>> 0;
  return unsigned === 0 ? 0x6d2b79f5 : unsigned;
}

/**
 * Derives a deterministic child seed from a base seed and extra components.
 */
export function deriveSeed(baseSeed: SeedInput, ...parts: readonly (string | number)[]): number {
  const joined = [String(hashSeed(baseSeed)), ...parts.map(String)].join('|');
  return hashSeed(joined);
}

/**
 * Creates a deterministic Mulberry32 PRNG scoped to the caller (pure when kept local).
 */
export function createRng(seed: SeedInput): SeededRng {
  const initialSeed = hashSeed(seed);
  let state = initialSeed;

  const nextFloat = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const nextInt = (maxExclusive: number): number => {
    if (maxExclusive <= 0 || !Number.isFinite(maxExclusive)) {
      throw new Error(`maxExclusive must be a positive finite number, got ${maxExclusive}`);
    }
    return Math.floor(nextFloat() * Math.floor(maxExclusive));
  };

  const shuffle = <T>(items: readonly T[]): T[] => {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = nextInt(i + 1);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  };

  const pickOne = <T>(items: readonly T[]): T | undefined => {
    if (items.length === 0) {
      return undefined;
    }
    return items[nextInt(items.length)];
  };

  const pickMany = <T>(items: readonly T[], count: number): T[] => {
    if (count <= 0 || items.length === 0) {
      return [];
    }
    return shuffle(items).slice(0, Math.min(count, items.length));
  };

  return {
    seed: initialSeed,
    nextFloat,
    nextInt,
    shuffle,
    pickOne,
    pickMany,
  };
}
