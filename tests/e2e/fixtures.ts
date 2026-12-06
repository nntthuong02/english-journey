import { expect, test as base, type Page } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
        const synth = window.speechSynthesis;
        synth.speak = (utterance: SpeechSynthesisUtterance) => {
          if (utterance && typeof utterance.onend === 'function') {
            setTimeout(() => {
              try {
                utterance.onend?.(new SpeechSynthesisEvent('end', { utterance }));
              } catch {
                utterance.onend?.(new Event('end') as SpeechSynthesisEvent);
              }
            }, 0);
          }
        };
        synth.cancel = () => {};
      }
    });
    // eslint-disable-next-line react-hooks/rules-of-hooks
    await use(page);
  },
});

export async function passGuestLoginIfShown(page: Page): Promise<void> {
  const guestBtn = page.getByRole('button', { name: 'Vào chế độ khách' });
  const heading = page.getByRole('heading', {
    name: /Choose your explorer!|Who is exploring today\?|Đăng nhập để lưu tiến trình học của bé/i,
  });
  await heading.waitFor({ state: 'visible', timeout: 10000 });
  if (await guestBtn.isVisible()) {
    await guestBtn.click();
  }
}

export { expect };
export type { Page };
