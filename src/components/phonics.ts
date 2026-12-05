export type PhonicsKind = 'vowel' | 'consonant' | 'digraph' | 'other';

export interface PhonicsSegment {
  text: string;
  kind: PhonicsKind;
}

const DIGRAPHS = new Set([
  'ch',
  'sh',
  'th',
  'ph',
  'wh',
  'ng',
  'ck',
  'qu',
  'ee',
  'oo',
  'ea',
  'ai',
  'ay',
  'oa',
  'ow',
  'ou',
  'oi',
  'oy',
  'ar',
  'er',
  'ir',
  'or',
  'ur',
]);

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

/**
 * Splits an English word/phrase into color-codable phonics segments
 * (digraphs, vowels, consonants, and non-letter separators).
 */
export function segmentPhonics(word: string): PhonicsSegment[] {
  const segments: PhonicsSegment[] = [];
  let index = 0;

  while (index < word.length) {
    const pair = word.slice(index, index + 2).toLowerCase();
    if (pair.length === 2 && DIGRAPHS.has(pair)) {
      segments.push({ text: word.slice(index, index + 2), kind: 'digraph' });
      index += 2;
      continue;
    }

    const ch = word[index];
    const lower = ch.toLowerCase();
    if (VOWELS.has(lower)) {
      segments.push({ text: ch, kind: 'vowel' });
    } else if (/^[a-z]$/.test(lower)) {
      segments.push({ text: ch, kind: 'consonant' });
    } else {
      segments.push({ text: ch, kind: 'other' });
    }
    index += 1;
  }

  return segments;
}
