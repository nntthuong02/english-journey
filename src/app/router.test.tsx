import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { useCloudSyncStore } from '../cloud';
import { routes } from './router';

describe('App router (S00–S12)', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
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
  });

  it('renders S00 at root path', async () => {
    const memoryRouter = createMemoryRouter(routes, { initialEntries: ['/'] });
    render(<RouterProvider router={memoryRouter} />);

    expect(
      await screen.findByRole('heading', { name: /Choose your explorer|Who is exploring today/i }),
    ).toBeInTheDocument();
  });

  it('renders S02 at /topic/t05 and S05 when type=match', async () => {
    const topicRouter = createMemoryRouter(routes, { initialEntries: ['/topic/t05'] });
    const { unmount } = render(<RouterProvider router={topicRouter} />);
    expect(await screen.findByRole('heading', { name: 'School things' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Quay lại từ School things/i })).toBeInTheDocument();
    unmount();

    const matchRouter = createMemoryRouter(routes, {
      initialEntries: ['/practice/demo?type=match'],
    });
    render(<RouterProvider router={matchRouter} />);
    expect(
      screen.getByRole('heading', { name: 'Match words and pictures', level: 1 }),
    ).toBeInTheDocument();
  });
});
