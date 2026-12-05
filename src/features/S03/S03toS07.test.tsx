import 'fake-indexeddb/auto';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useProfileStore } from '../../app/profileStore';
import { routes } from '../../app/router';
import { getWordsByTopic } from '../../content';
import { clearAllDatabaseData, db, profilesRepo, progressRepo, sessionsRepo } from '../../db';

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

describe('UI07 screens S03–S07', () => {
  beforeEach(async () => {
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

  it('renders S03 Flashcard front, flips to back, and supports ?state=done', () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/topic/t05/cards'] });
    const { unmount } = render(<RouterProvider router={router} />);

    expect(screen.getByRole('heading', { name: 'School things', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Tap to turn')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Flip card' }));
    expect(screen.getByRole('heading', { name: 'Say the word' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nghe chậm từ pen' })).toBeInTheDocument();
    unmount();

    const doneRouter = createMemoryRouter(routes, {
      initialEntries: ['/topic/t05/cards?state=done'],
    });
    render(<RouterProvider router={doneRouter} />);
    expect(screen.getByRole('heading', { name: 'Great job!' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Practice' })).toBeInTheDocument();
  });

  it('shows Vietnamese hint by default, reveals English on flip, hides on back/next or toggle off, and persists preference', () => {
    const words = getWordsByTopic('t05');
    expect(words.length).toBeGreaterThanOrEqual(2);
    const firstWord = words[0]!;
    const secondWord = words[1]!;

    const router1 = createMemoryRouter(routes, { initialEntries: ['/topic/t05/cards'] });
    const { unmount } = render(<RouterProvider router={router1} />);

    // Default ON: switch checked, Vietnamese meaning visible, English word hidden before flip
    const hintSwitch = screen.getByRole('switch', { name: 'Gợi ý tiếng Việt' });
    expect(hintSwitch).toHaveAttribute('aria-checked', 'true');

    const hintBox = screen.getByTestId('flashcard-vi-hint');
    expect(within(hintBox).getByText(firstWord.vi)).toBeInTheDocument();
    expect(within(hintBox).queryByText(firstWord.word)).not.toBeInTheDocument();

    // Flipping card reveals English word below Vietnamese meaning
    fireEvent.click(screen.getByRole('button', { name: 'Flip card' }));
    expect(within(hintBox).getByText(firstWord.vi)).toBeInTheDocument();
    expect(within(hintBox).getByText(firstWord.word)).toBeInTheDocument();

    // Going to next card hides English word again and shows next Vietnamese meaning
    fireEvent.click(screen.getByRole('button', { name: 'Thẻ tiếp theo' }));
    expect(within(hintBox).getByText(secondWord.vi)).toBeInTheDocument();
    expect(within(hintBox).queryByText(secondWord.word)).not.toBeInTheDocument();

    // Flipping by clicking the card reveals second English word, then flipping back hides it
    fireEvent.click(screen.getByRole('button', { name: `Lật xem nghĩa từ ${secondWord.word}` }));
    expect(within(hintBox).getByText(secondWord.word)).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: `Lật về mặt trước của từ ${secondWord.word}` }),
    );
    expect(within(hintBox).queryByText(secondWord.word)).not.toBeInTheDocument();

    // Turning switch OFF hides hint completely (even when flipped)
    fireEvent.click(hintSwitch);
    expect(hintSwitch).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByTestId('flashcard-vi-hint')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Flip card' }));
    expect(screen.queryByTestId('flashcard-vi-hint')).not.toBeInTheDocument();

    unmount();

    // Reload / remount remembers OFF preference
    const router2 = createMemoryRouter(routes, { initialEntries: ['/topic/t05/cards'] });
    render(<RouterProvider router={router2} />);
    const reloadedSwitch = screen.getByRole('switch', { name: 'Gợi ý tiếng Việt' });
    expect(reloadedSwitch).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByTestId('flashcard-vi-hint')).not.toBeInTheDocument();
  });

  it('renders S04 levels L1–L4 and L7 with Check/Correct/Wrong states', () => {
    const l1Router = createMemoryRouter(routes, {
      initialEntries: ['/practice/t05-listen?topic=t05&level=L1&state=correct'],
    });
    const { unmount: unmountL1 } = render(<RouterProvider router={l1Router} />);
    expect(
      screen.getByRole('heading', { name: 'L1 · Listen and pick', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText('Great job!')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
    unmountL1();

    const l2Router = createMemoryRouter(routes, {
      initialEntries: ['/practice/t05-fill?topic=t05&level=L2&state=wrong'],
    });
    const { unmount: unmountL2 } = render(<RouterProvider router={l2Router} />);
    expect(
      screen.getByRole('heading', { name: 'L2 · Fill one letter', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText('Look at the blue letters')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Check' })).not.toBeInTheDocument();
    unmountL2();

    const l3Router = createMemoryRouter(routes, {
      initialEntries: ['/practice/t05-fill?topic=t05&level=L3'],
    });
    const { unmount: unmountL3 } = render(<RouterProvider router={l3Router} />);
    expect(
      screen.getByRole('heading', { name: 'L3 · Find the vowels', level: 1 }),
    ).toBeInTheDocument();
    unmountL3();

    const l4Router = createMemoryRouter(routes, {
      initialEntries: ['/practice/t05-fill?topic=t05&level=L4'],
    });
    const { unmount: unmountL4 } = render(<RouterProvider router={l4Router} />);
    expect(
      screen.getByRole('heading', { name: 'L4 · Put letters in order', level: 1 }),
    ).toBeInTheDocument();
    unmountL4();

    const l7Router = createMemoryRouter(routes, {
      initialEntries: ['/practice/t05-type?topic=t05&level=L7&state=retry'],
    });
    render(<RouterProvider router={l7Router} />);
    expect(
      screen.getByRole('heading', { name: 'L7 · Listen and type', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText('Try again!')).toBeInTheDocument();
  });

  it('renders S05 Match L5 and L6 with matched/wrong states', () => {
    const l5Router = createMemoryRouter(routes, {
      initialEntries: ['/practice/t05-match?topic=t05&type=match&level=L5&state=matched'],
    });
    const { unmount } = render(<RouterProvider router={l5Router} />);
    expect(
      screen.getByRole('heading', { name: 'Match words and pictures', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText('Great job!')).toBeInTheDocument();
    unmount();

    const l6Router = createMemoryRouter(routes, {
      initialEntries: ['/practice/t05-match?topic=t05&type=match&level=L6&state=wrong'],
    });
    render(<RouterProvider router={l6Router} />);
    expect(screen.getByRole('heading', { name: 'Match word parts', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Try another pair')).toBeInTheDocument();
  });

  it('renders S06 Session Done with star, SVG sticker badge, and Map CTA', () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/practice/t05-session/done?topic=t05'],
    });
    render(<RouterProvider router={router} />);

    expect(screen.getByRole('heading', { name: 'Lesson complete', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('You earned a star!')).toBeInTheDocument();
    expect(screen.getByText('A new sticker!')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Sticker School things/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Map' })).toBeInTheDocument();
  });

  it('shows Vietnamese exercise-type switcher (L1-L7) on S04 and S05 without level codes', () => {
    const normalS04 = createMemoryRouter(routes, {
      initialEntries: ['/practice/t05-listen?topic=t05&level=L1'],
    });
    const { unmount: unmountNormalS04 } = render(<RouterProvider router={normalS04} />);
    expect(screen.getByRole('navigation', { name: 'Chọn dạng bài tập' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nghe & chọn' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Điền 1 chữ' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nối hình' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nghe & viết' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^L1$/ })).not.toBeInTheDocument();
    unmountNormalS04();

    const normalS05 = createMemoryRouter(routes, {
      initialEntries: ['/practice/t05-match?topic=t05&type=match&level=L5'],
    });
    const { unmount: unmountNormalS05 } = render(<RouterProvider router={normalS05} />);
    expect(screen.getByRole('navigation', { name: 'Chọn dạng bài tập' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nối nghĩa' })).toBeInTheDocument();
    unmountNormalS05();
  });

  it('persists S03 flashcard SRS box 1 intro and S04 review session to Dexie', async () => {
    const profile = await profilesRepo.create({
      id: 'p_wire_test',
      name: 'Minh',
      avatar: '/img/ui/avatar_kid.png',
    });

    const s03Router = createMemoryRouter(routes, { initialEntries: ['/topic/t05/cards'] });
    const { unmount: unmountS03 } = render(<RouterProvider router={s03Router} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Flip card' }));
    await waitFor(async () => {
      const prog = await progressRepo.get(profile.id, 'pen');
      expect(prog?.box).toBe(1);
      expect(prog?.seen).toBe(1);
    });
    unmountS03();

    // Seed a due word at box 1 and verify S04 review promotes it on correct L7/L1/L2
    await progressRepo.upsert({
      profileId: profile.id,
      wordId: 'pen',
      box: 4,
      due: '2020-01-01',
      seen: 3,
      correct: 3,
      wrong: 0,
      lastLevel: 'L4',
      letterErrors: {},
    });

    const reviewRouter = createMemoryRouter(routes, {
      initialEntries: ['/practice/srs-review?mode=review&level=L7'],
    });
    render(<RouterProvider router={reviewRouter} />);

    expect(await screen.findByRole('button', { name: 'Nghe từ pen' })).toBeInTheDocument();
    // Wait until built session populates (could pick L4 or L7 for box 4)
    if (screen.queryByRole('heading', { name: /^Listen and type$/ })) {
      fireEvent.keyDown(window, { key: 'p' });
      fireEvent.keyDown(window, { key: 'e' });
      fireEvent.keyDown(window, { key: 'n' });
      expect(screen.queryByRole('button', { name: 'Check' })).not.toBeInTheDocument();
      await waitFor(async () => {
        const updated = await progressRepo.get(profile.id, 'pen');
        expect(updated?.box).toBe(5);
      });
      // Typing again after correct does not double-record SRS progress
      fireEvent.keyDown(window, { key: 'n' });
      const afterRepeat = await progressRepo.get(profile.id, 'pen');
      expect(afterRepeat?.correct).toBe(4);
      fireEvent.click(screen.getByRole('button', { name: 'Next' }));
      await waitFor(async () => {
        const savedSessions = await sessionsRepo.listByProfile(profile.id);
        expect(savedSessions.some((s) => s.type === 'review')).toBe(true);
      });
    }
  });

  it('renders S07 Review due and empty states', async () => {
    const dueRouter = createMemoryRouter(routes, {
      initialEntries: ['/review?state=due'],
    });
    const { unmount } = render(<RouterProvider router={dueRouter} />);
    expect(
      await screen.findByRole('heading', { name: 'Words ready to review' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Review' })).toBeInTheDocument();
    unmount();

    const emptyRouter = createMemoryRouter(routes, {
      initialEntries: ['/review?state=empty'],
    });
    render(<RouterProvider router={emptyRouter} />);
    expect(await screen.findByRole('heading', { name: 'All caught up!' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Map' })).toBeInTheDocument();
  });
});
