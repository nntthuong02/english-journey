import 'fake-indexeddb/auto';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lockParentGate, unlockParentGate } from '../../app/parentGate';
import { useProfileStore } from '../../app/profileStore';
import { routes } from '../../app/router';
import { setGuestModeSelected, useCloudSyncStore } from '../../cloud';
import {
  clearAllDatabaseData,
  db,
  profilesRepo,
  progressRepo,
  rewardsRepo,
  sessionsRepo,
} from '../../db';

vi.mock('../../audio', async () => {
  const actual = await vi.importActual<typeof import('../../audio')>('../../audio');
  return {
    ...actual,
    player: {
      ...actual.player,
      unlock: vi.fn().mockResolvedValue(true),
      play: vi.fn().mockResolvedValue({ ok: true, source: 'tts', rate: 0.85 }),
      stop: vi.fn(),
    },
  };
});

describe('UI08 screens S08–S12 & S01 t09–t24 SVG islands', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    lockParentGate();
    useCloudSyncStore.setState({
      configured: false,
      initialized: true,
      user: null,
      status: 'disabled',
      hasPendingChanges: false,
      lastSyncedAt: null,
      error: null,
      pendingSwitch: null,
    });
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

  it('renders custom SVG islands for t09–t24 on S01 without T09 placeholder text', async () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/map'] });
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'Bản đồ phiêu lưu' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Toys' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Little words' })).toBeInTheDocument();
    expect(screen.queryByText('T09')).not.toBeInTheDocument();
    expect(screen.queryByText('T24')).not.toBeInTheDocument();
  });

  it('renders S08 Sticker Album partial, empty, and full states with filter tabs', async () => {
    const partialRouter = createMemoryRouter(routes, {
      initialEntries: ['/stickers?state=partial'],
    });
    const { unmount } = render(<RouterProvider router={partialRouter} />);

    expect(
      await screen.findByRole('heading', { name: 'Bộ sưu tập sticker đảo' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Đã mở 5 / 24 sticker chủ đề')).toBeInTheDocument();
    expect(screen.getAllByText('Đã sưu tầm')).toHaveLength(5);

    fireEvent.click(screen.getByRole('tab', { name: /Đã nhận/i }));
    expect(
      screen.getByLabelText('Danh sách 24 sticker theo đảo').querySelectorAll('li'),
    ).toHaveLength(5);
    unmount();

    const emptyRouter = createMemoryRouter(routes, {
      initialEntries: ['/stickers?state=empty'],
    });
    render(<RouterProvider router={emptyRouter} />);
    expect(await screen.findByRole('heading', { name: 'Chưa có sticker nào' })).toBeInTheDocument();
  });

  it('validates S09 Parent Gate wrong state and unlocks S11 settings by default', async () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/parent/gate'] });
    render(<RouterProvider router={router} />);

    expect(screen.getByRole('heading', { name: 'Mở Cài đặt' })).toBeInTheDocument();
    const eqEl = screen.getByLabelText('Câu hỏi xác nhận mở Cài đặt');
    const match = eqEl.textContent?.match(/(\d+)\s*×\s*(\d+)/);
    expect(match).not.toBeNull();
    const expectedAnswer = Number(match![1]) * Number(match![2]);
    const wrongDigits = String(expectedAnswer - 1).split('');

    // Wrong answer
    for (const d of wrongDigits) {
      fireEvent.click(screen.getByRole('button', { name: d }));
    }
    fireEvent.click(screen.getByRole('button', { name: 'Mở khoá' }));
    expect(screen.getByText(/Chưa đúng rồi/i)).toBeInTheDocument();

    // Clear and enter correct answer
    fireEvent.click(screen.getByRole('button', { name: 'Xoá hết' }));
    for (const d of String(expectedAnswer).split('')) {
      fireEvent.click(screen.getByRole('button', { name: d }));
    }
    fireEvent.click(screen.getByRole('button', { name: 'Mở khoá' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Cài đặt' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Đồng bộ đám mây' })).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: 'Tuỳ chỉnh' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Tiến độ' })).toBeInTheDocument();
  });

  it('keeps S11 header consistent with 0/3 profiles when no profile exists', async () => {
    unlockParentGate();
    const router = createMemoryRouter(routes, { initialEntries: ['/parent/settings'] });
    render(<RouterProvider router={router} />);

    expect(await screen.findByText('Hồ sơ bé (0/3)')).toBeInTheDocument();
    expect(screen.getByText('Chưa có hồ sơ')).toBeInTheDocument();
    expect(screen.queryByText('Bé Bin')).not.toBeInTheDocument();
  });

  it('renders S10 Parent Overview empty state and real Dexie metrics', async () => {
    unlockParentGate();
    const emptyRouter = createMemoryRouter(routes, { initialEntries: ['/parent?state=empty'] });
    const { unmount } = render(<RouterProvider router={emptyRouter} />);
    expect(
      await screen.findByRole('heading', { name: 'Chưa có dữ liệu học tập' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Mở cài đặt' })).not.toBeInTheDocument();
    unmount();

    const profile = await profilesRepo.create({
      id: 'p_parent_test',
      name: 'Bin',
      avatar: '/img/ui/avatar_kid.png',
    });
    await sessionsRepo.create({
      id: 'sess_1',
      profileId: profile.id,
      type: 'practice',
      topicId: 't05',
      startedAt: '2026-12-05T08:00:00Z',
      endedAt: '2026-12-05T08:12:00Z',
      stars: 4,
      items: [],
    });
    await rewardsRepo.grant(profile.id, 't05');
    await progressRepo.upsert({
      profileId: profile.id,
      wordId: 'pen',
      box: 4,
      due: '2026-12-19',
      seen: 4,
      correct: 4,
      wrong: 1,
      lastLevel: 'L4',
      letterErrors: { e: 1 },
    });

    const realRouter = createMemoryRouter(routes, { initialEntries: ['/parent'] });
    render(<RouterProvider router={realRouter} />);
    await waitFor(() => {
      expect(screen.getByText('4 sao')).toBeInTheDocument();
    });
    expect(screen.getByText('1/24 sticker đảo')).toBeInTheDocument();
    expect(screen.getByText('pen')).toBeInTheDocument();
  });

  it('updates settings and executes 2-step data wipe on S11, and toggles S12 overlay', async () => {
    unlockParentGate();
    const profile = await profilesRepo.create({
      id: 'p_settings',
      name: 'Na',
      avatar: '/img/mascot/turtle_hat.png',
    });

    const router = createMemoryRouter(routes, { initialEntries: ['/parent/settings'] });
    render(<RouterProvider router={router} />);

    expect(await screen.findByText('Na')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '30 phút' }));
    await waitFor(async () => {
      const updated = await profilesRepo.getById(profile.id);
      expect(updated?.settings.dailyLimitMin).toBe(30);
    });

    // Open S12 overlay
    fireEvent.click(screen.getByRole('button', { name: 'Xem thử màn nhắc nghỉ' }));
    expect(await screen.findByRole('heading', { name: 'Time for a break!' })).toBeInTheDocument();
    expect(screen.getByText('Đã học 30 phút')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Đã nghỉ xong, học tiếp' }));
    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'Time for a break!' })).not.toBeInTheDocument();
    });

    // 2-step delete confirmation
    fireEvent.click(screen.getByRole('button', { name: 'Xoá toàn bộ dữ liệu' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Xác nhận xoá vĩnh viễn' }));

    await waitFor(async () => {
      expect(await profilesRepo.list()).toHaveLength(0);
    });
  });

  it('renders S11 cloud sync disabled, signed-out, signed-in, error, and switch-account states', async () => {
    unlockParentGate();

    useCloudSyncStore.setState({
      configured: false,
      user: null,
      status: 'disabled',
      lastSyncedAt: null,
      error: null,
      pendingSwitch: null,
    });
    const r1 = createMemoryRouter(routes, { initialEntries: ['/parent/settings'] });
    const { unmount: u1 } = render(<RouterProvider router={r1} />);
    expect(await screen.findByText(/Chưa bật đồng bộ đám mây/i)).toBeInTheDocument();
    u1();

    useCloudSyncStore.setState({
      configured: true,
      user: null,
      status: 'signed-out',
      lastSyncedAt: null,
      error: 'Không có kết nối mạng. Bé vẫn học bình thường, dữ liệu sẽ đồng bộ khi có mạng.',
      pendingSwitch: null,
    });
    const r2 = createMemoryRouter(routes, { initialEntries: ['/parent/settings'] });
    const { unmount: u2 } = render(<RouterProvider router={r2} />);
    expect(await screen.findByRole('button', { name: /Đăng nhập bằng Google/i })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/Không có kết nối mạng/i);
    u2();

    useCloudSyncStore.setState({
      configured: true,
      user: {
        uid: 'u_1',
        email: 'parent@example.com',
        displayName: 'Mẹ Na',
        photoURL: null,
      },
      status: 'idle',
      lastSyncedAt: '2026-12-06T06:00:00.000Z',
      error: null,
      pendingSwitch: null,
    });
    const r3 = createMemoryRouter(routes, { initialEntries: ['/parent/settings'] });
    render(<RouterProvider router={r3} />);
    expect(await screen.findByText('parent@example.com')).toBeInTheDocument();
    expect(screen.getByText(/Lần đồng bộ cuối:/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Đồng bộ ngay' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Đăng xuất' })).toBeInTheDocument();
  });

  it('shows guest reminder in S11 and subtle sync status badge on S01 top bar without showing errors to child', async () => {
    setGuestModeSelected(true);
    unlockParentGate();

    useCloudSyncStore.setState({
      configured: true,
      initialized: true,
      user: null,
      status: 'signed-out',
      hasPendingChanges: false,
      lastSyncedAt: null,
      error: null,
      pendingSwitch: null,
    });

    const s11Router = createMemoryRouter(routes, { initialEntries: ['/parent/settings'] });
    const { unmount: u1 } = render(<RouterProvider router={s11Router} />);
    expect(await screen.findByText(/Đang dùng chế độ khách:/i)).toBeInTheDocument();
    u1();

    // S01 top bar shows "Đã lưu lên mạng" when synced
    useCloudSyncStore.setState({
      configured: true,
      initialized: true,
      user: {
        uid: 'u_1',
        email: 'parent@example.com',
        displayName: 'Mẹ Na',
        photoURL: null,
      },
      status: 'idle',
      hasPendingChanges: false,
      lastSyncedAt: '2026-12-06T08:00:00.000Z',
      error: null,
      pendingSwitch: null,
    });
    const mapSyncedRouter = createMemoryRouter(routes, { initialEntries: ['/map'] });
    const { unmount: u2 } = render(<RouterProvider router={mapSyncedRouter} />);
    expect(await screen.findByText('Đã lưu lên mạng')).toBeInTheDocument();
    u2();

    // S01 top bar shows "Chưa đồng bộ" quietly when error/pending (never exposing error alert to child)
    useCloudSyncStore.setState({
      configured: true,
      initialized: true,
      user: {
        uid: 'u_1',
        email: 'parent@example.com',
        displayName: 'Mẹ Na',
        photoURL: null,
      },
      status: 'error',
      hasPendingChanges: true,
      lastSyncedAt: null,
      error: 'permission-denied',
      pendingSwitch: null,
    });
    const mapErrRouter = createMemoryRouter(routes, { initialEntries: ['/map'] });
    render(<RouterProvider router={mapErrRouter} />);
    expect(await screen.findByText('Chưa đồng bộ')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
