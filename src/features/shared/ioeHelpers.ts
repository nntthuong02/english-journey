import { assetUrl } from '../../app/assets';
import { decodeUtf8Mojibake } from '../../content/textEncoding';
import type { IoeAnswerInput, IoeExamScoreReport, IoeExercise, IoeQuestionType } from '../../ioe';

/**
 * Safely repairs double-encoded UTF-8 Vietnamese strings if a JSON source was saved with Latin-1/CP1252 mojibake,
 * while returning valid UTF-8 strings untouched.
 */
export function decodeVietnameseText(raw: string): string {
  return decodeUtf8Mojibake(raw);
}

export interface IoeTypeMeta {
  type: IoeQuestionType;
  shortVi: string;
  descVi: string;
  skillLabelVi: string;
}

export const IOE_TYPE_LIST: readonly IoeTypeMeta[] = [
  {
    type: 'Q1',
    shortVi: 'Nghe chọn tranh',
    descVi: 'Nghe từ tiếng Anh rồi chọn bức tranh đúng.',
    skillLabelVi: 'Nghe hiểu từ vựng',
  },
  {
    type: 'Q2',
    shortVi: 'Nghe điền từ',
    descVi: 'Nghe phát âm và điền chữ cái hoặc gõ cả từ.',
    skillLabelVi: 'Nghe & chính tả',
  },
  {
    type: 'Q3',
    shortVi: 'Nhìn tranh điền chữ',
    descVi: 'Quan sát hình và điền chữ cái còn thiếu.',
    skillLabelVi: 'Đọc từ & chính tả',
  },
  {
    type: 'Q4',
    shortVi: 'Xếp chữ thành từ',
    descVi: 'Sắp xếp các thẻ chữ cái thành từ đúng.',
    skillLabelVi: 'Ghép chữ cái (Anagram)',
  },
  {
    type: 'Q5',
    shortVi: 'Xếp từ thành câu',
    descVi: 'Sắp xếp các từ cho sẵn thành câu hoàn chỉnh.',
    skillLabelVi: 'Trật tự câu',
  },
  {
    type: 'Q6',
    shortVi: 'Trắc nghiệm A/B/C/D',
    descVi: 'Chọn từ hoặc mẫu câu đúng điền vào chỗ trống.',
    skillLabelVi: 'Ngữ pháp & mẫu câu',
  },
  {
    type: 'Q7',
    shortVi: 'Chọn từ khác loại',
    descVi: 'Tìm 1 từ không cùng nhóm với 3 từ còn lại.',
    skillLabelVi: 'Phân loại từ vựng',
  },
  {
    type: 'Q8',
    shortVi: 'Nối từ – tranh',
    descVi: 'Chạm nối mỗi từ tiếng Anh với bức tranh đúng.',
    skillLabelVi: 'Đọc hiểu & nối cặp',
  },
  {
    type: 'Q9',
    shortVi: 'Nhìn tranh điền câu',
    descVi: 'Xem hình minh hoạ và chọn từ đúng điền vào câu.',
    skillLabelVi: 'Đọc tranh hoàn thành câu',
  },
  {
    type: 'Q10',
    shortVi: 'Đọc đoạn ngắn',
    descVi: 'Đọc đoạn văn ngắn rồi trả lời câu hỏi.',
    skillLabelVi: 'Đọc hiểu đoạn ngắn',
  },
  {
    type: 'Q11',
    shortVi: 'Chọn câu đúng',
    descVi: 'Phát hiện lỗi sai hoặc chọn câu viết đúng.',
    skillLabelVi: 'Nhận diện lỗi câu',
  },
];

export const IOE_TYPE_MAP: Readonly<Record<string, IoeTypeMeta>> = Object.fromEntries(
  IOE_TYPE_LIST.map((item) => [item.type, item]),
);

const SKILL_LABELS_VI: Readonly<Record<string, { label: string; practiceType: IoeQuestionType }>> = {
  'listening:vocab': { label: 'Nghe hiểu từ vựng (Q1)', practiceType: 'Q1' },
  'listening:spelling': { label: 'Nghe và viết chính tả (Q2)', practiceType: 'Q2' },
  'reading:spelling': { label: 'Nhìn tranh điền chữ (Q3)', practiceType: 'Q3' },
  'vocab:anagram': { label: 'Sắp xếp chữ cái (Q4)', practiceType: 'Q4' },
  'grammar:word_order': { label: 'Sắp xếp từ thành câu (Q5)', practiceType: 'Q5' },
  'grammar:be': { label: 'Động từ to be am/is/are (Q6)', practiceType: 'Q6' },
  'grammar:a_an': { label: 'Mạo từ a / an (Q6)', practiceType: 'Q6' },
  'vocab:odd_one_out': { label: 'Chọn từ khác loại (Q7)', practiceType: 'Q7' },
  'reading:matching': { label: 'Nối từ với tranh (Q8)', practiceType: 'Q8' },
  'reading:picture_cloze': { label: 'Nhìn tranh điền câu (Q9)', practiceType: 'Q9' },
  'reading:comprehension': { label: 'Đọc hiểu đoạn ngắn (Q10)', practiceType: 'Q10' },
  'grammar:sentence_check': { label: 'Chọn câu đúng ngữ pháp (Q11)', practiceType: 'Q11' },
};

export function getSkillDisplayVi(skill: string): { label: string; practiceType: IoeQuestionType } {
  if (skill in SKILL_LABELS_VI) {
    return SKILL_LABELS_VI[skill];
  }
  if (skill.startsWith('grammar:')) {
    return { label: `Ngữ pháp (${skill.replace('grammar:', '')})`, practiceType: 'Q6' };
  }
  if (skill.startsWith('listening:')) {
    return { label: `Kỹ năng nghe (${skill.replace('listening:', '')})`, practiceType: 'Q1' };
  }
  if (skill.startsWith('reading:')) {
    return { label: `Kỹ năng đọc (${skill.replace('reading:', '')})`, practiceType: 'Q10' };
  }
  return { label: `Từ vựng (${skill})`, practiceType: 'Q7' };
}

export function resolveStaticAssetPath(rawPath: string | null): string | null {
  if (!rawPath) return null;
  const trimmed = rawPath.trim();
  if (!trimmed) return null;
  return assetUrl(trimmed);
}

export function extractWordSlugFromAssetPath(rawPath: string | null): string | null {
  if (!rawPath) return null;
  const match = rawPath.trim().match(/\/?([^/]+)\.(?:webp|png|jpg|jpeg)$/i);
  return match ? match[1].toLowerCase() : null;
}

export function parseQ5Tokens(stem: string): string[] {
  return stem
    .split('/')
    .map((t) => t.trim())
    .filter(Boolean);
}

export function buildQ5OrderedAnswerTokens(stem: string, expectedSentence: string): string[] {
  const pool = parseQ5Tokens(stem);
  const sentenceTokens = expectedSentence
    .replace(/([?!.,])/g, ' $1 ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const used = new Set<number>();
  const ordered: string[] = [];

  for (const tok of sentenceTokens) {
    const cleanTok = tok.replace(/,/g, '').toLowerCase();
    const idx = pool.findIndex(
      (cand, i) => !used.has(i) && cand.replace(/,/g, '').toLowerCase() === cleanTok,
    );
    if (idx >= 0) {
      used.add(idx);
      ordered.push(pool[idx]);
    }
  }
  return ordered.length > 0 ? ordered : sentenceTokens;
}

export function formatCountdown(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getQuestionPromptVi(question: IoeExercise): string {
  if ('stemVi' in question && question.stemVi) {
    return question.stemVi;
  }
  return IOE_TYPE_MAP[question.type]?.descVi ?? 'Chọn đáp án đúng nhất nhé.';
}

export function isIoeAnswerComplete(
  question: IoeExercise,
  answer: IoeAnswerInput | undefined,
): boolean {
  if (answer === undefined) return false;
  switch (question.type) {
    case 'Q2':
    case 'Q3':
    case 'Q4': {
      if (!('expectedLetters' in question)) {
        return typeof answer === 'number' || (typeof answer === 'string' && answer.length > 0);
      }
      const len = Array.isArray(answer)
        ? answer.length
        : typeof answer === 'string'
          ? [...answer].length
          : 0;
      return len >= question.expectedLetters.length;
    }
    case 'Q5': {
      const expectedCount = parseQ5Tokens(question.stem).length;
      return Array.isArray(answer) && answer.length >= expectedCount;
    }
    case 'Q8': {
      if (!('leftItems' in question)) {
        return typeof answer === 'number' || (typeof answer === 'string' && answer.length > 0);
      }
      return (
        typeof answer === 'object' &&
        answer !== null &&
        !Array.isArray(answer) &&
        Object.keys(answer).length >= question.leftItems.length
      );
    }
    default:
      return typeof answer === 'number' || (typeof answer === 'string' && answer.length > 0);
  }
}

const LAST_EXAM_REPORT_KEY = 'kiddo_last_ioe_report';

export function saveLastExamReport(report: IoeExamScoreReport): void {
  try {
    sessionStorage.setItem(LAST_EXAM_REPORT_KEY, JSON.stringify(report));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function loadLastExamReport(examId?: string): IoeExamScoreReport | null {
  try {
    const raw = sessionStorage.getItem(LAST_EXAM_REPORT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as IoeExamScoreReport;
    if (examId && parsed.examId !== examId && examId !== 'latest') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
