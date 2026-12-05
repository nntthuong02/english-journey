import 'fake-indexeddb/auto';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lockParentGate, unlockParentGate } from '../../app/parentGate';
import { routes } from '../../app/router';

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
    expect(screen.getByText('Phụ huynh')).toBeInTheDocument();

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

  it('S29 ShadowingScreen renders 4 steps, speak-along passes, embed-blocked, and offline states', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/video/v_t01_hello_song?state=speak-along'],
    });
    const { unmount } = render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', { name: 'Hello! How Are You Today?' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /3 Nói cùng/i })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Lượt 3: Ẩn chữ' }));
    expect(screen.getByLabelText('Phụ đề đang ẩn')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /4 Lồng tiếng/i }));
    expect(screen.getByRole('button', { name: 'Phát phim lồng tiếng' })).toBeInTheDocument();
    unmount();

    const blockedRouter = createMemoryRouter(routes, {
      initialEntries: ['/video/v_t01_hello_song?state=embed-blocked'],
    });
    const { unmount: unmountBlocked } = render(<RouterProvider router={blockedRouter} />);
    expect(
      await screen.findByRole('heading', { name: 'Video này chưa cho phép nhúng' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mở trên YouTube' })).toBeInTheDocument();
    unmountBlocked();

    const offlineRouter = createMemoryRouter(routes, {
      initialEntries: ['/video/v_t01_hello_song?state=offline'],
    });
    render(<RouterProvider router={offlineRouter} />);
    expect(await screen.findByRole('heading', { name: 'Cần mạng để xem video' })).toBeInTheDocument();
  });

  it('S30 VideoLibraryScreen filters by topic and navigates to empty state', async () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/videos'] });
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'Thư viện video' })).toBeInTheDocument();
    expect(screen.getByText('Hello! How Are You Today?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Đồ dùng học tập' }));
    expect(screen.getByText('What Is in My School Bag?')).toBeInTheDocument();
    expect(screen.queryByText('Hello! How Are You Today?')).not.toBeInTheDocument();
  });

  it('redirects /parent/videos/new through S09 Parent Gate and S31 starts with empty URL input', async () => {
    const guardedRouter = createMemoryRouter(routes, { initialEntries: ['/parent/videos/new'] });
    const { unmount } = render(<RouterProvider router={guardedRouter} />);

    expect(await screen.findByRole('heading', { name: 'Cổng phụ huynh' })).toBeInTheDocument();
    const eqEl = screen.getByLabelText('Câu hỏi xác nhận phụ huynh');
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
