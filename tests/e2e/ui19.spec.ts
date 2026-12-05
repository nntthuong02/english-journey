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
  { file: 'S19-alphabet', url: '/phonics?state=alphabet', fitInViewDesktop: true },
  { file: 'S19-cvc', url: '/phonics?state=cvc', fitInViewDesktop: true },
  { file: 'S19-digraphs', url: '/phonics?state=digraphs', fitInViewDesktop: true },
  { file: 'S19-rhyme', url: '/phonics?state=rhyme', fitInViewDesktop: true },
  { file: 'S20-hub', url: '/games?state=hub', fitInViewDesktop: true },
  { file: 'S20-memory', url: '/games?state=memory', fitInViewDesktop: true },
  { file: 'S20-bingo', url: '/games?state=bingo', fitInViewDesktop: true },
  { file: 'S20-bubble', url: '/games?state=bubble', fitInViewDesktop: true },
  { file: 'S20-ispy', url: '/games?state=ispy', fitInViewDesktop: true },
  { file: 'S20-simonsays', url: '/games?state=simonsays', fitInViewDesktop: true },
  { file: 'S21-today', url: '/missions?state=today', fitInViewDesktop: true },
  { file: 'S21-waiting', url: '/missions?state=waiting', fitInViewDesktop: true },
  { file: 'S21-done', url: '/missions?state=done', fitInViewDesktop: true },
  { file: 'S22-stage1', url: '/pet?state=stage1', fitInViewDesktop: true },
  { file: 'S22-stage2', url: '/pet?state=stage2', fitInViewDesktop: true },
  { file: 'S22-stage3', url: '/pet?state=stage3', fitInViewDesktop: true },
  { file: 'S22-feeding', url: '/pet?state=feeding', fitInViewDesktop: true },
];

for (const vp of VIEWPORTS) {
  test(`UI19 S19–S22 viewport screenshots without overflow at ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    for (const item of CAPTURES) {
      await page.goto(item.url);
      await assertCleanViewport(page, vp.width >= 1280 && item.fitInViewDesktop);
      await page.screenshot({
        path: `reviews/screens/UI19/${item.file}-${vp.name}.png`,
        fullPage: false,
      });
    }
  });
}

test('UI19 interactive checks across S19, S20, S21, S22 and extra responsive viewports', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.goto('/phonics');
  await page.getByRole('button', { name: 'Chữ B' }).click();
  await expect(page.getByText('cái cặp')).toBeVisible();

  await page.goto('/games');
  await page.getByRole('button', { name: 'Chơi Bubble Pop' }).click();
  await page.getByRole('button', { name: 'Bong bóng pen' }).click();
  await expect(page.getByText(/Đúng bong bóng rồi/i)).toBeVisible();

  await page.goto('/missions');
  await page.getByRole('button', { name: 'Bé đã làm xong!' }).click();
  await expect(page.getByText('Chờ phụ huynh xác nhận')).toBeVisible();
  await page.getByRole('button', { name: 'Phụ huynh xác nhận' }).click();
  await expect(page.getByText(/Bố mẹ đã xác nhận nhiệm vụ hôm nay/i)).toBeVisible();

  await page.goto('/pet');
  await page.getByRole('button', { name: /Cho ăn trái cây/i }).click();
  await expect(page.getByRole('img', { name: 'Bé rùa thám hiểm cấp 2' })).toBeVisible();

  for (const vp of [
    { width: 1440, height: 900 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize(vp);
    for (const url of ['/phonics', '/games', '/missions', '/pet']) {
      await page.goto(url);
      await assertCleanViewport(page, false);
    }
  }
});
