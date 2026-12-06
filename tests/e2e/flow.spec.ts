import { expect, passGuestLoginIfShown, test, type Page } from './fixtures';

const VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x800', width: 1280, height: 800 },
  { name: '390x844', width: 390, height: 844 },
] as const;

async function assertCleanLayout(page: Page) {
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

  await page.evaluate(async () => {
    const step = Math.max(300, Math.floor(window.innerHeight * 0.7));
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
    window.scrollTo(0, 0);
  });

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

test('E2E flow: tạo hồ sơ (S00) -> bản đồ 24 đảo cuộn được (S01) -> lộ trình đảo (S02) -> quay lại', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await passGuestLoginIfShown(page);

  // S00 Empty -> Create profile
  await expect(page.getByRole('heading', { name: /Choose your explorer!/i })).toBeVisible();
  await assertCleanLayout(page);
  await page.screenshot({ path: 'reviews/screens/FE06R2/S00-empty-1280x800.png' });

  await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
  await expect(page.getByRole('heading', { name: /Make your explorer/i })).toBeVisible();
  await page.getByRole('button', { name: 'Rùa con thám hiểm' }).click();
  await page.getByLabel('Tên của bé').fill('Bé Na');
  await page.screenshot({ path: 'reviews/screens/FE06R2/S00-create-1280x800.png' });

  await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();

  // S01 Map with all 24 islands
  await expect(page).toHaveURL(/\/map$/);
  await expect(page.getByRole('heading', { name: 'Bản đồ phiêu lưu' })).toBeVisible();
  await expect(page.getByText('Bé Na')).toBeVisible();

  const islandButtons = page.getByLabel('Danh sách 24 đảo chủ đề').locator('button');
  await expect(islandButtons).toHaveCount(24);
  await expect(page.getByRole('button', { name: /Little words/i })).toBeEnabled();

  // Verify S01 scrolls down to island 24
  const isScrollable = await page.evaluate(
    () => document.documentElement.scrollHeight > window.innerHeight,
  );
  expect(isScrollable).toBe(true);
  await page.getByRole('button', { name: /Little words/i }).scrollIntoViewIfNeeded();
  await expect(page.getByRole('button', { name: /Little words/i })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));

  // Navigate to S02 (t01)
  await page.getByRole('button', { name: /Greetings & me/i }).click();
  await expect(page).toHaveURL(/\/topic\/t01$/);
  await expect(page.getByRole('heading', { name: 'Greetings & me' })).toBeVisible();

  // S02: single label pill, no Done/Locked/Today text, back button works
  await expect(page.getByRole('button', { name: /Flashcards/i })).toBeEnabled();
  await expect(page.getByRole('button', { name: /Listen & pick/i })).toBeEnabled();
  await expect(page.getByText(/^Done$/i)).toHaveCount(0);
  await expect(page.getByText(/^Locked$/i)).toHaveCount(0);
  await expect(page.getByText(/^Today$/i)).toHaveCount(0);

  await page.getByRole('button', { name: /Quay lại từ Greetings & me/i }).click();
  await expect(page).toHaveURL(/\/map$/);

  // Return to S00 -> profile persisted in Dexie (Default state)
  await page.getByRole('link', { name: 'Đổi hồ sơ' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: /Who is exploring today\?/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /Chọn hồ sơ Bé Na/i })).toBeVisible();
});

for (const vp of VIEWPORTS) {
  test(`captures S00, S01, S02 responsive screenshots without overflow at ${vp.name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/');
    await passGuestLoginIfShown(page);

    // Create two profiles with distinct avatars so S00 Default state can be captured cleanly
    await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
    await page.getByLabel('Tên của bé').fill('Bin');
    await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
    await expect(page).toHaveURL(/\/map$/);

    await page.getByRole('link', { name: 'Đổi hồ sơ' }).click();
    await page.getByRole('button', { name: 'Thêm hồ sơ' }).click();
    await page.getByRole('button', { name: 'Rùa con thám hiểm' }).click();
    await page.getByLabel('Tên của bé').fill('Na');
    await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
    await expect(page).toHaveURL(/\/map$/);

    // Capture S00 Default (viewport)
    await page.getByRole('link', { name: 'Đổi hồ sơ' }).click();
    await expect(page.getByRole('heading', { name: /Who is exploring today\?/i })).toBeVisible();
    await assertCleanLayout(page);
    await page.screenshot({ path: `reviews/screens/FE06R2/S00-${vp.name}.png` });

    // Continue -> S01
    await page.getByRole('button', { name: 'Bắt đầu' }).click();
    await expect(page).toHaveURL(/\/map$/);
    await assertCleanLayout(page);

    // Verify S01 island image size, visible dotted connectors, and fixed bottom action bar not covering labels
    const s01Metrics = await page.evaluate((viewportHeight) => {
      const firstIslandImg = document.querySelector<HTMLImageElement>(
        'section[aria-label="Danh sách 24 đảo chủ đề"] button img[alt="Greetings & me"]',
      );
      const imgRect = firstIslandImg?.getBoundingClientRect();
      const visibleConnectors = Array.from(
        document.querySelectorAll<SVGElement>('[data-testid="island-connector"]'),
      ).filter((el) => getComputedStyle(el).display !== 'none');

      const nav = document.querySelector<HTMLElement>('nav[aria-label="Hành động nhanh"]');
      const navRect = nav?.getBoundingClientRect();

      const islandButtons = Array.from(
        document.querySelectorAll<HTMLButtonElement>(
          'section[aria-label="Danh sách 24 đảo chủ đề"] ol > li button',
        ),
      );
      const initialRows = viewportHeight >= 800 && window.innerWidth >= 1024 ? 8 : 2;
      const overlappingInitial = islandButtons.slice(0, initialRows).filter((btn) => {
        if (!navRect) return false;
        const r = btn.getBoundingClientRect();
        return r.bottom > navRect.top;
      });

      return {
        imgWidth: imgRect?.width ?? 0,
        imgHeight: imgRect?.height ?? 0,
        visibleConnectorCount: visibleConnectors.length,
        navTop: navRect?.top ?? -1,
        navBottom: navRect?.bottom ?? -1,
        overlappingCount: overlappingInitial.length,
      };
    }, vp.height);

    if (vp.width >= 768) {
      expect(s01Metrics.imgWidth).toBeGreaterThanOrEqual(140);
      expect(s01Metrics.imgWidth).toBeLessThanOrEqual(180);
    } else {
      expect(s01Metrics.imgWidth).toBeGreaterThanOrEqual(105);
      expect(s01Metrics.imgWidth).toBeLessThanOrEqual(120);
    }
    expect(s01Metrics.visibleConnectorCount).toBeGreaterThan(0);
    expect(s01Metrics.navTop).toBeGreaterThan(0);
    expect(s01Metrics.navBottom).toBeLessThanOrEqual(vp.height);
    expect(s01Metrics.overlappingCount).toBe(0);

    await page.screenshot({ path: `reviews/screens/FE06R2/S01-${vp.name}.png` });

    // Scroll to bottom and verify last island labels sit cleanly above fixed bottom bar
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(100);
    const bottomClear = await page.evaluate(() => {
      const nav = document.querySelector<HTMLElement>('nav[aria-label="Hành động nhanh"]');
      const navRect = nav?.getBoundingClientRect();
      const buttons = document.querySelectorAll<HTMLButtonElement>(
        'section[aria-label="Danh sách 24 đảo chủ đề"] ol > li button',
      );
      const lastBtn = buttons[buttons.length - 1];
      const lastRect = lastBtn?.getBoundingClientRect();
      return {
        lastBottom: lastRect?.bottom ?? 0,
        navTop: navRect?.top ?? 0,
      };
    });
    expect(bottomClear.lastBottom).toBeLessThanOrEqual(bottomClear.navTop);
    if (vp.name !== '1440x900') {
      await page.screenshot({ path: `reviews/screens/FE06R2/S01-bottom-${vp.name}.png` });
    }
    await page.evaluate(() => window.scrollTo(0, 0));

    // Open island t01 -> S02
    await page.getByRole('button', { name: /Greetings & me/i }).click();
    await expect(page).toHaveURL(/\/topic\/t01$/);
    await assertCleanLayout(page);

    // S02: single header (no duplicated title) and station icon >= 56px
    await expect(page.getByText('Greetings & me', { exact: true })).toHaveCount(1);
    const minStationIconWidth = await page.evaluate(() => {
      const imgs = Array.from(
        document.querySelectorAll<HTMLImageElement>(
          'section[aria-label="Lộ trình 6 trạm của đảo"] button img',
        ),
      );
      return Math.min(...imgs.map((img) => img.getBoundingClientRect().width));
    });
    expect(minStationIconWidth).toBeGreaterThanOrEqual(56);

    await page.screenshot({ path: `reviews/screens/FE06R2/S02-${vp.name}.png` });
  });
}
