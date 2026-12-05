import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from './fixtures';

interface WordEntry {
  id: string;
  word: string;
  topic: string;
  vi: string;
}

const WORDS: WordEntry[] = JSON.parse(
  fs.readFileSync(path.resolve('data/words.json'), 'utf8'),
) as WordEntry[];

const T05_WORDS = WORDS.filter((w) => w.topic === 't05');

test('UXFLASH: Vietnamese hint, flip reveal without layout jump, switch persistence, and 1280x800 / 390x844 layout', async ({
  page,
}) => {
  const firstWord = T05_WORDS[0]!;
  const secondWord = T05_WORDS[1]!;

  // 1. Desktop 1280x800
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/topic/t05/cards');

  const hintSwitch = page.getByRole('switch', { name: 'Gợi ý tiếng Việt' });
  await expect(hintSwitch).toBeVisible();
  await expect(hintSwitch).toHaveAttribute('aria-checked', 'true');

  const switchBox = await hintSwitch.boundingBox();
  expect(switchBox?.height ?? 0).toBeGreaterThanOrEqual(48);

  const hintBox = page.getByTestId('flashcard-vi-hint');
  await expect(hintBox).toBeVisible();
  await expect(hintBox.getByText(firstWord.vi)).toBeVisible();
  await expect(hintBox.getByText(firstWord.word)).toHaveCount(0);

  // Verify hint is above "Tap the card to flip"
  const tapHeading = page.getByRole('heading', { name: 'Tap the card to flip' });
  const hintRectBefore = await hintBox.boundingBox();
  const tapRectBefore = await tapHeading.boundingBox();
  expect((hintRectBefore?.y ?? 0) + (hintRectBefore?.height ?? 0)).toBeLessThanOrEqual(
    (tapRectBefore?.y ?? 0) + 1,
  );

  // Check viewport fit 1280x800 (no scrollbars)
  const desktopFitBefore = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
  }));
  expect(desktopFitBefore.scrollWidth).toBeLessThanOrEqual(desktopFitBefore.innerWidth);
  expect(desktopFitBefore.scrollHeight).toBeLessThanOrEqual(desktopFitBefore.innerHeight);

  // Screenshot 1: Hint ON (front)
  await page.screenshot({
    path: 'reviews/screens/UXFLASH/flashcard-hint-on.png',
    fullPage: false,
  });

  // Flip card and verify English appears below Vietnamese without layout jump
  await page.getByRole('button', { name: 'Flip card' }).click();
  await expect(hintBox.getByText(firstWord.vi)).toBeVisible();
  await expect(hintBox.getByText(firstWord.word)).toBeVisible();

  const sayHeading = page.getByRole('heading', { name: 'Say the word' });
  const sayRectAfter = await sayHeading.boundingBox();
  expect(Math.abs((tapRectBefore?.y ?? 0) - (sayRectAfter?.y ?? 0))).toBeLessThanOrEqual(2);

  const desktopFitAfter = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
  }));
  expect(desktopFitAfter.scrollWidth).toBeLessThanOrEqual(desktopFitAfter.innerWidth);
  expect(desktopFitAfter.scrollHeight).toBeLessThanOrEqual(desktopFitAfter.innerHeight);

  // Screenshot 2: Flipped (Vietnamese + English)
  await page.screenshot({
    path: 'reviews/screens/UXFLASH/flashcard-flipped.png',
    fullPage: false,
  });

  // Next card hides English word again
  await page.getByRole('button', { name: 'Thẻ tiếp theo' }).click();
  await expect(hintBox.getByText(secondWord.vi)).toBeVisible();
  await expect(hintBox.getByText(secondWord.word)).toHaveCount(0);

  // Keyboard toggle OFF and verify persistence across reload
  await hintSwitch.focus();
  await page.keyboard.press('Space');
  await expect(hintSwitch).toHaveAttribute('aria-checked', 'false');
  await expect(hintBox).toHaveCount(0);

  await page.reload();
  await expect(hintSwitch).toHaveAttribute('aria-checked', 'false');
  await expect(hintBox).toHaveCount(0);

  // Turn back ON for mobile layout check
  await hintSwitch.click();
  await expect(hintSwitch).toHaveAttribute('aria-checked', 'true');
  await expect(hintBox).toBeVisible();

  // 2. Narrow viewport 390x844
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileOverflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(mobileOverflow.scrollWidth).toBeLessThanOrEqual(mobileOverflow.innerWidth);
  await expect(hintBox.getByText(firstWord.vi)).toBeVisible();
});
