import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from './fixtures';

const SCREEN_DIR = resolve(process.cwd(), 'reviews/screens/FB02');

const VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x800', width: 1280, height: 800 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '390x844', width: 390, height: 844 },
] as const;

async function assertNoOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
}

test('FB02 login gate -> guest mode -> S00 -> sessionStorage memory -> S11 guest reminder & responsive 1440/1280/768/390', async ({
  page,
}) => {
  mkdirSync(SCREEN_DIR, { recursive: true });
  await page.addInitScript(() => {
    window.__KIDDO_CLOUD_MOCK__ = { configured: true };
  });

  // Check responsive layout across 1440/1280/768/390 and capture 1280 & 390 screenshots
  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: 'Đăng nhập để lưu tiến trình học của bé' }),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Đăng nhập bằng Google' })).toBeEnabled();
    await expect(
      page.getByText(
        'Nếu không đăng nhập, tiến trình học chỉ lưu trên máy này và sẽ mất khi xoá dữ liệu trình duyệt hoặc đổi máy.',
      ),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Vào chế độ khách' })).toBeVisible();
    await assertNoOverflow(page);

    if (vp.name === '1280x800' || vp.name === '390x844') {
      await page.screenshot({
        path: resolve(SCREEN_DIR, `S00-login-${vp.name}.png`),
        fullPage: false,
      });
    }
  }

  // Click "Vào chế độ khách" -> enters S00 profile select
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole('button', { name: 'Vào chế độ khách' }).click();
  await expect(page.getByRole('heading', { name: /Choose your explorer!/i })).toBeVisible();

  // Reloading / in the same session keeps guest choice (does not ask again)
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Choose your explorer!/i })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vào chế độ khách' })).toHaveCount(0);

  // Create profile -> S01 Map shows subtle "Chưa đồng bộ" badge in top bar
  await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
  await page.getByLabel('Tên của bé').fill('Bin');
  await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
  await expect(page).toHaveURL(/\/map$/);
  await expect(page.getByText('Chưa đồng bộ')).toBeVisible();
  await assertNoOverflow(page);
  await page.screenshot({
    path: resolve(SCREEN_DIR, 'S01-map-1280x800.png'),
    fullPage: false,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await assertNoOverflow(page);
  await page.screenshot({
    path: resolve(SCREEN_DIR, 'S01-map-390x844.png'),
    fullPage: false,
  });
  await page.setViewportSize({ width: 1280, height: 800 });

  // S11 Settings Cloud Sync card reminds guest to sign in
  await page.getByRole('button', { name: 'Cài đặt' }).click();
  const eqText = await page.getByLabel('Câu hỏi xác nhận mở Cài đặt').innerText();
  const eqMatch = eqText.match(/(\d+)\s*×\s*(\d+)/);
  expect(eqMatch).not.toBeNull();
  const expected = Number(eqMatch![1]) * Number(eqMatch![2]);
  for (const d of String(expected)) {
    await page.getByRole('button', { name: d, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Mở khoá' }).click();
  await expect(page).toHaveURL(/\/parent\/settings$/);
  await expect(page.getByText(/Đang dùng chế độ khách:/i)).toBeVisible();

  await page.screenshot({
    path: resolve(SCREEN_DIR, 'S11-guest-1280x800.png'),
    fullPage: false,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await assertNoOverflow(page);
  await page.screenshot({
    path: resolve(SCREEN_DIR, 'S11-guest-390x844.png'),
    fullPage: false,
  });
});

test('FB02 offline login screen disables Google with notice and still allows Guest mode', async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    window.__KIDDO_CLOUD_MOCK__ = { configured: true };
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const googleBtn = page.getByRole('button', { name: /Đăng nhập bằng Google/i });
  await expect(googleBtn).toBeEnabled();

  await context.setOffline(true);
  await expect(googleBtn).toBeDisabled();
  await expect(page.getByText('Cần mạng để đăng nhập')).toBeVisible();

  await page.getByRole('button', { name: 'Vào chế độ khách' }).click();
  await expect(page.getByRole('heading', { name: /Choose your explorer!/i })).toBeVisible();
});

test('FB02 bypasses login screen when Firebase is disabled', async ({ page }) => {
  await page.addInitScript(() => {
    window.__KIDDO_CLOUD_MOCK__ = { configured: false };
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /Choose your explorer!/i })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vào chế độ khách' })).toHaveCount(0);
});
