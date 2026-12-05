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
  { file: 'S13-watch', url: '/dialog/d_t05_borrow_eraser?state=watch', fitInViewDesktop: true },
  {
    file: 'S13-roleplay',
    url: '/dialog/d_t05_borrow_eraser?state=recording',
    fitInViewDesktop: true,
  },
  { file: 'S13-choose', url: '/dialog/d_t05_borrow_eraser?state=choose', fitInViewDesktop: true },
  {
    file: 'S13-playback',
    url: '/dialog/d_t05_borrow_eraser?state=playback',
    fitInViewDesktop: true,
  },
  { file: 'S14-reading', url: '/story/st_t05_lost_pencil?state=reading', fitInViewDesktop: true },
  {
    file: 'S14-word-popup',
    url: '/story/st_t05_lost_pencil?state=word-popup',
    fitInViewDesktop: true,
  },
  {
    file: 'S14-last-page',
    url: '/story/st_t05_lost_pencil?state=last-page',
    fitInViewDesktop: true,
  },
  {
    file: 'S15-default',
    url: '/story/st_t05_lost_pencil/quiz?state=default',
    fitInViewDesktop: true,
  },
  {
    file: 'S15-correct',
    url: '/story/st_t05_lost_pencil/quiz?state=correct',
    fitInViewDesktop: true,
  },
  { file: 'S15-wrong', url: '/story/st_t05_lost_pencil/quiz?state=wrong', fitInViewDesktop: true },
  {
    file: 'S16-empty',
    url: '/story/st_t05_lost_pencil/picture-map?state=empty',
    fitInViewDesktop: true,
  },
  {
    file: 'S16-dragging',
    url: '/story/st_t05_lost_pencil/picture-map?state=dragging',
    fitInViewDesktop: true,
  },
  {
    file: 'S16-correct',
    url: '/story/st_t05_lost_pencil/picture-map?state=correct',
    fitInViewDesktop: true,
  },
  {
    file: 'S17-full',
    url: '/story/st_t05_lost_pencil/mind-map?state=full',
    fitInViewDesktop: true,
  },
  {
    file: 'S17-filling',
    url: '/story/st_t05_lost_pencil/mind-map?state=filling',
    fitInViewDesktop: true,
  },
  {
    file: 'S18-level1',
    url: '/story/st_t05_lost_pencil/retell?state=level1',
    fitInViewDesktop: true,
  },
  {
    file: 'S18-level2',
    url: '/story/st_t05_lost_pencil/retell?state=level2',
    fitInViewDesktop: true,
  },
  {
    file: 'S18-level3',
    url: '/story/st_t05_lost_pencil/retell?state=level3',
    fitInViewDesktop: true,
  },
  {
    file: 'S18-recording',
    url: '/story/st_t05_lost_pencil/retell?state=recording',
    fitInViewDesktop: true,
  },
  {
    file: 'S18-praise',
    url: '/story/st_t05_lost_pencil/retell?state=praise',
    fitInViewDesktop: true,
  },
];

for (const vp of VIEWPORTS) {
  test(`UI13 S13–S18 viewport screenshots without overflow at ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });

    for (const item of CAPTURES) {
      await page.goto(item.url);
      await assertCleanViewport(page, vp.width >= 1280 && item.fitInViewDesktop);
      await page.screenshot({
        path: `reviews/screens/UI13/${item.file}-${vp.name}.png`,
        fullPage: false,
      });
    }
  });
}

test('UI13 interactive story journey: S14 -> S15 -> S16 -> S17 -> S18 -> S06', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.goto('/story/st_t05_lost_pencil');
  await expect(page.getByRole('heading', { name: 'The Lost Pencil' })).toBeVisible();
  await page.getByRole('button', { name: 'pencil' }).click();
  await expect(page.getByRole('dialog', { name: /Nghĩa của từ pencil/i })).toBeVisible();

  await page.getByRole('button', { name: 'Trang 4' }).click();
  await expect(page.getByText('The End!')).toBeVisible();
  await page.getByRole('button', { name: 'Làm câu hỏi sau truyện' }).click();

  await expect(page).toHaveURL(/\/story\/st_t05_lost_pencil\/quiz$/);
  await page.getByRole('button', { name: /in the bag/i }).click();
  await expect(page.getByText(/Chính xác!/i)).toBeVisible();
  await page.getByRole('button', { name: 'Câu tiếp theo' }).click();

  await expect(page.getByRole('heading', { name: 'What is missing?' })).toBeVisible();
  await page.getByRole('button', { name: /a pencil/i }).click();
  await expect(page.getByText(/Chính xác!/i)).toBeVisible();
  await page.getByRole('button', { name: 'Câu tiếp theo' }).click();

  await expect(
    page.getByRole('heading', { name: 'Where do they look before finding it?' }),
  ).toBeVisible();
  await page.getByRole('button', { name: /behind the bag/i }).click();
  await expect(page.getByText(/Chính xác!/i)).toBeVisible();
  await page.getByRole('button', { name: 'Sang Picture Map' }).click();

  await expect(page).toHaveURL(/\/story\/st_t05_lost_pencil\/picture-map$/);
  await page.getByRole('button', { name: 'Sang Mind Map' }).click();

  await expect(page).toHaveURL(/\/story\/st_t05_lost_pencil\/mind-map$/);
  await page.getByRole('button', { name: 'Sang Kể lại truyện' }).click();

  await expect(page).toHaveURL(/\/story\/st_t05_lost_pencil\/retell$/);
  await page.getByRole('button', { name: 'Hoàn thành truyện' }).click();

  await expect(page).toHaveURL(/\/practice\/st_t05_lost_pencil\/done/);
  await expect(page.getByRole('heading', { name: 'Great job!' })).toBeVisible();
});

test('UI13 responsive sanity at 1440x900 (desktop) and 768x1024 (tablet)', async ({ page }) => {
  const routesToCheck = [
    '/dialog/d_t05_borrow_eraser?state=watch',
    '/story/st_t05_lost_pencil?state=word-popup',
    '/story/st_t05_lost_pencil/quiz?state=correct',
    '/story/st_t05_lost_pencil/picture-map?state=correct',
    '/story/st_t05_lost_pencil/mind-map?state=filling',
    '/story/st_t05_lost_pencil/retell?state=praise',
  ];

  for (const vp of [
    { width: 1440, height: 900 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize(vp);
    for (const url of routesToCheck) {
      await page.goto(url);
      await assertCleanViewport(page, vp.width >= 1280);
    }
  }
});
