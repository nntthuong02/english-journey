import type { Word } from '../../content/types';
import { isAsciiLetter } from '../../practice/hiding';
import {
  isStaticIoeQuestion,
  type GenerateIoeContext,
  type IoeAnswerInput,
  type IoeCheckResult,
  type IoeExercise,
  type IoeGeneratedQuestion,
  type IoeGeneratedQuestionType,
} from '../types';
import { hasUsableImage } from './helpers';
import { generateQ1, generateQ2, generateQ3, generateQ4 } from './q1to4';
import { generateQ7, generateQ8 } from './q7to8';

export {
  countAsciiLetters,
  hasMultipleDistinctLetters,
  hasUsableImage,
  isWordEligibleForIoeType,
  buildIoeQuestionKey,
} from './helpers';
export { generateQ1, generateQ2, generateQ3, generateQ4 } from './q1to4';
export type { GenerateQ1Options, GenerateQ2Options, GenerateQ3Options } from './q1to4';
export { generateQ7, generateQ8 } from './q7to8';
export type { GenerateQ7Options } from './q7to8';

/**
 * Unified generator dispatcher for Q1-Q4, Q7, Q8 from words.json.
 */
export function generateIoeQuestion(
  type: IoeGeneratedQuestionType,
  target: Word,
  context: GenerateIoeContext,
): IoeGeneratedQuestion {
  switch (type) {
    case 'Q1':
      return generateQ1(target, context.pool, context.seed, {
        optionCount: context.optionCount,
      });
    case 'Q2':
      return generateQ2(target, context.seed, {
        letterErrors: context.letterErrors,
      });
    case 'Q3':
      return generateQ3(target, context.seed, {
        letterErrors: context.letterErrors,
      });
    case 'Q4':
      return generateQ4(target, context.seed);
    case 'Q7':
      return generateQ7(target, context.pool, context.seed, {
        topicTitlesVi: context.topicTitlesVi,
      });
    case 'Q8': {
      const targets = context.matchTargets ?? [
        target,
        ...context.pool.filter((w) => w.id !== target.id && hasUsableImage(w)),
      ];
      return generateQ8(targets, context.seed, context.pairCount ?? 4);
    }
  }
}

function normalizeLetters(input: string | readonly string[]): string[] {
  if (typeof input === 'string') {
    return [...input].filter(isAsciiLetter);
  }
  return input.map((item) => item.trim()).filter((item) => item.length > 0);
}

function tokenizeSentenceForQ5(sentence: string): string[] {
  return sentence
    .replace(/([?!.,])/g, ' $1 ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function normalizeQ5Sentence(raw: string): string {
  return raw
    .replace(/,/g, '')
    .replace(/\s+([?!.])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Evaluates a user's answer for both generated (Q1-Q4, Q7, Q8) and static IOE questions.
 */
export function checkIoeAnswer(question: IoeExercise, input: IoeAnswerInput): IoeCheckResult {
  if (isStaticIoeQuestion(question)) {
    if (question.type === 'Q5' && (Array.isArray(input) || typeof input === 'string')) {
      const expectedSentence = question.options[question.answer] ?? '';
      const userTokens = Array.isArray(input)
        ? input.map((t) => t.trim()).filter(Boolean)
        : tokenizeSentenceForQ5(input);
      const expectedTokens = tokenizeSentenceForQ5(expectedSentence).filter((t) => t !== ',');
      const userCleanTokens = userTokens.filter((t) => t !== ',');
      const wrongSlotIndices: number[] = [];
      for (let i = 0; i < expectedTokens.length; i += 1) {
        if ((userCleanTokens[i] ?? '').toLowerCase() !== expectedTokens[i].toLowerCase()) {
          wrongSlotIndices.push(i);
        }
      }
      const userNormalized = normalizeQ5Sentence(userTokens.join(' '));
      const expectedNormalized = normalizeQ5Sentence(expectedSentence);
      return {
        correct: userNormalized.length > 0 && userNormalized === expectedNormalized,
        expected: expectedSentence,
        wrongSlotIndices,
      };
    }

    const selected = typeof input === 'number' ? input : -1;
    return {
      correct: selected === question.answer,
      expected: question.options[question.answer] ?? '',
      wrongSlotIndices: [],
    };
  }

  if (question.type === 'Q1' || question.type === 'Q7') {
    const selected = typeof input === 'number' ? input : -1;
    return {
      correct: selected === question.answerIndex,
      expected: question.options[question.answerIndex]?.word ?? '',
      wrongSlotIndices: [],
    };
  }

  if (question.type === 'Q8') {
    const mapping: Readonly<Record<string, string>> =
      typeof input === 'object' && input !== null && !Array.isArray(input)
        ? (input as Readonly<Record<string, string>>)
        : {};
    const wrongSlotIndices: number[] = [];
    question.pairs.forEach((pair, idx) => {
      if (mapping[pair.pairId] !== pair.pairId) {
        wrongSlotIndices.push(idx);
      }
    });
    return {
      correct:
        wrongSlotIndices.length === 0 && Object.keys(mapping).length === question.pairs.length,
      expected: question.pairs.map((p) => p.word).join(', '),
      wrongSlotIndices,
    };
  }

  // Q2, Q3, Q4: letter-slot comparison against expectedLetters
  const provided = typeof input === 'string' || Array.isArray(input) ? normalizeLetters(input) : [];
  const expected = question.expectedLetters;
  const wrongSlotIndices: number[] = [];

  for (let i = 0; i < expected.length; i += 1) {
    if (expected[i].toLowerCase() !== (provided[i] ?? '').toLowerCase()) {
      wrongSlotIndices.push(i);
    }
  }

  return {
    correct: provided.length === expected.length && wrongSlotIndices.length === 0,
    expected: question.word,
    wrongSlotIndices,
  };
}
