import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateTokensCss } from './tokensGenerator';

describe('generateTokensCss', () => {
  it('generates CSS variables matching design/tokens.json', () => {
    const raw = JSON.parse(
      readFileSync(resolve(process.cwd(), 'design/tokens.json'), 'utf8'),
    ) as unknown;

    const css = generateTokensCss(raw);

    expect(css).toContain('--color-bg: #fff9ec;');
    expect(css).toContain('--color-primary: #2f80ed;');
    expect(css).toContain('--color-topic-t01: #ffb45c;');
    expect(css).toContain('--color-topic-t24: #b5d5e8;');
    expect(css).toContain('--space-16: 16px;');
    expect(css).toContain('--radius-32: 32px;');
    expect(css).toContain('--text-word-xl: 64px;');
    expect(css).toContain('--leading-word-xl: 72px;');
    expect(css).toContain('--weight-title: 800;');
    expect(css).toContain('--touch-min: 64px;');
  });

  it('throws on invalid token schema', () => {
    expect(() => generateTokensCss({ source: 'bad' })).toThrow();
  });
});
