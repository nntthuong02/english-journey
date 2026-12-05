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

  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
  }));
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
  { file: 'S23-unlocked', url: '/ioe?state=unlocked', fitInViewDesktop: true },
  { file: 'S23-progress', url: '/ioe?state=progress', fitInViewDesktop: true },
  { file: 'S24-Q1', url: '/ioe/practice?type=Q1', fitInViewDesktop: true },
  { file: 'S24-Q2', url: '/ioe/practice?type=Q2', fitInViewDesktop: true },
  { file: 'S24-Q3', url: '/ioe/practice?type=Q3', fitInViewDesktop: true },
  { file: 'S24-Q4', url: '/ioe/practice?type=Q4', fitInViewDesktop: true },
  { file: 'S24-Q5', url: '/ioe/practice?type=Q5', fitInViewDesktop: true },
  { file: 'S24-Q6', url: '/ioe/practice?type=Q6&state=wrong', fitInViewDesktop: true },
  { file: 'S24-Q7', url: '/ioe/practice?type=Q7', fitInViewDesktop: true },
  { file: 'S24-Q8', url: '/ioe/practice?type=Q8', fitInViewDesktop: true },
  { file: 'S24-Q9', url: '/ioe/practice?type=Q9', fitInViewDesktop: true },
  { file: 'S24-Q10', url: '/ioe/practice?type=Q10', fitInViewDesktop: true },
  { file: 'S24-Q11', url: '/ioe/practice?type=Q11&state=correct', fitInViewDesktop: true },
  { file: 'S25-exam', url: '/ioe/exam/level-1', fitInViewDesktop: true },
  { file: 'S25-timeout', url: '/ioe/exam/level-1?state=timeout', fitInViewDesktop: true },
  { file: 'S26-result-good', url: '/ioe/exam/level-1/result?state=good', fitInViewDesktop: true },
  { file: 'S26-result-weak', url: '/ioe/exam/level-1/result?state=needs-work', fitInViewDesktop: true },
  { file: 'S27-mistakes', url: '/ioe/mistakes?state=has-mistakes', fitInViewDesktop: true },
  { file: 'S27-empty', url: '/ioe/mistakes?state=empty', fitInViewDesktop: true },
  { file: 'S28-drag', url: '/ioe/keyboard?state=drag', fitInViewDesktop: true },
  { file: 'S28-type', url: '/ioe/keyboard?state=type', fitInViewDesktop: true },
  { file: 'S28-speaker', url: '/ioe/keyboard?state=speaker', fitInViewDesktop: true },
];

for (const vp of VIEWPORTS) {
  test(`UI23 S23–S28 viewport screenshots without overflow at ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    for (const item of CAPTURES) {
      await page.goto(item.url);
      await assertCleanViewport(page, vp.width >= 1280 && item.fitInViewDesktop);
      await page.screenshot({
        path: `reviews/screens/UI23/${item.file}-${vp.name}.png`,
        fullPage: false,
      });
    }
  });
}

test('UI23 interactive flows and extra viewports (1440x900, 768x1024)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.goto('/ioe');
  await expect(page.getByRole('heading', { name: /Sẵn sàng chinh phục IOE Lớp 1!/i })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Luyện ngay' })).toBeVisible();

  await page.goto('/ioe/practice?type=Q6');
  await page.getByRole('button', { name: /^[A-D]\s+is$/i }).click();
  await expect(page.getByRole('button', { name: 'Kiểm tra' })).toHaveCount(0);
  await expect(page.getByText(/Chính xác!/i)).toBeVisible();

  await page.goto('/ioe/exam/level-1');
  await page.getByRole('button', { name: 'Nộp bài' }).click();
  await page.getByRole('button', { name: 'Chấm điểm ngay' }).click();
  await expect(page.getByRole('heading', { name: '5 kỹ năng cần luyện thêm' })).toBeVisible();

  await page.goto('/ioe/keyboard?state=type');
  await expect(page.getByRole('group', { name: 'Bàn phím QWERTY' })).toBeVisible();
  await page.keyboard.press('p');
  await expect(page.getByRole('button', { name: 'Chữ đã gõ P' })).toBeVisible();

  for (const vp of [
    { width: 1440, height: 900 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize(vp);
    for (const url of [
      '/ioe?state=unlocked',
      '/ioe/practice?type=Q1',
      '/ioe/exam/level-1',
      '/ioe/exam/level-1/result?state=good',
      '/ioe/mistakes?state=has-mistakes',
      '/ioe/keyboard?state=type',
    ]) {
      await page.goto(url);
      await assertCleanViewport(page, false);
    }
  }
});
