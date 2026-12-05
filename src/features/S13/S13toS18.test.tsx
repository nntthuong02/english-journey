import 'fake-indexeddb/auto';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useProfileStore } from '../../app/profileStore';
import { routes } from '../../app/router';
import { clearAllDatabaseData, db, profilesRepo, recordingsRepo, rewardsRepo, sessionsRepo } from '../../db';
import { computeStoryWordTimings } from '../shared/storyHelpers';

const mockRecorderState = vi.hoisted(() => ({
  shouldSucceed: false,
}));

vi.mock('../../audio', async () => {
  const actual = await vi.importActual<typeof import('../../audio')>('../../audio');
  return {
    ...actual,
    player: {
      ...actual.player,
      play: vi.fn().mockResolvedValue({ ok: true, source: 'tts', rate: 0.85 }),
      stop: vi.fn(),
    },
    createAudioRecorder: vi.fn(() => ({
      getStatus: vi.fn().mockReturnValue('idle'),
      getLastError: vi.fn().mockReturnValue(null),
      getLastResult: vi.fn().mockReturnValue(null),
      start: vi.fn().mockImplementation(async () =>
        mockRecorderState.shouldSucceed
          ? { ok: true, mimeType: 'audio/webm', maxDurationMs: 30000 }
          : {
              ok: false,
              error: {
                code: 'permission_denied',
                message: 'denied',
                messageVi: 'Chưa bật được micro',
              },
            },
      ),
      stop: vi.fn().mockResolvedValue({
        blob: new Blob([new Uint8Array([1, 2, 3])], { type: 'audio/webm' }),
        mimeType: 'audio/webm',
        durationMs: 500,
        reachedLimit: false,
      }),
      cancel: vi.fn(),
      dispose: vi.fn(),
    })),
  };
});

describe('UI13 Screens S13–S18', () => {
  beforeEach(async () => {
    mockRecorderState.shouldSucceed = false;
    window.localStorage.clear();
    useProfileStore.setState({
      profiles: [],
      activeProfileId: null,
      activeProfile: null,
      loading: false,
      hydrated: false,
    });
    await clearAllDatabaseData(db);
  });

  afterEach(() => {
    cleanup();
  });

  it('S13 DialogScreen renders watch, roleplay (with mic fallback), choose reply, and playback', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/dialog/d_t05_borrow_eraser'],
    });
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'Borrowing an Eraser' })).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /Minh hoạ hội thoại Borrowing an Eraser/i }),
    ).toBeInTheDocument();

    // Switch to Role-play and verify mic denied fallback doesn't block
    fireEvent.click(screen.getByRole('tab', { name: /2\. Nhập vai/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ghi âm giọng nói/i }));
    await waitFor(() => {
      expect(screen.getByText(/Chưa bật được micro/i)).toBeInTheDocument();
    });

    // Switch to Choose reply and verify wrong + correct feedback
    fireEvent.click(screen.getByRole('tab', { name: /3\. Chọn câu đáp/i }));
    const optionButtons = screen
      .getByRole('group', { name: 'Chọn câu đáp' })
      .querySelectorAll('button');
    expect(optionButtons.length).toBeGreaterThanOrEqual(2);
    fireEvent.click(optionButtons[1]);
    expect(screen.getByText(/Chưa khớp câu hỏi rồi/i)).toBeInTheDocument();
    fireEvent.click(optionButtons[0]);
    expect(screen.getByText(/Tuyệt vời! Bé chọn đúng câu đáp rồi!/i)).toBeInTheDocument();

    // Switch to Playback
    fireEvent.click(screen.getByRole('tab', { name: /4\. Nghe cả đoạn/i }));
    expect(screen.getByRole('heading', { name: 'Great dialog!' })).toBeInTheDocument();
  });

  it('S14 StoryReaderScreen supports word tap popup and last page navigation to S15', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/story/st_t05_lost_pencil'],
    });
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'The Lost Pencil' })).toBeInTheDocument();
    // Tap word "pencil"
    fireEvent.click(screen.getByRole('button', { name: 'pencil' }));
    expect(screen.getByRole('dialog', { name: /Nghĩa của từ pencil/i })).toBeInTheDocument();
    expect(screen.getByText('bút chì')).toBeInTheDocument();

    // Jump to last page
    fireEvent.click(screen.getByRole('button', { name: 'Trang 4' }));
    expect(screen.getByText('The End!')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Làm câu hỏi sau truyện' })).toBeInTheDocument();
  });

  it('S15 StoryQuizScreen validates story quiz answers and navigates to S16', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/story/st_t05_lost_pencil/quiz'],
    });
    render(<RouterProvider router={router} />);

    // Question 1/3
    expect(
      await screen.findByRole('heading', { name: 'Where is the pencil?' }),
    ).toBeInTheDocument();
    const progress = screen.getByRole('progressbar', { name: 'Tiến độ câu hỏi' });
    expect(progress).toHaveAttribute('aria-valuenow', '1');
    expect(progress).toHaveAttribute('aria-valuemax', '3');

    fireEvent.click(screen.getByRole('button', { name: /under the book/i }));
    expect(screen.getByText(/Chưa đúng rồi!/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /in the bag/i }));
    expect(screen.getByText(/Chính xác!/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Câu tiếp theo' }));

    // Question 2/3
    expect(await screen.findByRole('heading', { name: 'What is missing?' })).toBeInTheDocument();
    expect(progress).toHaveAttribute('aria-valuenow', '2');
    expect(progress).toHaveAttribute('aria-valuemax', '3');
    fireEvent.click(screen.getByRole('button', { name: /a pencil/i }));
    expect(screen.getByText(/Chính xác!/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Câu tiếp theo' }));

    // Question 3/3
    expect(
      await screen.findByRole('heading', { name: 'Where do they look before finding it?' }),
    ).toBeInTheDocument();
    expect(progress).toHaveAttribute('aria-valuenow', '3');
    expect(progress).toHaveAttribute('aria-valuemax', '3');
    fireEvent.click(screen.getByRole('button', { name: /behind the bag/i }));
    expect(screen.getByText(/Chính xác!/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sang Picture Map' }));
    expect(await screen.findByLabelText('Bảng xếp thứ tự tranh truyện')).toBeInTheDocument();
  });

  it('S16 PictureMapScreen places cards into slots and checks order', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/story/st_t05_lost_pencil/picture-map'],
    });
    render(<RouterProvider router={router} />);

    expect(await screen.findByLabelText('Bảng xếp thứ tự tranh truyện')).toBeInTheDocument();
    // Place all 4 pages in correct order via tap-select -> tap-slot
    const texts = [
      'A pencil on the desk.',
      'Look under the book.',
      'No pencil! Look behind the bag.',
      'Here! The pencil in the bag!',
    ];
    for (let i = 0; i < 4; i += 1) {
      fireEvent.click(
        screen.getByRole('button', {
          name: new RegExp(texts[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
        }),
      );
      const slot = screen.getByRole('button', { name: new RegExp(`^Ô ${i + 1}:`) });
      fireEvent.click(slot);
    }

    expect(screen.queryByRole('button', { name: 'Kiểm tra thứ tự' })).not.toBeInTheDocument();
    expect(screen.getByText(/Đúng thứ tự Đầu – Giữa – Cuối rồi/i)).toBeInTheDocument();
  });

  it('S17 MindMapScreen supports full and filling states', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/story/st_t05_lost_pencil/mind-map?state=filling'],
    });
    render(<RouterProvider router={router} />);

    expect(await screen.findByLabelText('Sơ đồ tư duy truyện')).toBeInTheDocument();
    const chip = screen.getByRole('button', { name: 'look and find' });
    fireEvent.click(chip);
    expect(screen.getByText(/Bé đã điền đúng nhánh sơ đồ/i)).toBeInTheDocument();
  });

  it('S18 RetellScreen supports 3 retell levels and parent star praise', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/story/st_t05_lost_pencil/retell'],
    });
    render(<RouterProvider router={router} />);

    expect(await screen.findByLabelText('Kể lại câu chuyện')).toBeInTheDocument();
    expect(screen.getByText(/Điền từ gợi ý vào câu để kể/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Cấp 2/i }));
    expect(screen.getByText(/dùng các từ khoá sau để kể/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Cấp 3/i }));
    expect(
      screen.getByRole('heading', { name: /Tell the story in your own words!/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Phụ huynh khen' }));
    expect(screen.getByRole('region', { name: 'Phụ huynh khen ngợi' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '2 sao' }));
    expect(screen.getByText(/Bố mẹ tặng bé 2\/3 sao/i)).toBeInTheDocument();
  });

  it('computes story karaoke word timings from explicit timestamps or syllable weight', () => {
    const fallback = computeStoryWordTimings('A pencil', [], 'normal');
    expect(fallback).toHaveLength(2);
    expect(fallback[0].endMs).toBeGreaterThan(fallback[0].startMs);
    expect(fallback[1].endMs - fallback[1].startMs).toBeGreaterThan(
      fallback[0].endMs - fallback[0].startMs,
    );

    const slow = computeStoryWordTimings('A pencil', [], 'slow');
    expect(slow[1].endMs).toBeGreaterThan(fallback[1].endMs);

    const explicit = computeStoryWordTimings(
      'Hi cat',
      [
        [0, 0.3],
        [0.4, 0.9],
      ],
      'normal',
    );
    expect(explicit).toEqual([
      { startMs: 0, endMs: 300 },
      { startMs: 400, endMs: 900 },
    ]);
  });

  it('persists S13 dialog and S18 retell recordings, parent stars, and story/dialog sessions in Dexie', async () => {
    mockRecorderState.shouldSucceed = true;
    const profile = await profilesRepo.create({
      id: 'p_wire2_story',
      name: 'Bông',
      avatar: '/img/ui/avatar_kid.png',
    });

    // S13: record dialog turn + complete dialog
    const dialogRouter = createMemoryRouter(routes, {
      initialEntries: ['/dialog/d_t05_borrow_eraser'],
    });
    const { unmount: unmountDialog } = render(<RouterProvider router={dialogRouter} />);
    expect(await screen.findByRole('heading', { name: 'Borrowing an Eraser' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /2\. Nhập vai/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ghi âm giọng nói/i }));
    await waitFor(() => {
      expect(screen.getByText(/Đang ghi âm/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Đang ghi âm, chạm để dừng/i }));

    await waitFor(async () => {
      const recs = await recordingsRepo.listByRef(profile.id, 'dialog', 'd_t05_borrow_eraser');
      expect(recs).toHaveLength(1);
    });

    fireEvent.click(screen.getByRole('tab', { name: /4\. Nghe cả đoạn/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Hoàn thành bài' }));
    await waitFor(async () => {
      const sessions = await sessionsRepo.listByProfile(profile.id);
      expect(sessions.some((s) => s.type === 'dialog' && s.topicId === 't05')).toBe(true);
    });
    unmountDialog();

    // S18: record retell + set parent stars + complete story
    const retellRouter = createMemoryRouter(routes, {
      initialEntries: ['/story/st_t05_lost_pencil/retell'],
    });
    render(<RouterProvider router={retellRouter} />);
    expect(await screen.findByLabelText('Kể lại câu chuyện')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Ghi âm giọng nói/i }));
    await waitFor(() => {
      expect(screen.getByText(/Đang ghi âm giọng kể/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Đang ghi âm, chạm để dừng/i }));

    await waitFor(async () => {
      const recs = await recordingsRepo.listByRef(profile.id, 'retell', 'st_t05_lost_pencil');
      expect(recs).toHaveLength(1);
    });

    fireEvent.click(screen.getByRole('button', { name: '2 sao' }));
    await waitFor(async () => {
      const recs = await recordingsRepo.listByRef(profile.id, 'retell', 'st_t05_lost_pencil');
      expect(recs[0]?.parentStars).toBe(2);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Hoàn thành truyện' }));
    await waitFor(async () => {
      const sessions = await sessionsRepo.listByProfile(profile.id);
      expect(sessions.some((s) => s.type === 'story' && s.topicId === 't05')).toBe(true);
      expect(await rewardsRepo.has(profile.id, 't05')).toBe(true);
    });
  });
});
