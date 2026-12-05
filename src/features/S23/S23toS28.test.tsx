import 'fake-indexeddb/auto';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearIoeAttempts } from '../../app/ioeState';
import { useProfileStore } from '../../app/profileStore';
import { routes } from '../../app/router';
import { clearAllDatabaseData, db, mistakesRepo, profilesRepo, sessionsRepo } from '../../db';
import { loadStaticIoeQuestions, toStaticIoeWrapper } from '../../ioe';
import { decodeVietnameseText } from '../shared/ioeHelpers';

vi.mock('../../audio', async () => {
  const actual = await vi.importActual<typeof import('../../audio')>('../../audio');
  return {
    ...actual,
    player: {
      ...actual.player,
      play: vi.fn().mockResolvedValue({ ok: true, source: 'tts', rate: 0.85 }),
      stop: vi.fn(),
    },
  };
});

describe('UI23 & WIRE3 Screens S23–S28', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    clearIoeAttempts();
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

  it('decodes double-encoded Vietnamese explanation strings cleanly and shuffles static IOE options', () => {
    expect(decodeVietnameseText('CÃ¢u há»\x8fi tÃªn cÃ³ tráº\xadt tá»± What is your name?')).toBe(
      'Câu hỏi tên có trật tự What is your name?',
    );
    expect(decodeVietnameseText('hai mÆ°Æ¡i má»‘t')).toBe('hai mươi mốt');
    expect(decodeVietnameseText('Chủ ngữ My name là số ít nên dùng is.')).toBe(
      'Chủ ngữ My name là số ít nên dùng is.',
    );

    const q9List = loadStaticIoeQuestions().filter((q) => q.type === 'Q9');
    const answerIndices = new Set(
      q9List.map((q, idx) => toStaticIoeWrapper(q, `shuffle_${idx}`).answer),
    );
    expect(answerIndices.size).toBeGreaterThan(1);
  });

  it('S23 IoeHubScreen opens directly without 70% lock and displays progress suggestion', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/ioe'],
    });
    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', { name: /Sẵn sàng chinh phục IOE Lớp 1!/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/gợi ý ≥ 70%/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Luyện ngay' })).toBeInTheDocument();
  });

  it('S24 IoePracticeScreen switches across Q1-Q11 and displays Vietnamese explanation', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/ioe/practice?type=Q6&state=wrong'],
    });
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'IOE · Q6' })).toBeInTheDocument();
    expect(screen.getByText(/Giải thích:/i)).toBeInTheDocument();
    expect(screen.getByText(/Chủ ngữ My name là số ít nên dùng is/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Q10' }));
    expect(await screen.findByRole('heading', { name: 'IOE · Q10' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Kiểm tra' })).not.toBeInTheDocument();
  });

  it('S24 Q5 supports tap word ordering (not A-D MCQ) and Q9 renders word picture hint without topic code', async () => {
    const q5Router = createMemoryRouter(routes, {
      initialEntries: ['/ioe/practice?type=Q5'],
    });
    const { unmount } = render(<RouterProvider router={q5Router} />);

    expect(await screen.findByRole('heading', { name: 'IOE · Q5' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Chạm từng từ để xếp câu' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Các phương án trả lời' })).not.toBeInTheDocument();

    for (const token of ['What', 'is', 'your', 'name', '?']) {
      const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${escaped}$`) }));
    }
    expect(await screen.findByText('Chính xác!')).toBeInTheDocument();
    unmount();

    const q9Router = createMemoryRouter(routes, {
      initialEntries: ['/ioe/practice?type=Q9'],
    });
    render(<RouterProvider router={q9Router} />);
    expect(await screen.findByRole('heading', { name: 'IOE · Q9' })).toBeInTheDocument();
    expect(screen.queryByText(/^t10$/i)).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: /con bò/i })).toBeInTheDocument();
  });

  it('S24 adaptive mode saves wrong answers into Dexie mistakesRepo', async () => {
    const profile = await profilesRepo.create({
      id: 'p_ioe_test',
      name: 'Bin',
      avatar: '/img/ui/avatar_kid.png',
    });

    const router = createMemoryRouter(routes, {
      initialEntries: ['/ioe/practice?type=Q6'],
    });
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'IOE · Q6' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /be$/i }));
    expect(await screen.findByText(/Thử lại nhé!/i)).toBeInTheDocument();

    await waitFor(async () => {
      const saved = await mistakesRepo.listByProfile(profile.id);
      expect(saved).toHaveLength(1);
      expect(saved[0].questionKey).toBe('ioe:static:q6_0001');
    });

    // Retrying with the correct option grades immediately without awarding a duplicate star
    const correctBtn = screen.getByRole('button', { name: /is$/i });
    fireEvent.click(correctBtn);
    expect(await screen.findByText('Chính xác!')).toBeInTheDocument();
    fireEvent.click(correctBtn);
    const sessions = await sessionsRepo.listByProfile(profile.id);
    expect(sessions).toHaveLength(0);
  });

  it('S24 prevents double-scoring when clicking the correct answer repeatedly', async () => {
    const profile = await profilesRepo.create({
      id: 'p_ioe_nodup',
      name: 'Na',
      avatar: '/img/ui/avatar_kid.png',
    });

    const router = createMemoryRouter(routes, {
      initialEntries: ['/ioe/practice?type=Q6'],
    });
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'IOE · Q6' })).toBeInTheDocument();
    const correctBtn = screen.getByRole('button', { name: /is$/i });
    fireEvent.click(correctBtn);
    expect(await screen.findByText('Chính xác!')).toBeInTheDocument();

    // Repeated clicks on the same or another option must not award a second star
    fireEvent.click(correctBtn);
    fireEvent.click(screen.getByRole('button', { name: /are$/i }));

    await waitFor(async () => {
      const sessions = await sessionsRepo.listByProfile(profile.id);
      expect(sessions).toHaveLength(1);
      expect(sessions[0].stars).toBe(1);
    });
  });

  it('S25 IoeExamScreen and S26 IoeResultScreen run timed exam and show 5 skills report', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/ioe/exam/level-1'],
    });
    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', { name: /Thi thử IOE · Cấp 1/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Thời gian còn lại/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Nộp bài' }));
    expect(await screen.findByText(/Bé muốn nộp bài chứ?/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Chấm điểm ngay' }));

    expect(
      await screen.findByRole('heading', { name: 'Báo cáo thi thử IOE' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '5 kỹ năng cần luyện thêm' })).toBeInTheDocument();
  });

  it('S27 IoeMistakesScreen renders due mistakes and empty states', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/ioe/mistakes?state=has-mistakes'],
    });
    const { unmount } = render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'Sổ lỗi sai IOE' })).toBeInTheDocument();
    expect(screen.getByText(/Câu cần ôn \(3\)/i)).toBeInTheDocument();
    unmount();

    const emptyRouter = createMemoryRouter(routes, {
      initialEntries: ['/ioe/mistakes?state=empty'],
    });
    render(<RouterProvider router={emptyRouter} />);
    expect(
      await screen.findByRole('heading', { name: /Tuyệt vời! Hôm nay không có lỗi cần ôn/i }),
    ).toBeInTheDocument();
  });

  it('S28 IoeKeyboardScreen supports drag, QWERTY typing, and speaker drill', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/ioe/keyboard?state=drag'],
    });
    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', { name: 'Luyện chuột & bàn phím' }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đồ vật apple/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Giỏ apple' }));
    expect(screen.getByText(/Đúng rồi! "apple" đã vào đúng giỏ/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /2\. Gõ phím QWERTY/i }));
    expect(screen.getByRole('group', { name: 'Bàn phím QWERTY' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'p' });
    expect(screen.getByRole('button', { name: 'Chữ đã gõ P' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /3\. Bấm nút loa/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Bấm loa nghe bình thường' }));
    expect(screen.getByText(/Đã bấm nghe/i)).toBeInTheDocument();
  });
});
