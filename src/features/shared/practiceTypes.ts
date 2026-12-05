import type { PracticeLevel } from '../../db/types';

export interface PracticeTypeOption {
  level: PracticeLevel;
  labelVi: string;
  isMatch: boolean;
}

export const PRACTICE_TYPE_OPTIONS: readonly PracticeTypeOption[] = [
  { level: 'L1', labelVi: 'Nghe & chọn', isMatch: false },
  { level: 'L2', labelVi: 'Điền 1 chữ', isMatch: false },
  { level: 'L3', labelVi: 'Điền nguyên âm', isMatch: false },
  { level: 'L4', labelVi: 'Xếp chữ', isMatch: false },
  { level: 'L5', labelVi: 'Nối hình', isMatch: true },
  { level: 'L6', labelVi: 'Nối nghĩa', isMatch: true },
  { level: 'L7', labelVi: 'Nghe & viết', isMatch: false },
];

export function buildPracticeTypeUrl(
  sessionId: string,
  topicId: string,
  option: PracticeTypeOption,
): string {
  const base = `/practice/${encodeURIComponent(sessionId)}?topic=${encodeURIComponent(topicId)}`;
  return option.isMatch ? `${base}&type=match&level=${option.level}` : `${base}&level=${option.level}`;
}
