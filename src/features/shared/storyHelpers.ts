import { player } from '../../audio';
import type { AudioButtonState } from '../../components';
import { getStoryById, getDialogById, loadDialogs, loadStories, loadWords } from '../../content';
import type { Dialog, Story, Word, WordTimestamp } from '../../content/types';

export function resolveDialog(dialogIdParam?: string, topicIdParam?: string): Dialog {
  const dialogs = loadDialogs();
  if (dialogIdParam) {
    const exact = getDialogById(dialogIdParam);
    if (exact) return exact;
    const byTopic = dialogs.find((d) => d.topic === dialogIdParam);
    if (byTopic) return byTopic;
  }
  if (topicIdParam) {
    const byTopic = dialogs.find((d) => d.topic === topicIdParam);
    if (byTopic) return byTopic;
  }
  return getDialogById('d_t05_borrow_eraser') ?? getDialogById('d_t01_hello') ?? dialogs[0];
}

export function resolveStory(storyIdParam?: string, topicIdParam?: string): Story {
  const stories = loadStories();
  if (storyIdParam) {
    const exact = getStoryById(storyIdParam);
    if (exact) return exact;
    const byTopic = stories.find((s) => s.topic === storyIdParam);
    if (byTopic) return byTopic;
  }
  if (topicIdParam) {
    const byTopic = stories.find((s) => s.topic === topicIdParam);
    if (byTopic) return byTopic;
  }
  return getStoryById('st_t05_lost_pencil') ?? getStoryById('st_t10_small_puppy') ?? stories[0];
}

export interface StoryWordWindow {
  startMs: number;
  endMs: number;
}

function estimateSyllableWeight(token: string): number {
  const clean = token.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 1;
  const groups = clean.match(/[aeiouy]+/g);
  const base = groups ? groups.length : 1;
  return clean.length >= 7 ? base + 1 : Math.max(1, base);
}

/**
 * Resolves per-word karaoke highlight windows (in ms) from explicit TTS timestamps
 * or evenly proportional to syllable count when timings are absent/empty (docs/06 §5).
 */
export function computeStoryWordTimings(
  text: string,
  explicitTimings?: readonly WordTimestamp[],
  rate: 'normal' | 'slow' | number = 'normal',
): StoryWordWindow[] {
  const tokens = text.trim() ? text.trim().split(/\s+/) : [];
  if (tokens.length === 0) return [];

  const speedScale =
    rate === 'slow' ? 1.4 : typeof rate === 'number' && Number.isFinite(rate) && rate > 0 ? 0.85 / rate : 1;

  if (
    explicitTimings &&
    explicitTimings.length === tokens.length &&
    explicitTimings.every(([start, end]) => Number.isFinite(start) && Number.isFinite(end) && end > start)
  ) {
    return explicitTimings.map(([start, end]) => ({
      startMs: Math.round(start * 1000 * speedScale),
      endMs: Math.round(end * 1000 * speedScale),
    }));
  }

  let cursorMs = 0;
  return tokens.map((token) => {
    const weight = estimateSyllableWeight(token);
    const durationMs = Math.round(Math.max(240, weight * 260) * speedScale);
    const windowItem: StoryWordWindow = {
      startMs: cursorMs,
      endMs: cursorMs + durationMs,
    };
    cursorMs += durationMs + Math.round(60 * speedScale);
    return windowItem;
  });
}

export function buildWordLookup(): Map<string, Word> {
  const words = loadWords();
  const map = new Map<string, Word>();
  for (const w of words) {
    map.set(w.id.toLowerCase(), w);
    map.set(w.word.toLowerCase(), w);
  }
  return map;
}

export function normalizeWordToken(token: string): string {
  return token
    .toLowerCase()
    .replace(/[^a-z0-9']/g, '')
    .replace(/^'+|'+$/g, '');
}

export function playGuideVi(
  id: string,
  text: string,
  currentState: AudioButtonState,
  setState: (state: AudioButtonState) => void,
): void {
  if (currentState === 'playing') {
    player.stop();
    setState('idle');
    return;
  }
  setState('playing');
  void player
    .play(id, {
      kind: 'vi',
      lang: 'vi-VN',
      text,
      onEnd: () => setState('idle'),
      onError: () => setState('idle'),
    })
    .then((res) => {
      if (!res.ok) {
        setState('idle');
      }
    });
}
