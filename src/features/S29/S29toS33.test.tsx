import 'fake-indexeddb/auto';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lockParentGate, unlockParentGate } from '../../app/parentGate';
import { routes } from '../../app/router';
import { saveCustomVideo } from '../shared/speakingHelpers';
import { SHADOWING_VI_SUBTITLE_STORAGE_KEY } from './ShadowingScreen';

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

describe('UI29 & WIRE3 S01 Menu, Parent Guard, and Screens S29–S33', () => {
  beforeEach(() => {
    lockParentGate();
  });

  afterEach(() => {
    cleanup();
    lockParentGate();
    window.localStorage.clear();
  });

  it('S01 displays labeled quick shortcuts and top bar icon labels, and opens app-wide menu', async () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/map'] });
    render(<RouterProvider router={router} />);

    const quickNav = await screen.findByRole('navigation', { name: 'Menu khu học tập' });
    for (const label of [
      'Hội thoại',
      'Đọc truyện',
      'Phonics',
      'Trò chơi',
      'Quanh em',
      'Thú cưng',
      'IOE',
      'Video',
      'Tập nói',
      'Sân khấu',
      'Tất cả',
    ]) {
      expect(within(quickNav).getByText(label)).toBeInTheDocument();
    }

    expect(screen.getByText('Hướng dẫn')).toBeInTheDocument();
    expect(screen.getByText('Sticker')).toBeInTheDocument();
    expect(screen.getByText('Cài đặt')).toBeInTheDocument();

    const openMenuBtn = screen.getByRole('button', {
      name: 'Mở menu tất cả khu học tập',
      hidden: false,
    });
    fireEvent.click(openMenuBtn);

    const dialog = await screen.findByRole('dialog', { name: 'Khám phá mọi khu học tập' });
    expect(dialog).toBeInTheDocument();
    const modalQueries = within(dialog);
    expect(modalQueries.getByRole('button', { name: /Hội thoại/i })).toBeInTheDocument();
    expect(modalQueries.getByRole('button', { name: /Video Thư viện Shadowing/i })).toBeInTheDocument();
    expect(modalQueries.getByRole('button', { name: /Show & Tell/i })).toBeInTheDocument();
    expect(modalQueries.getByRole('button', { name: /Sân khấu/i })).toBeInTheDocument();
    expect(modalQueries.getByRole('button', { name: /Thêm video/i })).toBeInTheDocument();
  });

  it('S29 ShadowingScreen renders 4 steps, speak-along passes, embed-blocked, offline states, and Vietnamese toggle (default off + persisted)', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/video/v_t01_hello_sss?state=speak-along'],
    });
    const { unmount } = render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', { name: 'Hello! (Greeting & Feelings Song)' }),
    ).toBeInTheDocument();

    // Vietnamese subtitle toggle is OFF by default
    const viSwitch = screen.getByRole('switch', { name: 'Hiện nghĩa tiếng Việt' });
    expect(viSwitch).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByTestId('shadowing-vi-subtitle')).not.toBeInTheDocument();

    // Turning ON shows Vietnamese meaning below subtitle and persists in localStorage
    fireEvent.click(viSwitch);
    expect(viSwitch).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('shadowing-vi-subtitle')).toHaveTextContent(
      'Xin chào, xin chào, xin chào!',
    );
    expect(window.localStorage.getItem(SHADOWING_VI_SUBTITLE_STORAGE_KEY)).toBe('1');

    expect(screen.getByRole('tab', { name: /3 Nói cùng/i })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Lượt 3: Ẩn chữ' }));
    expect(screen.getByLabelText('Phụ đề đang ẩn')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /4 Lồng tiếng/i }));
    expect(screen.getByRole('button', { name: 'Phát phim lồng tiếng' })).toBeInTheDocument();
    unmount();

    // Remount remembers persisted switch state
    const rememberedRouter = createMemoryRouter(routes, {
      initialEntries: ['/video/v_t01_hello_sss?state=watch'],
    });
    const { unmount: unmountRemembered } = render(<RouterProvider router={rememberedRouter} />);
    const rememberedSwitch = await screen.findByRole('switch', { name: 'Hiện nghĩa tiếng Việt' });
    expect(rememberedSwitch).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('shadowing-vi-subtitle')).toHaveTextContent(
      'Xin chào, xin chào, xin chào!',
    );
    unmountRemembered();

    const blockedRouter = createMemoryRouter(routes, {
      initialEntries: ['/video/v_t01_hello_sss?state=embed-blocked'],
    });
    const { unmount: unmountBlocked } = render(<RouterProvider router={blockedRouter} />);
    expect(
      await screen.findByRole('heading', { name: 'Video này chưa cho phép nhúng' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mở trên YouTube' })).toBeInTheDocument();
    unmountBlocked();

    const offlineRouter = createMemoryRouter(routes, {
      initialEntries: ['/video/v_t01_hello_sss?state=offline'],
    });
    render(<RouterProvider router={offlineRouter} />);
    expect(await screen.findByRole('heading', { name: 'Cần mạng để xem video' })).toBeInTheDocument();
  });

  it('S30 VideoLibraryScreen lists data/videos.json, filters by topic/level, hides null youtubeId, and handles empty/offline states', async () => {
    saveCustomVideo({
      id: 'v_custom_null_id',
      youtubeId: null,
      channel: 'Hidden Channel',
      title: 'Hidden Null YouTube ID Video',
      topic: 't01',
      level: 1,
      embeddable: false,
      checkedAt: null,
      segments: [{ id: 's1', start: 0, end: 2, text: 'Hello.', role: null }],
      dubRole: null,
      keywords: ['hello'],
    });

    const router = createMemoryRouter(routes, { initialEntries: ['/videos'] });
    const { unmount } = render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'Thư viện video' })).toBeInTheDocument();
    expect(screen.getByText('Hello! (Greeting & Feelings Song)')).toBeInTheDocument();
    expect(screen.queryByText('Hidden Null YouTube ID Video')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Đồ dùng học tập' }));
    expect(screen.getByText("What's in My Bag? (School Supplies)")).toBeInTheDocument();
    expect(screen.queryByText('Hello! (Greeting & Feelings Song)')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Tất cả' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cấp 3' }));
    expect(screen.getByText('Robot Songs: Hello, hello, hello')).toBeInTheDocument();
    expect(screen.queryByText('Hello! (Greeting & Feelings Song)')).not.toBeInTheDocument();
    unmount();

    const offlineRouter = createMemoryRouter(routes, { initialEntries: ['/videos?state=offline'] });
    const { unmount: unmountOffline } = render(<RouterProvider router={offlineRouter} />);
    expect(await screen.findByRole('heading', { name: 'Cần mạng để xem video' })).toBeInTheDocument();
    unmountOffline();

    const emptyRouter = createMemoryRouter(routes, { initialEntries: ['/videos?state=empty'] });
    render(<RouterProvider router={emptyRouter} />);
    expect(
      await screen.findByRole('heading', { name: 'Chưa có video cho chủ đề này' }),
    ).toBeInTheDocument();
  });

  it('redirects /parent/videos/new through S09 Parent Gate and S31 starts with empty URL input', async () => {
    const guardedRouter = createMemoryRouter(routes, { initialEntries: ['/parent/videos/new'] });
    const { unmount } = render(<RouterProvider router={guardedRouter} />);

    expect(await screen.findByRole('heading', { name: 'Mở Cài đặt' })).toBeInTheDocument();
    const eqEl = screen.getByLabelText('Câu hỏi xác nhận mở Cài đặt');
    const match = eqEl.textContent?.match(/(\d+)\s*×\s*(\d+)/);
    expect(match).not.toBeNull();
    const expectedAnswer = Number(match![1]) * Number(match![2]);
    for (const d of String(expectedAnswer).split('')) {
      fireEvent.click(screen.getByRole('button', { name: d }));
    }
    fireEvent.click(screen.getByRole('button', { name: 'Mở khoá' }));

    expect(
      await screen.findByRole('heading', { name: 'Công cụ thêm video cho bé' }),
    ).toBeInTheDocument();
    const urlInput = screen.getByLabelText('Link YouTube') as HTMLInputElement;
    expect(urlInput.value).toBe('');
    expect(screen.queryByDisplayValue(/dQw4w9WgXcQ/)).not.toBeInTheDocument();
    unmount();

    unlockParentGate();
    const router = createMemoryRouter(routes, { initialEntries: ['/parent/videos/new'] });
    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', { name: 'Công cụ thêm video cho bé' }),
    ).toBeInTheDocument();

    const unlockedUrlInput = screen.getByLabelText('Link YouTube') as HTMLInputElement;
    expect(unlockedUrlInput.value).toBe('');
    fireEvent.change(unlockedUrlInput, { target: { value: 'not-a-valid-youtube-url' } });
    fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra link' }));
    expect(await screen.findByText(/Link chưa đúng định dạng YouTube/i)).toBeInTheDocument();

    fireEvent.change(unlockedUrlInput, { target: { value: 'https://youtu.be/abcDEF12345' } });
    fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra link' }));
    fireEvent.change(screen.getByLabelText('Lời thoại câu mới'), {
      target: { value: 'Good morning teacher!' },
    });
    fireEvent.click(screen.getByRole('button', { name: '+ Thêm câu' }));
    fireEvent.click(screen.getByRole('button', { name: 'Lưu video cho bé' }));

    expect(await screen.findByText(/Đã lưu video cho bé!/i)).toBeInTheDocument();
  });

  it('S32 ShowAndTellScreen and S29 ShadowingScreen handle empty states cleanly', async () => {
    const emptySatRouter = createMemoryRouter(routes, {
      initialEntries: ['/show-and-tell?state=empty'],
    });
    const { unmount } = render(<RouterProvider router={emptySatRouter} />);
    expect(
      await screen.findByRole('heading', { name: 'Chưa có chủ đề Show & Tell nào' }),
    ).toBeInTheDocument();
    unmount();

    const emptyVidRouter = createMemoryRouter(routes, {
      initialEntries: ['/video?state=empty'],
    });
    render(<RouterProvider router={emptyVidRouter} />);
    expect(
      await screen.findByRole('heading', { name: 'Chưa có video luyện nói' }),
    ).toBeInTheDocument();
  });

  it('S32 ShowAndTellScreen loads real show-and-tell.json data, updates choices, teleprompter, and rating', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/show-and-tell/sat_my_pet?state=teleprompter'],
    });
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'Show & Tell: My pet' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'rabbit' }));
    expect(screen.getAllByText('My pet is a rabbit.').length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: 'Chấm 3 sao' }));
    fireEvent.click(screen.getByRole('button', { name: 'Lưu lên Sân khấu' }));
    expect(await screen.findByText(/Đã lưu bài/i)).toBeInTheDocument();
  });

  it('S33 StageScreen renders stage performances, download action, and empty state', async () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/stage'] });
    const { unmount } = render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'Sân khấu của bé' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tải về gửi gia đình' }));
    expect(await screen.findByText(/Đã chuẩn bị tệp/i)).toBeInTheDocument();
    unmount();

    const emptyRouter = createMemoryRouter(routes, { initialEntries: ['/stage?state=empty'] });
    render(<RouterProvider router={emptyRouter} />);
    expect(
      await screen.findByRole('heading', { name: 'Sân khấu đang chờ bé toả sáng!' }),
    ).toBeInTheDocument();
  });
});
