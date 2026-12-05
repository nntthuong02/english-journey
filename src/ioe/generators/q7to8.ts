import type { Word } from '../../content/types';
import { createRng, deriveSeed, type SeedInput } from '../../practice/random';
import type { MatchPairItem } from '../../practice/types';
import type { IoeQ7Question, IoeQ8Question, IoeWordOption } from '../types';
import {
  buildDerangedRightItems,
  buildIoeQuestionKey,
  hashSuffix,
  hasUsableImage,
  SEMANTIC_TOPIC_FAMILY,
} from './helpers';

export interface GenerateQ7Options {
  topicTitlesVi?: Readonly<Record<string, string>>;
}

function isAmbiguousTopicPair(topicA: string, wordAId: string, topicB: string): boolean {
  if (topicA === topicB) {
    return true;
  }
  const famA = SEMANTIC_TOPIC_FAMILY[topicA];
  const famB = SEMANTIC_TOPIC_FAMILY[topicB];
  if (famA && famB && famA === famB) {
    return true;
  }
  // "orange" in Colors (t03) overlaps semantically with Fruits (t13).
  if (wordAId === 'orange' && topicB === 't13') {
    return true;
  }
  return false;
}

function selectMajorityGroupForOddWord(
  oddWord: Word,
  pool: readonly Word[],
  seed: SeedInput,
): { members: Word[]; criterion: 'topic' | 'pos'; majorityTopic: string } {
  const rng = createRng(seed);
  const byTopic = new Map<string, Word[]>();
  for (const w of pool) {
    if (w.id === oddWord.id) {
      continue;
    }
    const list = byTopic.get(w.topic) ?? [];
    list.push(w);
    byTopic.set(w.topic, list);
  }

  const cleanTopics: Array<[string, Word[]]> = [];
  const otherTopics: Array<[string, Word[]]> = [];
  for (const [topic, words] of byTopic.entries()) {
    if (words.length < 3 || topic === oddWord.topic) {
      continue;
    }
    if (isAmbiguousTopicPair(oddWord.topic, oddWord.id, topic)) {
      otherTopics.push([topic, words]);
    } else {
      cleanTopics.push([topic, words]);
    }
  }

  const pickThreeFromTopic = (words: readonly Word[]): Word[] => {
    const byPos = new Map<string, Word[]>();
    for (const w of words) {
      const list = byPos.get(w.pos) ?? [];
      list.push(w);
      byPos.set(w.pos, list);
    }
    const posGroups = Array.from(byPos.values()).filter((group) => group.length >= 3);
    if (posGroups.length > 0) {
      const chosenPosGroup = rng.pickOne(posGroups) ?? posGroups[0];
      const sameOrLowerLevel = chosenPosGroup.filter((w) => w.level <= oddWord.level);
      const preferred = sameOrLowerLevel.length >= 3 ? sameOrLowerLevel : chosenPosGroup;
      return rng.pickMany(preferred, 3);
    }
    return rng.pickMany(words, 3);
  };

  if (cleanTopics.length > 0) {
    const [majorityTopic, candidates] = rng.pickOne(cleanTopics) ?? cleanTopics[0];
    return {
      members: pickThreeFromTopic(candidates),
      criterion: 'topic',
      majorityTopic,
    };
  }

  if (otherTopics.length > 0) {
    const [majorityTopic, candidates] = rng.pickOne(otherTopics) ?? otherTopics[0];
    return {
      members: pickThreeFromTopic(candidates),
      criterion: 'topic',
      majorityTopic,
    };
  }

  // Fallback for synthetic single-topic pools: group 3 words sharing a different POS.
  const byPos = new Map<string, Word[]>();
  for (const w of pool) {
    if (w.id !== oddWord.id && w.pos !== oddWord.pos) {
      const list = byPos.get(w.pos) ?? [];
      list.push(w);
      byPos.set(w.pos, list);
    }
  }
  const posBuckets = Array.from(byPos.values()).filter((g) => g.length >= 3);
  if (posBuckets.length > 0) {
    const pickedGroup = rng.pickOne(posBuckets) ?? posBuckets[0];
    const members = rng.pickMany(pickedGroup, 3);
    return {
      members,
      criterion: 'pos',
      majorityTopic: members[0].topic,
    };
  }

  const fallbackMembers = rng.pickMany(
    pool.filter((w) => w.id !== oddWord.id),
    3,
  );
  return {
    members: fallbackMembers,
    criterion: 'topic',
    majorityTopic: fallbackMembers[0]?.topic ?? oddWord.topic,
  };
}

/**
 * Q7: Chọn từ khác loại (Odd one out: 3 words from a shared topic/POS + 1 odd word).
 */
export function generateQ7(
  oddWord: Word,
  pool: readonly Word[],
  seed: SeedInput,
  options: GenerateQ7Options = {},
): IoeQ7Question {
  const subSeed = deriveSeed(seed, 'Q7', oddWord.id);
  const { members, criterion, majorityTopic } = selectMajorityGroupForOddWord(
    oddWord,
    pool,
    deriveSeed(subSeed, 'group'),
  );

  const rawOptions = createRng(deriveSeed(subSeed, 'order')).shuffle([oddWord, ...members]);
  const wordOptions: IoeWordOption[] = rawOptions.map((w) => ({
    wordId: w.id,
    word: w.word,
    vi: w.vi,
    topic: w.topic,
    pos: w.pos,
    image: w.image,
  }));
  const answerIndex = rawOptions.findIndex((w) => w.id === oddWord.id);
  const groupLabel = options.topicTitlesVi?.[majorityTopic] ?? majorityTopic;

  const explainVi =
    criterion === 'pos'
      ? `"${oddWord.word}" (${oddWord.vi}) khác loại từ với 3 từ còn lại.`
      : `"${oddWord.word}" (${oddWord.vi}) khác nhóm chủ đề (${groupLabel}) với 3 từ còn lại.`;

  return {
    id: `Q7_${oddWord.id}_${hashSuffix(seed)}`,
    questionKey: buildIoeQuestionKey('Q7', [oddWord.id]),
    type: 'Q7',
    topic: oddWord.topic,
    level: oddWord.level,
    skill: 'vocab:odd_one_out',
    stem: 'Choose the odd one out.',
    stemVi: 'Chọn từ khác loại với các từ còn lại.',
    explainVi,
    wordId: oddWord.id,
    wordIds: rawOptions.map((w) => w.id),
    criterion,
    majorityTopic,
    options: wordOptions,
    answerIndex,
  };
}

/**
 * Q8: Nối từ–tranh (Match words with pictures).
 * Guarantees right column order differs from left column when >= 2 pairs exist.
 */
export function generateQ8(
  targets: readonly Word[],
  seed: SeedInput,
  pairCount = 4,
): IoeQ8Question {
  const uniqueTargets: Word[] = [];
  const seen = new Set<string>();
  for (const w of targets) {
    if (!seen.has(w.id)) {
      seen.add(w.id);
      uniqueTargets.push(w);
    }
  }

  const imageTargets = uniqueTargets.filter(hasUsableImage);
  const chosenPool = imageTargets.length > 0 ? imageTargets : uniqueTargets;
  const maxPairs = Math.max(1, Math.trunc(pairCount));
  const selected = chosenPool.slice(0, maxPairs);

  const selectedIds = selected.map((w) => w.id);
  const subSeed = deriveSeed(seed, 'Q8', ...selectedIds);

  const pairs: MatchPairItem[] = selected.map((w, idx) => ({
    pairId: `pair_${idx}_${w.id}`,
    wordId: w.id,
    word: w.word,
    vi: w.vi,
    audio: w.audio,
    image: w.image,
  }));

  const leftShuffled = createRng(deriveSeed(subSeed, 'left')).shuffle(pairs);
  const rightShuffled = buildDerangedRightItems(leftShuffled, deriveSeed(subSeed, 'right'));

  const primaryWord = selected[0];
  const maxLevel = selected.reduce(
    (highest, w) => (w.level > highest ? w.level : highest),
    primaryWord?.level ?? 1,
  );

  return {
    id: `Q8_${selectedIds.join('_')}_${hashSuffix(seed)}`,
    questionKey: buildIoeQuestionKey('Q8', selectedIds),
    type: 'Q8',
    topic: primaryWord?.topic ?? 'mixed',
    level: maxLevel,
    skill: 'reading:matching',
    stem: 'Match each word with the correct picture.',
    stemVi: 'Nối mỗi từ với bức tranh đúng.',
    explainVi: selected.map((w) => `${w.word} = ${w.vi}`).join('; '),
    wordId: primaryWord?.id ?? '',
    wordIds: selectedIds,
    pairs,
    leftItems: leftShuffled.map((p) => ({
      pairId: p.pairId,
      wordId: p.wordId,
      label: p.word,
      audio: p.audio,
    })),
    rightItems: rightShuffled.map((p) => ({
      pairId: p.pairId,
      wordId: p.wordId,
      image: p.image,
      alt: p.word,
    })),
  };
}
