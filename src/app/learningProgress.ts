import type { IslandNodeState, StationNodeState } from '../components';
import { assetUrl } from './assets';
import type { Topic, Word } from '../content/types';
import type { SessionRecord, WordProgressRecord } from '../db/types';
import { toIsoDate } from '../srs/leitner';

const AVAILABLE_ISLAND_ART = new Set(['t01', 't02', 't03', 't04', 't05', 't06', 't07', 't08']);

export function getAvailableIslandArtSrc(topicId: string): string | null {
  const normalized = topicId.toLowerCase();
  return AVAILABLE_ISLAND_ART.has(normalized) ? assetUrl(`/img/islands/${normalized}.png`) : null;
}

/**
 * Resolves a word's image path under `/img/words/<file>.webp` so newly added
 * assets are picked up automatically while `WordImage` shows a neat placeholder if missing.
 */
export function getWordImageSrc(word: Pick<Word, 'id' | 'image'>): string | null {
  if (word.image.kind === 'none') {
    return null;
  }
  const fileName = (word.image.file ?? word.id).trim();
  return fileName ? assetUrl(`/img/words/${fileName}.webp`) : null;
}

export interface IslandProgressSummary {
  topic: Topic;
  state: IslandNodeState;
  reviewCount: number;
  wordCount: number;
  learnedCount: number;
  starsEarned: number;
}

export interface MapProgressSummary {
  islands: IslandProgressSummary[];
  currentIsland: IslandProgressSummary | null;
  totalStars: number;
  totalDueReviews: number;
}

/**
 * Computes map state for all 24 islands from real content and Dexie progress/sessions.
 */
export function computeMapProgress(
  topics: readonly Topic[],
  words: readonly Word[],
  wordProgress: readonly WordProgressRecord[],
  sessions: readonly SessionRecord[],
  today: Date | string = new Date(),
): MapProgressSummary {
  const todayIso = toIsoDate(today);
  const sortedTopics = topics.slice().sort((a, b) => a.order - b.order);

  const wordsByTopic = new Map<string, Word[]>();
  for (const word of words) {
    const list = wordsByTopic.get(word.topic);
    if (list) {
      list.push(word);
    } else {
      wordsByTopic.set(word.topic, [word]);
    }
  }

  const progressByWordId = new Map<string, WordProgressRecord>();
  for (const record of wordProgress) {
    progressByWordId.set(record.wordId, record);
  }

  const completedTopics = new Set<string>();
  const starsByTopic = new Map<string, number>();
  let totalStars = 0;

  for (const session of sessions) {
    totalStars += session.stars;
    starsByTopic.set(session.topicId, (starsByTopic.get(session.topicId) ?? 0) + session.stars);
    if (session.endedAt !== null) {
      completedTopics.add(session.topicId);
    }
  }

  let totalDueReviews = 0;
  for (const record of wordProgress) {
    if (record.due <= todayIso) {
      totalDueReviews += 1;
    }
  }

  let foundCurrent = false;
  let currentIsland: IslandProgressSummary | null = null;

  const islands: IslandProgressSummary[] = sortedTopics.map((topic) => {
    const topicWords = wordsByTopic.get(topic.id) ?? [];
    let reviewCount = 0;
    let learnedCount = 0;

    for (const word of topicWords) {
      const progress = progressByWordId.get(word.id);
      if (!progress) continue;
      if (progress.seen > 0) {
        learnedCount += 1;
      }
      if (progress.due <= todayIso) {
        reviewCount += 1;
      }
    }

    const isDone =
      completedTopics.has(topic.id) || (topicWords.length > 0 && learnedCount >= topicWords.length);

    let state: IslandNodeState;
    if (isDone) {
      state = reviewCount > 0 ? 'review-badge' : 'done';
    } else if (!foundCurrent) {
      foundCurrent = true;
      state = 'current';
    } else {
      state = 'open';
    }

    const item: IslandProgressSummary = {
      topic,
      state,
      reviewCount,
      wordCount: topicWords.length,
      learnedCount,
      starsEarned: starsByTopic.get(topic.id) ?? 0,
    };

    if (state === 'current') {
      currentIsland = item;
    }

    return item;
  });

  if (!currentIsland && islands.length > 0) {
    currentIsland = islands.find((item) => item.reviewCount > 0) ?? islands[0];
  }

  return {
    islands,
    currentIsland,
    totalStars,
    totalDueReviews,
  };
}

export type TopicStationId = 'flashcards' | 'listen' | 'fill' | 'match' | 'story' | 'review';

export interface TopicStationItem {
  id: TopicStationId;
  label: string;
  state: StationNodeState;
  to: string | null;
  iconSrc?: string;
}

export interface TopicStationsSummary {
  stations: TopicStationItem[];
  completedCount: number;
  todayStation: TopicStationItem;
}

const FILL_LEVELS = new Set(['L2', 'L3', 'L4', 'L7']);

/**
 * Computes the 6-station learning path for an island topic from Dexie sessions & wordProgress.
 */
export function computeTopicStations(
  topicId: string,
  sessions: readonly SessionRecord[],
  wordProgress: readonly WordProgressRecord[],
  topicWords: readonly Word[],
  options?: { storyId?: string | null },
): TopicStationsSummary {
  const completedSessions = sessions.filter(
    (session) => session.topicId === topicId && session.endedAt !== null,
  );
  const topicWordIds = new Set(topicWords.map((w) => w.id));
  const hasSeenAnyWord = wordProgress.some(
    (record) => topicWordIds.has(record.wordId) && record.seen > 0,
  );

  const flashcardsDone = completedSessions.some((s) => s.type === 'flashcard') || hasSeenAnyWord;

  const listenDone = completedSessions.some(
    (s) =>
      s.type === 'practice' &&
      (s.id.endsWith('-listen') || s.items.some((item) => item.level === 'L1')),
  );

  const fillDone = completedSessions.some(
    (s) =>
      s.type === 'practice' &&
      (s.id.endsWith('-fill') ||
        s.items.some((item) => item.level !== undefined && FILL_LEVELS.has(item.level))),
  );

  const matchDone = completedSessions.some((s) => s.type === 'match');
  const storyDone = completedSessions.some((s) => s.type === 'story');
  const reviewDone = completedSessions.some((s) => s.type === 'review');

  const definitions: Array<{
    id: TopicStationId;
    label: string;
    done: boolean;
    to: string | null;
  }> = [
    {
      id: 'flashcards',
      label: 'Flashcards',
      done: flashcardsDone,
      to: `/topic/${topicId}/cards`,
    },
    {
      id: 'listen',
      label: 'Listen & pick',
      done: listenDone,
      to: `/practice/${topicId}-listen?topic=${encodeURIComponent(topicId)}&level=L1`,
    },
    {
      id: 'fill',
      label: 'Fill letters',
      done: fillDone,
      to: `/practice/${topicId}-fill?topic=${encodeURIComponent(topicId)}&level=L2`,
    },
    {
      id: 'match',
      label: 'Match pairs',
      done: matchDone,
      to: `/practice/${topicId}-match?topic=${encodeURIComponent(topicId)}&type=match`,
    },
    {
      id: 'story',
      label: 'Story time',
      done: storyDone,
      to:
        options?.storyId === null
          ? null
          : `/story/${options?.storyId || topicId}`,
    },
    {
      id: 'review',
      label: 'Review',
      done: reviewDone,
      to: `/review?topic=${encodeURIComponent(topicId)}`,
    },
  ];

  const todayIcon = getAvailableIslandArtSrc(topicId) ?? assetUrl('/img/ui/play_today.png');
  let assignedToday = false;
  let completedCount = 0;

  const stations: TopicStationItem[] = definitions.map((def) => {
    if (def.done) {
      completedCount += 1;
      return {
        id: def.id,
        label: def.label,
        state: 'done',
        to: def.to,
      };
    }

    if (!assignedToday && def.to !== null) {
      assignedToday = true;
      return {
        id: def.id,
        label: def.label,
        state: 'today',
        to: def.to,
        iconSrc: todayIcon,
      };
    }

    return {
      id: def.id,
      label: def.label,
      state: 'open',
      to: def.to,
    };
  });

  const todayStation = stations.find((station) => station.state === 'today') ?? stations[0];

  return {
    stations,
    completedCount,
    todayStation,
  };
}
