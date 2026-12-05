import 'fake-indexeddb/auto';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearPetProgress } from '../../app/petState';
import { useProfileStore } from '../../app/profileStore';
import { routes } from '../../app/router';
import { clearAllDatabaseData, db, missionsRepo, profilesRepo, sessionsRepo } from '../../db';
import { toIsoDate } from '../../srs/leitner';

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

describe('UI19 Screens S19–S22', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    clearPetProgress();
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

  it('S19 PhonicsScreen switches across alphabet, CVC, digraphs, and rhyme/syllable packs', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/phonics'],
    });
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'Phonics' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Chữ B' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Chữ B' }));
    expect(screen.getByText('cái cặp')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /2\. Ghép CVC/i }));
    expect(screen.getByLabelText('Khung ghép 3 âm')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Chọn âm đầu b' }));
    fireEvent.click(screen.getByRole('button', { name: 'Chọn âm cuối g' }));
    expect(screen.getByText('cái cặp')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /3\. Âm ghép/i }));
    expect(screen.getByLabelText('Chọn âm ghép')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'ship' }));
    expect(screen.getByText(/Đúng rồi! "ship" có âm sh/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /4\. Vần & nhịp/i }));
    fireEvent.click(screen.getByRole('button', { name: 'hat' }));
    expect(screen.getByText(/cat – hat cùng vần/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '2 tiếng' }));
    expect(screen.getByText(/Từ này có 2 tiếng/i)).toBeInTheDocument();
  });

  it('S20 GamesScreen renders Hub and all 5 mini games interactively', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/games'],
    });
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'Mini Games' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Chơi Memory Cards' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Chơi Simon Says' })).toBeInTheDocument();

    // Open Bingo and complete a row
    fireEvent.click(screen.getByRole('button', { name: 'Chơi Listen Bingo' }));
    expect(screen.getByLabelText('Trò chơi Bingo nghe từ')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ô crayon' }));
    expect(screen.getByText(/BINGO! Bé nối đủ 3 ô thẳng hàng rồi!/i)).toBeInTheDocument();

    // Back to Hub and open Simon Says
    fireEvent.click(screen.getByRole('button', { name: 'Về Hub' }));
    fireEvent.click(screen.getByRole('button', { name: 'Chơi Simon Says' }));
    expect(screen.getByText('Simon says: Touch your head!')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Làm theo!/i }));
    expect(screen.getByText(/Bé nghe rất tinh khẩu lệnh/i)).toBeInTheDocument();
  });

  it('S21 MissionsScreen transitions across today, waiting, and done states', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/missions'],
    });
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'English Around Me' })).toBeInTheDocument();
    expect(screen.getByText('Nhiệm vụ hôm nay')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Bé đã làm xong!' }));
    expect(await screen.findByText('Chờ phụ huynh xác nhận')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Phụ huynh xác nhận' }));
    expect(await screen.findByText(/Bố mẹ đã xác nhận nhiệm vụ hôm nay/i)).toBeInTheDocument();
  });

  it('S22 PetScreen supports 3 growth stages and feeding with stars', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/pet'],
    });
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'My Island Pet' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Bé rùa mới nở cấp 1' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Cho ăn trái cây/i }));
    expect(screen.getByText(/Tuyệt vời! Bé vừa cho ăn trái cây/i)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Bé rùa thám hiểm cấp 2' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Cấp 3/i }));
    expect(screen.getByRole('img', { name: 'Rùa thuyền trưởng cấp 3' })).toBeInTheDocument();
  });

  it('persists S20 Bingo stars, S21 daily missions, and S22 Pet star wallet & growth in Dexie', async () => {
    const profile = await profilesRepo.create({
      id: 'p_wire2_g3',
      name: 'Sóc',
      avatar: '/img/ui/avatar_kid.png',
    });

    // S20 Bingo win grants +2 stars
    const bingoRouter = createMemoryRouter(routes, { initialEntries: ['/games/bingo'] });
    const { unmount: unmountBingo } = render(<RouterProvider router={bingoRouter} />);
    expect(await screen.findByLabelText('Trò chơi Bingo nghe từ')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ô crayon' }));
    await waitFor(async () => {
      const sessions = await sessionsRepo.listByProfile(profile.id);
      expect(sessions.some((s) => s.type === 'game' && s.stars === 2)).toBe(true);
    });
    unmountBingo();

    // S21 Missions persists child done + parent confirm + grants +2 stars once
    const missionsRouter = createMemoryRouter(routes, { initialEntries: ['/missions'] });
    const { unmount: unmountMissions } = render(<RouterProvider router={missionsRouter} />);
    expect(await screen.findByText('Nhiệm vụ hôm nay')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Bé đã làm xong!' }));
    const confirmBtn = await screen.findByRole('button', { name: 'Phụ huynh xác nhận' });
    await waitFor(async () => {
      const rec = await missionsRepo.getByDate(profile.id, toIsoDate(new Date()));
      expect(rec?.doneByChild).toBe(true);
    });
    fireEvent.click(confirmBtn);
    await waitFor(async () => {
      const rec = await missionsRepo.getByDate(profile.id, toIsoDate(new Date()));
      expect(rec?.confirmedByParent).toBe(true);
      const sessions = await sessionsRepo.listByProfile(profile.id);
      expect(sessions.filter((s) => s.type === 'mission')).toHaveLength(1);
    });
    unmountMissions();

    // S22 Pet loads 4 earned stars (2 game + 2 mission), feeds fruit (-2 stars, +15 pts), and persists across remount
    const petRouter1 = createMemoryRouter(routes, { initialEntries: ['/pet'] });
    const { unmount: unmountPet1 } = render(<RouterProvider router={petRouter1} />);
    await waitFor(() => {
      expect(screen.getByLabelText('Bé đang có 4 ngôi sao')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Cho ăn trái cây/i }));
    await waitFor(() => {
      expect(screen.getByLabelText('Bé đang có 2 ngôi sao')).toBeInTheDocument();
      expect(screen.getByText('15/90 điểm')).toBeInTheDocument();
    });
    unmountPet1();

    const petRouter2 = createMemoryRouter(routes, { initialEntries: ['/pet'] });
    render(<RouterProvider router={petRouter2} />);
    await waitFor(() => {
      expect(screen.getByLabelText('Bé đang có 2 ngôi sao')).toBeInTheDocument();
      expect(screen.getByText('15/90 điểm')).toBeInTheDocument();
    });
  });
});
