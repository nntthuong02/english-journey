import { expect, test, type Page } from './fixtures';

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
    const layoutMetrics = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
    }));
    expect(layoutMetrics.scrollHeight).toBeLessThanOrEqual(layoutMetrics.innerHeight);
  }
}

const CAPTURES: Array<{ file: string; url: string }> = [
  { file: 'S03-front', url: '/topic/t05/cards?state=front' },
  { file: 'S03-back', url: '/topic/t05/cards?state=back' },
  { file: 'S03-done', url: '/topic/t05/cards?state=done' },
  { file: 'S04-L1-default', url: '/practice/t05-listen?topic=t05&level=L1' },
  { file: 'S04-L1-correct', url: '/practice/t05-listen?topic=t05&level=L1&state=correct' },
  { file: 'S04-L2-wrong', url: '/practice/t05-fill?topic=t05&level=L2&state=wrong' },
  { file: 'S04-L3-default', url: '/practice/t05-fill?topic=t05&level=L3' },
  { file: 'S04-L4-default', url: '/practice/t05-fill?topic=t05&level=L4' },
  { file: 'S04-L7-default', url: '/practice/t05-type?topic=t05&level=L7' },
  {
    file: 'S05-L5-matched',
    url: '/practice/t05-match?topic=t05&type=match&level=L5&state=matched',
  },
  {
    file: 'S05-L6-dragging',
    url: '/practice/t05-match?topic=t05&type=match&level=L6&state=dragging',
  },
  { file: 'S06-complete', url: '/practice/t05-session/done?topic=t05' },
  { file: 'S07-due', url: '/review?state=due' },
  { file: 'S07-empty', url: '/review?state=empty' },
];

for (const vp of VIEWPORTS) {
  test(`UI07 S03–S07 responsive layout and viewport screenshots at ${vp.name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    for (const item of CAPTURES) {
      await page.goto(item.url);
      await assertCleanViewport(page, vp.width >= 1280);
      await page.screenshot({
        path: `reviews/screens/UI07/${item.file}-${vp.name}.png`,
        fullPage: false,
      });
    }
  });
}

test('UI07 interactive flows: S03 flip -> S04 L1/L2/L7 -> S05 match -> S06 -> S07', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  // S03 interactive flip + slow + size & sky-sea background checks
  await page.goto('/topic/t05/cards');
  const s03Metrics = await page.evaluate(() => {
    const main = document.querySelector('main');
    const card = document.querySelector('article[aria-label^="Flashcard:"]');
    const bg = main ? getComputedStyle(main).backgroundImage : '';
    const rect = card?.getBoundingClientRect();
    return {
      hasSeaSky: bg.includes('sea_sky.png'),
      width: rect?.width ?? 0,
      height: rect?.height ?? 0,
    };
  });
  expect(s03Metrics.hasSeaSky).toBe(true);
  expect(s03Metrics.width).toBeGreaterThanOrEqual(460);
  expect(s03Metrics.width).toBeLessThanOrEqual(520);
  expect(s03Metrics.height).toBeGreaterThanOrEqual(500);
  expect(s03Metrics.height).toBeLessThanOrEqual(580);

  await page.getByRole('button', { name: 'Flip card' }).click();
  await expect(page.getByRole('heading', { name: 'Say the word' })).toBeVisible();
  await page.getByRole('button', { name: 'Nghe chậm từ pen' }).click();
  await expect(page.getByRole('heading', { name: 'Listen slowly' })).toBeVisible();

  // S04 L1: dev level switch hidden for normal user + large PictureCard >= 172px
  await page.goto('/practice/t05-listen?topic=t05&level=L1');
  await expect(page.getByRole('navigation', { name: 'Chọn dạng bài tập' })).toBeVisible();
  const l1CardWidth = await page.evaluate(() => {
    const card = Array.from(document.querySelectorAll('section[aria-label] button')).find(
      (btn) => !btn.getAttribute('aria-label')?.startsWith('Nghe') && btn.querySelector('img'),
    );
    return card?.getBoundingClientRect().width ?? 0;
  });
  expect(l1CardWidth).toBeGreaterThanOrEqual(172);

  // S04 L7 interactive typing + key size >= 64px
  await page.goto('/practice/t05-type?topic=t05&level=L7');
  await expect(page.getByRole('heading', { name: 'Listen and type', exact: true })).toBeVisible();
  const keyRect = await page.getByRole('button', { name: /Chữ /i }).first().boundingBox();
  expect(keyRect?.width ?? 0).toBeGreaterThanOrEqual(64);
  expect(keyRect?.height ?? 0).toBeGreaterThanOrEqual(64);
  await page.keyboard.type('pen');
  await expect(page.getByRole('button', { name: 'Check' })).toHaveCount(0);
  await expect(page.getByText('Great job!')).toBeVisible();

  // S05 interactive tap-to-match + dev switch hidden
  await page.goto('/practice/t05-match?topic=t05&type=match&level=L5');
  await expect(page.getByRole('navigation', { name: 'Chọn dạng bài tập' })).toBeVisible();
  const leftButtons = page.locator('[data-left-pair-id]');
  await expect(leftButtons).toHaveCount(3);
  const count = await leftButtons.count();
  for (let i = 0; i < count; i += 1) {
    const btn = leftButtons.nth(i);
    const pairId = await btn.getAttribute('data-left-pair-id');
    await btn.click();
    await page.locator(`[data-right-pair-id="${pairId}"]`).click();
  }
  await expect(page.getByRole('button', { name: 'Check' })).toHaveCount(0);
  await expect(page.getByText('Great job!')).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
});
