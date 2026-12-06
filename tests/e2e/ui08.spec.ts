import { expect, passGuestLoginIfShown, test, type Page } from './fixtures';

const VIEWPORTS = [
  { name: '1280x800', width: 1280, height: 800 },
  { name: '390x844', width: 390, height: 844 },
] as const;

async function assertCleanViewport(page: Page, expectPrimaryInView: boolean) {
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

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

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

  if (expectPrimaryInView) {
    const layoutMetrics = await page.evaluate(() => {
      const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
      if (dialog) {
        const card = dialog.firstElementChild as HTMLElement | null;
        const rect = (card ?? dialog).getBoundingClientRect();
        return {
          scrollHeight: Math.ceil(rect.bottom),
          innerHeight: window.innerHeight,
        };
      }
      return {
        scrollHeight: document.documentElement.scrollHeight,
        innerHeight: window.innerHeight,
      };
    });
    expect(layoutMetrics.scrollHeight).toBeLessThanOrEqual(layoutMetrics.innerHeight);
  }
}

const CAPTURES: Array<{ file: string; url: string; fitInViewDesktop?: boolean }> = [
  { file: 'S08-partial', url: '/stickers?state=partial', fitInViewDesktop: false },
  { file: 'S08-empty', url: '/stickers?state=empty', fitInViewDesktop: false },
  { file: 'S09-default', url: '/parent/gate?state=default', fitInViewDesktop: true },
  { file: 'S09-wrong', url: '/parent/gate?state=wrong', fitInViewDesktop: true },
  { file: 'S10-populated', url: '/parent?state=populated', fitInViewDesktop: false },
  { file: 'S10-empty', url: '/parent?state=empty', fitInViewDesktop: true },
  { file: 'S11-default', url: '/parent/settings?state=saved', fitInViewDesktop: true },
  {
    file: 'S11-confirm-delete',
    url: '/parent/settings?state=confirm-delete',
    fitInViewDesktop: true,
  },
  { file: 'S12-break-overlay', url: '/map?overlay=s12', fitInViewDesktop: true },
];

async function passParentGate(page: Page) {
  await page.goto('/parent/gate');
  const eqText = await page.getByLabel('Câu hỏi xác nhận mở Cài đặt').innerText();
  const eqMatch = eqText.match(/(\d+)\s*×\s*(\d+)/);
  expect(eqMatch).not.toBeNull();
  const expected = Number(eqMatch![1]) * Number(eqMatch![2]);
  for (const digit of String(expected)) {
    await page.getByRole('button', { name: digit, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Mở khoá' }).click();
  await expect(page).toHaveURL(/\/parent\/settings$/);
}

for (const vp of VIEWPORTS) {
  test(`UI08 S08–S12 + S01 t09–t24 SVG islands screenshots at ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // Capture S01 scrolled to SVG islands t09–t24
    await page.goto('/map');
    await expect(page.getByRole('heading', { name: 'Bản đồ phiêu lưu' })).toBeVisible();
    await expect(page.getByRole('img', { name: 'Toys' })).toBeVisible();
    await expect(page.getByText('T09', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: /Toys/i }).scrollIntoViewIfNeeded();
    await page.waitForTimeout(80);
    await assertCleanViewport(page, false);
    await page.screenshot({
      path: `reviews/screens/UI08/S01-islands-t09-t24-${vp.name}.png`,
      fullPage: false,
    });

    if (vp.width >= 1280) {
      await page.getByRole('button', { name: /Little words/i }).scrollIntoViewIfNeeded();
      await page.waitForTimeout(80);
      await page.screenshot({
        path: `reviews/screens/UI08/S01-islands-t17-t24-${vp.name}.png`,
        fullPage: false,
      });
    }

    let gatePassed = false;
    for (const item of CAPTURES) {
      if (item.url.startsWith('/parent') && item.url !== '/parent/gate' && !gatePassed) {
        await passParentGate(page);
        gatePassed = true;
      }
      await page.goto(item.url);
      await assertCleanViewport(page, vp.width >= 1280 && Boolean(item.fitInViewDesktop));
      await page.screenshot({
        path: `reviews/screens/UI08/${item.file}-${vp.name}.png`,
        fullPage: false,
      });
    }
  });
}

test('UI08 Parent Overview 1440x900 desktop viewport screenshot', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await passParentGate(page);
  await page.goto('/parent?state=populated');
  await assertCleanViewport(page, true);
  await page.screenshot({
    path: 'reviews/screens/UI08/S10-populated-1440x900.png',
    fullPage: false,
  });
});

test('UI08 interactive flow: S09 gate -> S10 -> S11 settings & 2-step wipe -> S12 overlay', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  // Create a profile first so S11 has real Dexie data
  await page.goto('/');
  await passGuestLoginIfShown(page);
  await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
  await page.getByLabel('Tên của bé').fill('Bé An');
  await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
  await expect(page).toHaveURL(/\/map$/);

  // Open S08 sticker album from TopBarKid
  await page.getByRole('button', { name: 'Sổ sticker' }).click();
  await expect(page).toHaveURL(/\/stickers$/);
  await expect(page.getByRole('heading', { name: 'Bộ sưu tập sticker đảo' })).toBeVisible();
  await page.getByRole('button', { name: /Quay lại từ Sticker Album/i }).click();
  await expect(page).toHaveURL(/\/map$/);

  // Open S09 Parent Gate from TopBarKid -> lands directly on S11 Settings
  await page.getByRole('button', { name: 'Cài đặt' }).click();
  await expect(page).toHaveURL(/\/parent\/gate$/);
  const eqText = await page.getByLabel('Câu hỏi xác nhận mở Cài đặt').innerText();
  const eqMatch = eqText.match(/(\d+)\s*×\s*(\d+)/);
  expect(eqMatch).not.toBeNull();
  const expected = Number(eqMatch![1]) * Number(eqMatch![2]);

  for (const digit of String(expected - 1)) {
    await page.getByRole('button', { name: digit, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Mở khoá' }).click();
  await expect(page.getByText(/Chưa đúng rồi/i)).toBeVisible();

  await page.getByRole('button', { name: 'Xoá hết' }).click();
  for (const digit of String(expected)) {
    await page.getByRole('button', { name: digit, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Mở khoá' }).click();
  await expect(page).toHaveURL(/\/parent\/settings$/);
  await expect(page.getByRole('heading', { name: 'Đồng bộ đám mây' })).toBeVisible();

  // Check Tiến độ tab (S10) has no redundant "Mở cài đặt" button, then return to Tuỳ chỉnh (S11)
  await page.getByRole('link', { name: 'Tiến độ' }).click();
  await expect(page).toHaveURL(/\/parent$/);
  await expect(page.getByRole('button', { name: 'Mở cài đặt' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Tuỳ chỉnh' }).click();
  await expect(page).toHaveURL(/\/parent\/settings$/);
  await page.getByRole('button', { name: '15 phút' }).click();
  await expect(page.getByText(/Đã lưu cài đặt/i)).toBeVisible();

  // Open S12 overlay and verify updated 15 phút badge
  await page.getByRole('button', { name: 'Xem thử màn nhắc nghỉ' }).click();
  await expect(page.getByRole('heading', { name: 'Time for a break!' })).toBeVisible();
  await expect(page.getByText('Đã học 15 phút')).toBeVisible();
  await page.getByRole('button', { name: 'Đã nghỉ xong, học tiếp' }).click();
  await expect(page.getByRole('heading', { name: 'Time for a break!' })).toHaveCount(0);

  // 2-step data wipe
  await page.getByRole('button', { name: 'Xoá toàn bộ dữ liệu' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Xác nhận xoá vĩnh viễn' }).click();
  await expect(page.getByText(/Đã xoá toàn bộ dữ liệu/i)).toBeVisible();
});
