import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { expect, passGuestLoginIfShown, test } from './fixtures';

const SCREEN_DIR = resolve(process.cwd(), 'reviews/screens/UNLOCK');

test('UNLOCK: S01 all 24 islands open, S02 all 6 stations open, L1-L7 Vietnamese switcher, IOE unlocked', async ({
  page,
}) => {
  mkdirSync(SCREEN_DIR, { recursive: true });
  await page.setViewportSize({ width: 1280, height: 800 });

  // S00 -> create profile -> S01
  await page.goto('/');
  await passGuestLoginIfShown(page);
  await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
  await page.getByLabel('Tên của bé').fill('Bé An');
  await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();

  await expect(page.getByRole('heading', { name: 'Bản đồ phiêu lưu' })).toBeVisible();
  const islandButtons = page.getByLabel('Danh sách 24 đảo chủ đề').locator('button');
  await expect(islandButtons).toHaveCount(24);
  for (let i = 0; i < 24; i += 1) {
    await expect(islandButtons.nth(i)).toBeEnabled();
  }

  // Capture S01 at 1280x800
  const s01Path = resolve(SCREEN_DIR, 'S01.png');
  mkdirSync(dirname(s01Path), { recursive: true });
  await page.screenshot({ path: s01Path, fullPage: false });

  // Jump directly to an arbitrary later island (t10) without finishing t01..t09
  await page.getByRole('button', { name: /Pets & farm animals/i }).click();
  await expect(page.getByRole('heading', { name: 'Pets & farm animals' })).toBeVisible();

  const stationButtons = page.getByLabel('Lộ trình 6 trạm của đảo').locator('button');
  await expect(stationButtons).toHaveCount(6);
  for (let i = 0; i < 6; i += 1) {
    await expect(stationButtons.nth(i)).toBeEnabled();
  }

  // Capture S02 at 1280x800
  await page.screenshot({ path: resolve(SCREEN_DIR, 'S02.png'), fullPage: false });

  // Click directly into Fill letters (station 3) without finishing Flashcards or Listen & pick
  await page.getByRole('button', { name: /Fill letters/i }).click();
  const levelNav = page.getByRole('navigation', { name: 'Chọn dạng bài tập' });
  await expect(levelNav).toBeVisible();
  await expect(levelNav.getByRole('button', { name: 'Nghe & chọn' })).toBeVisible();
  await expect(levelNav.getByRole('button', { name: 'Điền 1 chữ' })).toBeVisible();
  await expect(levelNav.getByRole('button', { name: 'Nối hình' })).toBeVisible();
  await expect(levelNav.getByRole('button', { name: 'Nghe & viết' })).toBeVisible();

  // Switch to Nối hình (L5)
  await levelNav.getByRole('button', { name: 'Nối hình' }).click();
  await expect(page).toHaveURL(/type=match&level=L5/);
  await expect(page.getByRole('navigation', { name: 'Chọn dạng bài tập' })).toBeVisible();

  // IOE S23 opens directly without 70% lock
  await page.goto('/ioe');
  await expect(page.getByRole('heading', { name: /Sẵn sàng chinh phục IOE Lớp 1!/i })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Luyện ngay' })).toBeVisible();
});
