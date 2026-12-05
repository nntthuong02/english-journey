import { describe, expect, it } from 'vitest';
import { loadWords } from '../content/loaders';
import type { IoeExamConfig, IoeQuestion } from '../content/types';
import {
  allocateQuestionCountsByType,
  buildIoeExam,
  createIoeExamLoader,
  DEFAULT_IOE_EXAM_CONFIG,
  loadIoeExamConfig,
  scoreIoeExam,
} from './exam';
import { isStaticIoeQuestion, type IoeAnswerInput } from './types';

describe('IOE exam config, builder, and scorer', () => {
  it('returns default exam config when exam-config.json is missing', () => {
    const loader = createIoeExamLoader({}, {});
    const loaded = loader.loadConfig();

    expect(loaded.source).toBe('default');
    expect(loaded.config).toEqual(DEFAULT_IOE_EXAM_CONFIG);
    expect(loadIoeExamConfig(null).source).toBe('default');
    expect(loadIoeExamConfig().source).toBe('file');
  });

  it('validates custom exam-config.json via Zod and rejects invalid configs', () => {
    const customConfig: IoeExamConfig = {
      '1': {
        questionCount: 10,
        durationSec: 300,
        typeWeights: { Q1: 0.5, Q3: 0.5 },
      },
    };
    const loader = createIoeExamLoader({ 'exam-config.json': customConfig }, {});
    const loaded = loader.loadConfig();
    expect(loaded.source).toBe('file');
    expect(loaded.config['1'].questionCount).toBe(10);

    const badLoader = createIoeExamLoader(
      { 'exam-config.json': { '1': { questionCount: -5, durationSec: 100, typeWeights: {} } } },
      {},
    );
    expect(() => badLoader.loadConfig()).toThrow();
  });

  it('allocates exact question counts using largest-remainder rounding', () => {
    const counts = allocateQuestionCountsByType(10, { Q1: 0.25, Q2: 0.25, Q3: 0.5 });
    expect(counts).toEqual({ Q1: 3, Q2: 2, Q3: 5 });

    const sum = Object.values(counts).reduce((a, b) => a + b, 0);
    expect(sum).toBe(10);
  });

  it('builds mock exams for all 3 default levels from words.json and gracefully handles missing static questions', () => {
    const words = loadWords();

    for (const level of ['1', '2', '3'] as const) {
      const exam = buildIoeExam({
        examLevel: level,
        words,
        seed: `exam-${level}`,
      });
      expect(exam.questionCount).toBe(DEFAULT_IOE_EXAM_CONFIG[level].questionCount);
      expect(exam.durationSec).toBe(DEFAULT_IOE_EXAM_CONFIG[level].durationSec);
      expect(new Set(exam.questions.map((q) => q.questionKey)).size).toBe(exam.questionCount);
    }

    const staticQ: IoeQuestion = {
      id: 'q6_1',
      type: 'Q6',
      topic: 't13',
      level: 1,
      skill: 'grammar:a_an',
      stem: 'I have ___ orange.',
      image: null,
      audio: null,
      options: ['a', 'an', 'the', 'two'],
      answer: 1,
      explainVi: 'Dùng an trước nguyên âm.',
    };

    const customWithStatic: IoeExamConfig = {
      '1': {
        questionCount: 10,
        durationSec: 600,
        typeWeights: { Q1: 0.5, Q6: 0.5 }, // 5 Q1 + 5 Q6, but only 1 static Q6 exists -> fills remaining 4 cleanly
      },
    };
    const mixedExam = buildIoeExam({
      examLevel: '1',
      words,
      staticQuestions: [staticQ],
      config: customWithStatic,
      seed: 'mixed-static',
    });
    expect(mixedExam.questionCount).toBe(10);
    expect(mixedExam.typeCounts.Q6).toBe(1);
  });

  it('scores an exam, produces byType tuples, wrongItems, and up to 5 weakest skills', () => {
    const words = loadWords();
    const exam = buildIoeExam({
      examLevel: '1',
      words,
      seed: 'score-test',
    });

    const submissions: Record<string, IoeAnswerInput> = {};
    exam.questions.forEach((q, idx) => {
      // Make every even-indexed question right and odd-indexed question wrong
      const shouldPass = idx % 2 === 0;
      if (isStaticIoeQuestion(q)) {
        submissions[q.questionKey] = shouldPass ? q.answer : (q.answer + 1) % q.options.length;
      } else if (q.type === 'Q1' || q.type === 'Q7') {
        submissions[q.questionKey] = shouldPass
          ? q.answerIndex
          : (q.answerIndex + 1) % q.options.length;
      } else if (q.type === 'Q8') {
        const map: Record<string, string> = {};
        q.pairs.forEach((p, pairIdx) => {
          map[p.pairId] =
            shouldPass || pairIdx > 0 ? p.pairId : q.pairs[(pairIdx + 1) % q.pairs.length].pairId;
        });
        submissions[q.questionKey] = map;
      } else {
        submissions[q.questionKey] = shouldPass
          ? q.expectedLetters
          : q.expectedLetters.map((ch) => (ch.toLowerCase() === 'z' ? 'x' : 'z'));
      }
    });

    const report = scoreIoeExam(exam, submissions, 420);
    expect(report.totalQuestions).toBe(20);
    expect(report.score).toBe(10);
    expect(report.wrongItems).toHaveLength(10);
    expect(report.durationSec).toBe(420);
    expect(report.weakestSkills.length).toBeLessThanOrEqual(5);
    expect(report.weakestSkills.length).toBeGreaterThan(0);

    const totalFromByType = Object.values(report.byType).reduce((sum, [, total]) => sum + total, 0);
    expect(totalFromByType).toBe(20);
  });
});
