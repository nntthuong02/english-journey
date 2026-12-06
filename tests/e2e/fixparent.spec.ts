import { expect, test, type Page } from './fixtures';

const RESPONSIVE_VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x800', width: 1280, height: 800 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '390x844', width: 390, height: 844 },
] as const;

async function passSettingsGate(page: Page) {
  await expect(page).toHaveURL(/\/parent\/gate/);
  await expect(page.getByRole('heading', { name: 'Mở Cài đặt' })).toBeVisible();
  const eqText = await page.getByLabel('Câu hỏi xác nhận mở Cài đặt').innerText();
  const eqMatch = eqText.match(/(\d+)\s*×\s*(\d+)/);
  expect(eqMatch).not.toBeNull();
  const expected = Number(eqMatch![1]) * Number(eqMatch![2]);
  for (const digit of String(expected)) {
    await page.getByRole('button', { name: digit, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Mở khoá' }).click();
}

async function assertCleanLayout(page: Page) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);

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

  return metrics;
}

test('FIXPARENT labels, Cloud Sync top layout, Tiến độ tab & responsive 1440/1280/768/390', async ({
  page,
}) => {
  for (const vp of RESPONSIVE_VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    // 1. S01 TopBarKid + Menu shows "Cài đặt" label under gear icon
    await page.goto('/map');
    await expect(page.getByRole('heading', { name: 'Bản đồ phiêu lưu' })).toBeVisible();
    const settingsBtn = page.getByRole('button', { name: 'Cài đặt' });
    await expect(settingsBtn).toBeVisible();
    await expect(settingsBtn.getByText('Cài đặt', { exact: true })).toBeVisible();
    await expect(page.getByText('Phụ huynh', { exact: true })).toHaveCount(0);

    const topLabelFontSize = await settingsBtn.locator('span').evaluate((el) => {
      return parseFloat(getComputedStyle(el).fontSize);
    });
    expect(topLabelFontSize).toBeGreaterThanOrEqual(14);
    await assertCleanLayout(page);

    if (vp.name === '1280x800' || vp.name === '390x844') {
      await page.screenshot({
        path: `reviews/screens/FIXPARENT/S01-map-${vp.name}.png`,
        fullPage: false,
      });
    }

    // 2. Click "Cài đặt" -> S09 Gate ("Mở Cài đặt") -> lands directly on S11 (/parent/settings)
    await settingsBtn.click();
    await assertCleanLayout(page);
    if (vp.name === '1280x800' || vp.name === '390x844') {
      await page.screenshot({
        path: `reviews/screens/FIXPARENT/S09-gate-${vp.name}.png`,
        fullPage: false,
      });
    }
    await passSettingsGate(page);
    await expect(page).toHaveURL(/\/parent\/settings$/);

    // 3. S11 header & tabs + Cloud Sync card is on top
    await expect(page.getByRole('heading', { level: 1, name: 'Cài đặt' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Tuỳ chỉnh' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Tiến độ' })).toBeVisible();

    const cloudHeading = page.getByRole('heading', { name: 'Đồng bộ đám mây' });
    const studyHeading = page.getByRole('heading', { name: 'Thời gian học & Giọng đọc' });
    const profilesHeading = page.getByRole('heading', { name: /Hồ sơ bé/i });
    await expect(cloudHeading).toBeVisible();
    await expect(studyHeading).toBeVisible();
    await expect(profilesHeading).toBeVisible();

    const cloudBox = await cloudHeading.boundingBox();
    const studyBox = await studyHeading.boundingBox();
    const profilesBox = await profilesHeading.boundingBox();
    expect(cloudBox).not.toBeNull();
    expect(studyBox).not.toBeNull();
    expect(profilesBox).not.toBeNull();
    expect(cloudBox!.y).toBeLessThan(studyBox!.y);
    expect(cloudBox!.y).toBeLessThan(profilesBox!.y);

    const s11Metrics = await assertCleanLayout(page);
    if (vp.name === '1280x800') {
      expect(s11Metrics.scrollHeight).toBeLessThanOrEqual(s11Metrics.innerHeight);
    }
    if (vp.name === '1280x800' || vp.name === '390x844') {
      await page.screenshot({
        path: `reviews/screens/FIXPARENT/S11-settings-${vp.name}.png`,
        fullPage: false,
      });
    }

    // 4. S10 Tiến độ tab: empty state has NO "Mở cài đặt" button
    await page.getByRole('link', { name: 'Tiến độ' }).click();
    await expect(page).toHaveURL(/\/parent$/);
    await expect(page.getByRole('heading', { name: 'Chưa có dữ liệu học tập' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Mở cài đặt' })).toHaveCount(0);
    await assertCleanLayout(page);
    if (vp.name === '1280x800' || vp.name === '390x844') {
      await page.screenshot({
        path: `reviews/screens/FIXPARENT/S10-empty-${vp.name}.png`,
        fullPage: false,
      });
    }

    // 5. S10 populated state
    await page.goto('/parent?state=populated');
    await expect(page.getByText('Phân bố từ theo 5 hộp ghi nhớ (SRS)')).toBeVisible();
    await assertCleanLayout(page);
    if (vp.name === '1280x800' || vp.name === '390x844') {
      await page.screenshot({
        path: `reviews/screens/FIXPARENT/S10-populated-${vp.name}.png`,
        fullPage: false,
      });
    }
  }
});
