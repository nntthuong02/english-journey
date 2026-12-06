import { notifyLocalDataChanged } from '../../cloud/syncEvents';
import type { CloudVideoRecord } from '../../cloud/types';
import {
  getShowAndTellById,
  getShowAndTellByTopic,
  loadShowAndTellTopics,
  loadTopics,
  loadVideos,
} from '../../content';
import type { ShowAndTellTopic, Topic, VideoItem } from '../../content/types';
import type { RecordingKind } from '../../db/types';

export const CUSTOM_VIDEOS_STORAGE_KEY = 'kiddo_custom_videos_v1';
export const SAMPLE_VIDEO_STARS: Readonly<Record<string, number>> = {
  v_t01_hello_song: 3,
  v_t05_school_bag: 2,
  v_t08_family_time: 3,
  v_t10_pet_friends: 1,
  v_t12_broccoli_snack: 2,
  v_t14_sunny_clothes: 0,
};

export const SAMPLE_VIDEOS: readonly VideoItem[] = [
  {
    id: 'v_t01_hello_song',
    youtubeId: null,
    channel: 'Kiddo Island Studio',
    title: 'Hello! How Are You Today?',
    topic: 't01',
    level: 1,
    embeddable: false,
    checkedAt: null,
    dubRole: 'Lily',
    keywords: ['hello', 'name', 'fine', 'thank you'],
    segments: [
      { id: 's1', start: 0, end: 3.2, text: 'Hello! My name is Minh.', role: 'Minh' },
      { id: 's2', start: 3.2, end: 6.4, text: 'Hi Minh! How are you today?', role: 'Lily' },
      { id: 's3', start: 6.4, end: 9.8, text: 'I am fine, thank you!', role: 'Minh' },
      { id: 's4', start: 9.8, end: 13.0, text: 'Let us play and sing together!', role: 'Lily' },
    ],
  },
  {
    id: 'v_t05_school_bag',
    youtubeId: null,
    channel: 'Sunny Classroom',
    title: 'What Is in My School Bag?',
    topic: 't05',
    level: 1,
    embeddable: false,
    checkedAt: null,
    dubRole: 'Lily',
    keywords: ['bag', 'book', 'pencil', 'eraser'],
    segments: [
      { id: 's1', start: 0, end: 3.5, text: 'Look at my blue school bag!', role: 'Minh' },
      { id: 's2', start: 3.5, end: 7.0, text: 'What is in your bag today?', role: 'Lily' },
      { id: 's3', start: 7.0, end: 10.5, text: 'I have a book and a pencil.', role: 'Minh' },
      { id: 's4', start: 10.5, end: 14.0, text: 'And here is my yellow eraser!', role: 'Lily' },
    ],
  },
  {
    id: 'v_t08_family_time',
    youtubeId: null,
    channel: 'Happy Home Kids',
    title: 'This Is My Happy Family',
    topic: 't08',
    level: 1,
    embeddable: false,
    checkedAt: null,
    dubRole: 'Bin',
    keywords: ['mom', 'dad', 'family', 'love'],
    segments: [
      { id: 's1', start: 0, end: 3.2, text: 'This is my mom and my dad.', role: 'Bin' },
      { id: 's2', start: 3.2, end: 6.5, text: 'My sister likes to draw pictures.', role: 'Mom' },
      { id: 's3', start: 6.5, end: 10.0, text: 'We read a story every night.', role: 'Bin' },
      { id: 's4', start: 10.0, end: 13.5, text: 'I love my happy family!', role: 'Bin' },
    ],
  },
  {
    id: 'v_t10_pet_friends',
    youtubeId: null,
    channel: 'Island Pets',
    title: 'My Little Cat and Puppy',
    topic: 't10',
    level: 2,
    embeddable: false,
    checkedAt: null,
    dubRole: 'Lily',
    keywords: ['cat', 'dog', 'jump', 'play'],
    segments: [
      { id: 's1', start: 0, end: 3.4, text: 'I have a little orange cat.', role: 'Lily' },
      { id: 's2', start: 3.4, end: 6.8, text: 'Look! The puppy can jump high.', role: 'Minh' },
      { id: 's3', start: 6.8, end: 10.4, text: 'They like to play in the yard.', role: 'Lily' },
    ],
  },
  {
    id: 'v_t12_broccoli_snack',
    youtubeId: null,
    channel: 'Yummy English',
    title: 'Do You Like Apples and Milk?',
    topic: 't12',
    level: 2,
    embeddable: false,
    checkedAt: null,
    dubRole: 'Minh',
    keywords: ['like', 'apple', 'milk', 'yummy'],
    segments: [
      { id: 's1', start: 0, end: 3.2, text: 'Do you like red apples?', role: 'Mom' },
      { id: 's2', start: 3.2, end: 6.4, text: 'Yes, I do! Apples are yummy.', role: 'Minh' },
      { id: 's3', start: 6.4, end: 9.8, text: 'I drink warm milk every morning.', role: 'Minh' },
    ],
  },
  {
    id: 'v_t14_sunny_clothes',
    youtubeId: null,
    channel: 'Weather & Wear',
    title: 'Put On Your Hat and Shoes',
    topic: 't14',
    level: 3,
    embeddable: false,
    checkedAt: null,
    dubRole: 'Lily',
    keywords: ['hat', 'shoes', 'sunny', 'park'],
    segments: [
      { id: 's1', start: 0, end: 3.4, text: 'It is sunny outside today!', role: 'Mom' },
      { id: 's2', start: 3.4, end: 6.8, text: 'Put on your yellow hat, Lily.', role: 'Mom' },
      { id: 's3', start: 6.8, end: 10.2, text: 'Now my shoes are ready for the park!', role: 'Lily' },
    ],
  },
];

export function loadCustomVideosRaw(): CloudVideoRecord[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(CUSTOM_VIDEOS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as CloudVideoRecord[]) : [];
  } catch {
    return [];
  }
}

export function loadCustomVideos(): VideoItem[] {
  return loadCustomVideosRaw().filter((item) => !item.deletedAt);
}

export function replaceCustomVideos(videos: readonly CloudVideoRecord[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(CUSTOM_VIDEOS_STORAGE_KEY, JSON.stringify(videos));
  } catch {
    // ignore storage quota errors
  }
}

export function clearCustomVideos(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(CUSTOM_VIDEOS_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function saveCustomVideo(video: VideoItem): VideoItem[] {
  const stamped: CloudVideoRecord = {
    ...video,
    updatedAt: new Date().toISOString(),
  };
  const existing = loadCustomVideosRaw().filter((item) => item.id !== video.id);
  const next = [stamped, ...existing];
  replaceCustomVideos(next);
  notifyLocalDataChanged();
  return next.filter((item) => !item.deletedAt);
}

export function resolveVideos(options?: { includeSamples?: boolean }): VideoItem[] {
  const fromData = loadVideos();
  const custom = loadCustomVideos();
  const base =
    fromData.length > 0
      ? fromData
      : options?.includeSamples === false
        ? []
        : [...SAMPLE_VIDEOS];
  const merged = new Map<string, VideoItem>();
  for (const item of custom) {
    merged.set(item.id, item);
  }
  for (const item of base) {
    if (!merged.has(item.id)) {
      merged.set(item.id, item);
    }
  }
  return Array.from(merged.values());
}

export function resolveVideoById(id?: string): VideoItem | null {
  const videos = resolveVideos();
  if (videos.length === 0) return null;
  if (id) {
    const exact = videos.find((item) => item.id === id);
    if (exact) return exact;
    const byTopic = videos.find((item) => item.topic === id);
    if (byTopic) return byTopic;
  }
  return videos[0] ?? null;
}

export function getTopicAccentColor(topics: Topic[], topicId: string): string {
  return topics.find((t) => t.id === topicId)?.color ?? '#77C7F2';
}

export function getTopicViLabel(topics: Topic[], topicId: string): string {
  const found = topics.find((t) => t.id === topicId);
  return found ? found.titleVi : 'Chủ đề chung';
}

export function resolveShowAndTell(topicOrId?: string): ShowAndTellTopic | null {
  const all = loadShowAndTellTopics();
  if (all.length === 0) return null;
  if (topicOrId) {
    const byId = getShowAndTellById(topicOrId);
    if (byId) return byId;
    const byTopic = getShowAndTellByTopic(topicOrId);
    if (byTopic.length > 0) return byTopic[0];
  }
  return getShowAndTellById('sat_my_pet') ?? all[0] ?? null;
}

export function formatTimeSec(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export interface StagePerformanceItem {
  id: string;
  title: string;
  topicId: string;
  topicTitleVi: string;
  kind: RecordingKind;
  createdAt: string;
  durationSec: number;
  stars: number;
  scriptText: string;
  blob: Blob | null;
  isSample: boolean;
}

export const SAMPLE_STAGE_PERFORMANCES: readonly StagePerformanceItem[] = [
  {
    id: 'stage_sample_pet',
    title: 'Show & Tell: My pet',
    topicId: 't10',
    topicTitleVi: 'Thú cưng & nông trại',
    kind: 'showtell',
    createdAt: '2026-12-05T09:30:00Z',
    durationSec: 38,
    stars: 3,
    scriptText:
      "Hello everyone! My name is Bin. Today I'll show you my pet. My pet is a cat. It is orange. It likes to jump. Thank you for listening! Bye-bye!",
    blob: null,
    isSample: true,
  },
  {
    id: 'stage_sample_bag',
    title: 'Show & Tell: My school bag',
    topicId: 't05',
    topicTitleVi: 'Đồ dùng học tập',
    kind: 'showtell',
    createdAt: '2026-12-04T19:15:00Z',
    durationSec: 32,
    stars: 3,
    scriptText:
      "Hello everyone! My name is Bin. Today I'll show you my school bag. My bag is blue. I have a pencil in my bag. I take my bag to school. Thank you for listening! Bye-bye!",
    blob: null,
    isSample: true,
  },
  {
    id: 'stage_sample_shadow',
    title: 'Lồng tiếng: Hello! How Are You Today?',
    topicId: 't01',
    topicTitleVi: 'Chào hỏi và bản thân',
    kind: 'shadow',
    createdAt: '2026-12-03T16:45:00Z',
    durationSec: 18,
    stars: 2,
    scriptText: 'Hi Minh! How are you today? Let us play and sing together!',
    blob: null,
    isSample: true,
  },
  {
    id: 'stage_sample_retell',
    title: 'Kể chuyện: The Small Puppy',
    topicId: 't10',
    topicTitleVi: 'Thú cưng & nông trại',
    kind: 'retell',
    createdAt: '2026-12-02T17:20:00Z',
    durationSec: 44,
    stars: 3,
    scriptText: 'Tom has a small puppy. The puppy runs in the garden and plays with a red ball.',
    blob: null,
    isSample: true,
  },
];

export function getStageKindLabel(kind: RecordingKind): string {
  switch (kind) {
    case 'showtell':
      return 'Show & Tell';
    case 'shadow':
      return 'Lồng tiếng';
    case 'retell':
      return 'Kể lại truyện';
    case 'dialog':
      return 'Hội thoại';
    case 'card':
    default:
      return 'Đọc từ vựng';
  }
}

export function buildAllAppMenuTopics(): Topic[] {
  return loadTopics();
}
