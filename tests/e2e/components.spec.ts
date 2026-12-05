import { expect, test } from './fixtures';

const VIEWPORTS = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x800', width: 1280, height: 800 },
  { name: '390x844', width: 390, height: 844 },
] as const;

for (const vp of VIEWPORTS) {
  test(`renders /dev/components cleanly without horizontal overflow at ${vp.name}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/dev/components');

    await expect(page.getByRole('heading', { name: /Thư viện Component Lõi/i })).toBeVisible();

    // Ensure web fonts loaded
    const fontsReady = await page.evaluate(async () => {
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

    // Ensure no horizontal overflow
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

    // Scroll through page so lazy-loaded images decode before verification & screenshot
    await page.evaluate(async () => {
      const step = Math.max(300, Math.floor(window.innerHeight * 0.7));
      for (let y = 0; y <= document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });

    // Ensure all rendered <img> loaded cleanly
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

    await page.screenshot({
      path: `reviews/screens/FE05/dev-components-${vp.name}.png`,
      fullPage: true,
    });
  });
}

test('supports keyboard navigation, flashcard flip, and modal Escape on /dev/components', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/dev/components');

  const flipBtn = page.getByRole('button', { name: /Lật xem nghĩa từ pencil/i });
  await flipBtn.focus();
  await expect(flipBtn).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('/ˈpen.səl/')).toBeVisible();

  await page.getByRole('button', { name: /Mở thử RewardModal overlay/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
