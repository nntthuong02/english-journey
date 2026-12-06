import { expect, test, type Page } from './fixtures';

const VIEWPORTS = [
  { name: '1280x800', width: 1280, height: 800 },
  { name: '390x844', width: 390, height: 844 },
] as const;

async function assertCleanViewport(page: Page, expectFitDesktop: boolean) {
  const fontsReady = await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('700 20px "Andika"'),
      document.fonts.load('800 36px "Baloo 2"'),
      document.fonts.load('700 20px "Nunito"'),
    ]);
    await document.fonts.ready;
    return {
      andika: document.fonts.check('700 20px "Andika"'),
      baloo: document.fonts.check('800 36px "Baloo 2"'),
      nunito: document.fonts.check('700 20px "Nunito"'),
    };
  });
  expect(fontsReady.andika).toBe(true);
  expect(fontsReady.baloo).toBe(true);
  expect(fontsReady.nunito).toBe(true);

  const overflow = await page.evaluate(() => {
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
    if (dialog) {
      const card = dialog.firstElementChild as HTMLElement | null;
      const rect = (card ?? dialog).getBoundingClientRect();
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        scrollHeight: Math.ceil(rect.bottom),
        innerHeight: window.innerHeight,
      };
    }
    return {
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
    };
  });
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
  if (expectFitDesktop) {
    expect(overflow.scrollHeight).toBeLessThanOrEqual(overflow.innerHeight);
  }

  await expect
    .poll(async () => {
      return page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll('img'));
        return imgs
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.getAttribute('src'));
      });
    })
    .toEqual([]);
}

const CAPTURES: Array<{ file: string; url: string; fitInViewDesktop: boolean }> = [
  { file: 'S01-quick-menu', url: '/map', fitInViewDesktop: false },
  { file: 'S01-menu-modal', url: '/map?state=menu', fitInViewDesktop: true },
  { file: 'S29-watch', url: '/video/v_t01_hello_song?state=watch', fitInViewDesktop: true },
  { file: 'S29-repeat', url: '/video/v_t01_hello_song?state=repeat', fitInViewDesktop: true },
  { file: 'S29-speak-along', url: '/video/v_t01_hello_song?state=speak-along', fitInViewDesktop: true },
  { file: 'S29-dub', url: '/video/v_t01_hello_song?state=dub', fitInViewDesktop: true },
  {
    file: 'S29-embed-blocked',
    url: '/video/v_t01_hello_song?state=embed-blocked',
    fitInViewDesktop: true,
  },
  { file: 'S29-offline', url: '/video/v_t01_hello_song?state=offline', fitInViewDesktop: true },
  { file: 'S30-library', url: '/videos', fitInViewDesktop: true },
  { file: 'S30-empty', url: '/videos?state=empty', fitInViewDesktop: true },
  { file: 'S31-paste', url: '/parent/videos/new?state=paste', fitInViewDesktop: true },
  { file: 'S31-mark', url: '/parent/videos/new?state=mark', fitInViewDesktop: true },
  { file: 'S31-saved', url: '/parent/videos/new?state=saved', fitInViewDesktop: true },
  { file: 'S32-level1', url: '/show-and-tell/sat_my_pet?state=level1', fitInViewDesktop: true },
  { file: 'S32-level2', url: '/show-and-tell/sat_my_pet?state=level2', fitInViewDesktop: true },
  { file: 'S32-level3', url: '/show-and-tell/sat_my_pet?state=level3', fitInViewDesktop: true },
  {
    file: 'S32-teleprompter',
    url: '/show-and-tell/sat_my_pet?state=teleprompter',
    fitInViewDesktop: true,
  },
  { file: 'S32-recording', url: '/show-and-tell/sat_my_pet?state=recording', fitInViewDesktop: true },
  { file: 'S32-rate', url: '/show-and-tell/sat_my_pet?state=rate', fitInViewDesktop: true },
  { file: 'S33-stage', url: '/stage', fitInViewDesktop: true },
  { file: 'S33-empty', url: '/stage?state=empty', fitInViewDesktop: true },
];

async function passParentGate(page: Page) {
  const eqText = await page.getByLabel('Câu hỏi xác nhận mở Cài đặt').innerText();
  const eqMatch = eqText.match(/(\d+)\s*×\s*(\d+)/);
  expect(eqMatch).not.toBeNull();
  const expected = Number(eqMatch![1]) * Number(eqMatch![2]);
  for (const digit of String(expected)) {
    await page.getByRole('button', { name: digit, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Mở khoá' }).click();
}

for (const vp of VIEWPORTS) {
  test(`UI29 S01 menu & S29–S33 viewport screenshots without overflow at ${vp.name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    let gatePassed = false;
    for (const item of CAPTURES) {
      if (item.url.startsWith('/parent') && !gatePassed) {
        await page.goto('/parent/gate');
        await passParentGate(page);
        await expect(page).toHaveURL(/\/parent\/settings$/);
        gatePassed = true;
      }
      await page.goto(item.url);
      await assertCleanViewport(page, vp.width >= 1280 && item.fitInViewDesktop);
      await page.screenshot({
        path: `reviews/screens/UI29/${item.file}-${vp.name}.png`,
        fullPage: false,
      });
    }
  });
}

test('UI29 interactive flows and extra viewports (1440x900, 768x1024)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  // S01 quick menu -> S30 Video Library -> S29 Shadowing Player
  await page.goto('/map');
  await page.getByRole('button', { name: 'Mở menu tất cả khu học tập' }).first().click();
  await expect(page.getByRole('dialog', { name: 'Khám phá mọi khu học tập' })).toBeVisible();
  await page.getByRole('button', { name: /Video Thư viện Shadowing/i }).click();
  await expect(page).toHaveURL(/\/videos$/);

  await page.getByRole('button', { name: 'Xem & Shadow' }).first().click();
  await expect(page).toHaveURL(/\/video\//);
  await page.getByRole('tab', { name: /3 Nói cùng/i }).click();
  await page.getByRole('button', { name: 'Lượt 3: Ẩn chữ' }).click();
  await expect(page.getByLabel('Phụ đề đang ẩn')).toBeVisible();

  // S31 Parent add video (must pass Parent Gate first)
  await page.goto('/parent/videos/new');
  await expect(page).toHaveURL(/\/parent\/gate/);
  await passParentGate(page);
  await expect(page).toHaveURL(/\/parent\/videos\/new$/);
  await page.getByLabel('Link YouTube').fill('https://youtu.be/abcDEF12345');
  await page.getByRole('button', { name: 'Kiểm tra link' }).click();
  await page.getByRole('button', { name: 'Lưu video cho bé' }).click();
  await expect(page.getByText(/Đã lưu video cho bé!/i)).toBeVisible();

  // S32 Show & Tell -> S33 Stage
  await page.goto('/show-and-tell/sat_my_pet?state=level1');
  await page.getByRole('button', { name: 'rabbit' }).click();
  await expect(page.getByText('My pet is a rabbit.')).toBeVisible();
  await page.getByRole('button', { name: 'Chấm 3 sao' }).click();
  await page.getByRole('button', { name: 'Xem Sân khấu' }).click();
  await expect(page).toHaveURL(/\/stage$/);
  await page.getByRole('button', { name: 'Tải về gửi gia đình' }).click();
  await expect(page.getByText(/Đã chuẩn bị tệp/i)).toBeVisible();

  for (const vp of [
    { width: 1440, height: 900 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize(vp);
    let gateUnlocked = false;
    for (const url of [
      '/video/v_t01_hello_song?state=repeat',
      '/videos',
      '/parent/videos/new',
      '/show-and-tell/sat_my_pet?state=teleprompter',
      '/stage',
    ]) {
      if (url.startsWith('/parent') && !gateUnlocked) {
        await page.goto('/parent/gate');
        await passParentGate(page);
        await expect(page).toHaveURL(/\/parent\/settings$/);
        gateUnlocked = true;
      }
      await page.goto(url);
      await assertCleanViewport(page, false);
    }
  }
});
