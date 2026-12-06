import { expect, test } from './fixtures';

test('CT07 S30 -> S29 real data/videos.json flow with mocked YouTube player and Vietnamese subtitle toggle', async ({
  page,
}) => {
  await page.addInitScript(() => {
    // Mock YouTube IFrame API so tests run deterministically offline without calling YouTube network
    const w = window as unknown as {
      YT?: unknown;
    };
    w.YT = {
      PlayerState: {
        UNSTARTED: -1,
        ENDED: 0,
        PLAYING: 1,
        PAUSED: 2,
        BUFFERING: 3,
        CUED: 5,
      },
      Player: class MockYTPlayer {
        private time = 6.9;
        private rate = 1;
        private muted = false;
        private vol = 100;
        private state = -1;
        private opts: {
          events?: {
            onReady?: (ev: { target: unknown; data: undefined }) => void;
            onStateChange?: (ev: { target: unknown; data: number }) => void;
          };
        };

        constructor(_el: HTMLElement | string, opts: typeof this.opts) {
          this.opts = opts;
          setTimeout(() => {
            this.opts.events?.onReady?.({ target: this, data: undefined });
          }, 0);
        }

        loadVideoById(_id: string, start = 0) {
          this.time = start;
        }
        playVideo() {
          this.state = 1;
          this.opts.events?.onStateChange?.({ target: this, data: 1 });
        }
        pauseVideo() {
          this.state = 2;
          this.opts.events?.onStateChange?.({ target: this, data: 2 });
        }
        stopVideo() {
          this.state = 0;
          this.opts.events?.onStateChange?.({ target: this, data: 0 });
        }
        seekTo(sec: number) {
          this.time = sec;
        }
        getCurrentTime() {
          return this.time;
        }
        getDuration() {
          return 79;
        }
        setPlaybackRate(r: number) {
          this.rate = r;
        }
        getPlaybackRate() {
          return this.rate;
        }
        getAvailablePlaybackRates() {
          return [0.75, 1];
        }
        mute() {
          this.muted = true;
        }
        unMute() {
          this.muted = false;
        }
        isMuted() {
          return this.muted;
        }
        setVolume(v: number) {
          this.vol = v;
        }
        getVolume() {
          return this.vol;
        }
        getPlayerState() {
          return this.state;
        }
        destroy() {
          // no-op
        }
      },
    };
  });

  for (const vp of [
    { name: '1280x800', width: 1280, height: 800 },
    { name: '390x844', width: 390, height: 844 },
  ]) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/videos');
    await expect(page.getByRole('heading', { name: 'Thư viện video' })).toBeVisible();
    await expect(page.getByText('Hello! (Greeting & Feelings Song)')).toBeVisible();

    await page.screenshot({
      path: `reviews/screens/CT07/S30-library-${vp.name}.png`,
      fullPage: false,
    });

    const overflowS30 = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflowS30.scrollWidth).toBeLessThanOrEqual(overflowS30.innerWidth);
  }

  // Filter topic -> open first video -> test Vietnamese subtitle toggle (default OFF -> ON -> persisted)
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/videos');
  await page.getByRole('button', { name: 'Đồ ăn', exact: true }).click();
  await expect(page.getByText('Do You Like Broccoli Ice Cream?')).toBeVisible();

  await page.getByRole('button', { name: 'Xem & Shadow' }).first().click();
  await expect(page).toHaveURL(/\/video\/v_t12_broccoli$/);
  await expect(
    page.getByRole('heading', { name: 'Do You Like Broccoli Ice Cream?' }),
  ).toBeVisible();

  // Icon labels preserved
  await expect(page.getByText('Quay lại', { exact: true })).toBeVisible();
  await expect(page.getByText('Hướng dẫn', { exact: true })).toBeVisible();
  await expect(page.getByText('Nghe mẫu', { exact: true })).toBeVisible();

  const viSwitch = page.getByRole('switch', { name: 'Hiện nghĩa tiếng Việt' });
  await expect(viSwitch).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByTestId('shadowing-vi-subtitle')).toHaveCount(0);

  await viSwitch.click();
  await expect(viSwitch).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('shadowing-vi-subtitle')).toHaveText('Bé có thích súp lơ không?');

  await page.screenshot({
    path: 'reviews/screens/CT07/S29-vi-on-1280x800.png',
    fullPage: false,
  });

  const desktopOverflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
  }));
  expect(desktopOverflow.scrollWidth).toBeLessThanOrEqual(desktopOverflow.innerWidth);
  expect(desktopOverflow.scrollHeight).toBeLessThanOrEqual(desktopOverflow.innerHeight);

  // Mobile 390x844 check + persistence after reload
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.getByRole('switch', { name: 'Hiện nghĩa tiếng Việt' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await expect(page.getByTestId('shadowing-vi-subtitle')).toHaveText('Bé có thích súp lơ không?');
  const mobileOverflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(mobileOverflow.scrollWidth).toBeLessThanOrEqual(mobileOverflow.innerWidth);

  await page.screenshot({
    path: 'reviews/screens/CT07/S29-vi-on-390x844.png',
    fullPage: false,
  });

  // S30 offline state check
  await page.goto('/videos?state=offline');
  await expect(page.getByRole('heading', { name: 'Cần mạng để xem video' })).toBeVisible();
});
