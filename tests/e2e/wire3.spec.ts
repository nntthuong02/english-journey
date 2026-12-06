import { expect, passGuestLoginIfShown, test, type Page } from './fixtures';

const EXPECTED_SHORTCUT_LABELS = [
  'Hội thoại',
  'Đọc truyện',
  'Phonics',
  'Trò chơi',
  'Quanh em',
  'Thú cưng',
  'IOE',
  'Video',
  'Tập nói',
  'Sân khấu',
  'Tất cả',
] as const;

async function passParentGate(page: Page) {
  await expect(page).toHaveURL(/\/parent\/gate/);
  const eqText = await page.getByLabel('Câu hỏi xác nhận mở Cài đặt').innerText();
  const eqMatch = eqText.match(/(\d+)\s*×\s*(\d+)/);
  expect(eqMatch).not.toBeNull();
  const expected = Number(eqMatch![1]) * Number(eqMatch![2]);
  for (const digit of String(expected)) {
    await page.getByRole('button', { name: digit, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Mở khoá' }).click();
}

test('WIRE3 Owner S01 shortcut labels (>=14px, no clip/overflow) & top bar labels at 1440/1280/390', async ({
  page,
}) => {
  for (const vp of [
    { name: '1440x900', width: 1440, height: 900 },
    { name: '1280x800', width: 1280, height: 800 },
    { name: '390x844', width: 390, height: 844 },
  ]) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/map');
    await expect(page.getByRole('heading', { name: 'Bản đồ phiêu lưu' })).toBeVisible();

    const quickNav = page.getByRole('navigation', { name: 'Menu khu học tập' });
    await expect(quickNav).toBeVisible();

    for (const label of EXPECTED_SHORTCUT_LABELS) {
      await expect(quickNav.getByText(label, { exact: true })).toBeVisible();
    }

    await expect(page.getByText('Hướng dẫn', { exact: true })).toBeVisible();
    await expect(page.getByText('Sticker', { exact: true })).toBeVisible();
    await expect(page.getByText('Cài đặt', { exact: true })).toBeVisible();

    const metrics = await page.evaluate(() => {
      const nav = document.querySelector('nav[aria-label="Menu khu học tập"]');
      const buttons = Array.from(nav?.querySelectorAll('button') ?? []);
      const clippedLabels: string[] = [];
      const smallFonts: string[] = [];

      for (const btn of buttons) {
        const span = btn.querySelector('span');
        if (!span) continue;
        const style = getComputedStyle(span);
        const fontSize = parseFloat(style.fontSize);
        if (fontSize < 14) {
          smallFonts.push(`${span.textContent}:${fontSize}`);
        }
        if (span.scrollWidth > btn.clientWidth + 1) {
          clippedLabels.push(`${span.textContent}:${span.scrollWidth}>${btn.clientWidth}`);
        }
      }

      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        buttonCount: buttons.length,
        clippedLabels,
        smallFonts,
      };
    });

    expect(metrics.buttonCount).toBe(11);
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
    expect(metrics.smallFonts).toEqual([]);
    expect(metrics.clippedLabels).toEqual([]);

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
      path: `reviews/screens/WIRE3/S01-labels-${vp.name}.png`,
      fullPage: false,
    });
  }
});

test('WIRE3 Parent Gate protection on all /parent/* routes & S31 empty default', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  // 1. Direct URL access to /parent/videos/new redirects through /parent/gate
  await page.goto('/parent/videos/new');
  await expect(page).toHaveURL(/\/parent\/gate\?next=%2Fparent%2Fvideos%2Fnew/);

  // 2. Direct URL access to /parent/settings redirects through /parent/gate
  await page.goto('/parent/settings');
  await expect(page).toHaveURL(/\/parent\/gate\?next=%2Fparent%2Fsettings/);

  // 3. Opening "Thêm video" from S01 menu goes through /parent/gate
  await page.goto('/map');
  await page.getByRole('button', { name: 'Mở menu tất cả khu học tập' }).click();
  await page.getByRole('button', { name: /Thêm video/i }).click();
  await expect(page).toHaveURL(/\/parent\/gate\?next=%2Fparent%2Fvideos%2Fnew/);

  // 4. Opening "+ Ba mẹ thêm video" from S30 Video Library goes through /parent/gate
  await page.goto('/videos');
  await page.getByRole('button', { name: '+ Ba mẹ thêm video' }).click();
  await passParentGate(page);
  await expect(page).toHaveURL(/\/parent\/videos\/new$/);

  // 5. S31 starts completely empty (no prefilled YouTube link/ID like dQw4w9WgXcQ)
  const urlValue = await page.getByLabel('Link YouTube').inputValue();
  expect(urlValue).toBe('');

  await page.getByLabel('Link YouTube').fill('https://youtu.be/abcDEF12345');
  await page.getByRole('button', { name: 'Kiểm tra link' }).click();
  await page.getByLabel('Tên bài học video').fill('Morning ABC Song');
  await page.getByRole('button', { name: 'Lưu video cho bé' }).click();
  await expect(page.getByText(/Đã lưu video cho bé!/i)).toBeVisible();

  await page.getByRole('button', { name: 'Xem trong Thư viện' }).click();
  await expect(page).toHaveURL(/\/videos$/);
  await expect(page.getByText('Morning ABC Song')).toBeVisible();

  // Leaving /parent/* locks gate again
  await page.goto('/parent/videos/new');
  await expect(page).toHaveURL(/\/parent\/gate/);
});

test('WIRE3 GĐ4–GĐ5 E2E: S00 -> IOE (S23–S28, Q5 word order, Q9 picture, Exam -> Mistakes) -> Speaking (S30 -> S29 -> S32 -> S33)', async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1280, height: 800 });

  // Stub MediaRecorder + getUserMedia so S29/S32 recordings save real Blobs to Dexie
  await page.addInitScript(() => {
    class MockMediaRecorder {
      mimeType = 'audio/webm';
      state: RecordingState = 'inactive';
      ondataavailable: ((e: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      onerror: ((e: unknown) => void) | null = null;

      static isTypeSupported() {
        return true;
      }

      start() {
        this.state = 'recording';
      }

      stop() {
        this.state = 'inactive';
        const blob = new Blob([new Uint8Array([9, 8, 7, 6])], { type: 'audio/webm' });
        this.ondataavailable?.({ data: blob });
        this.onstop?.();
      }
    }

    Object.defineProperty(window, 'MediaRecorder', {
      value: MockMediaRecorder,
      configurable: true,
    });

    if (!navigator.mediaDevices) {
      Object.defineProperty(navigator, 'mediaDevices', {
        value: {},
        configurable: true,
      });
    }
    navigator.mediaDevices.getUserMedia = async () =>
      ({
        getTracks: () => [{ stop: () => undefined }],
      }) as unknown as MediaStream;
  });

  // 1. Create child profile on S00
  await page.goto('/');
  await passGuestLoginIfShown(page);
  await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
  await page.getByLabel('Tên của bé').fill('Sóc');
  await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
  await expect(page).toHaveURL(/\/map$/);

  // 2. S23 IOE Hub -> S24 Adaptive Practice & Q5 word-tile ordering + Q9 picture
  await page.goto('/ioe?state=unlocked');
  await expect(page.getByRole('heading', { name: /Sẵn sàng chinh phục IOE Lớp 1!/i })).toBeVisible();

  await page.goto('/ioe/practice?type=Q5');
  await expect(page.getByRole('heading', { name: 'IOE · Q5' })).toBeVisible();
  for (const tok of ['What', 'is', 'your', 'name', '?']) {
    await page.getByRole('button', { name: tok, exact: true }).click();
  }
  await expect(page.getByRole('button', { name: 'Kiểm tra' })).toHaveCount(0);
  await expect(page.getByText('Chính xác!')).toBeVisible();

  await page.getByRole('button', { name: 'Q9' }).click();
  await expect(page.getByRole('heading', { name: 'IOE · Q9' })).toBeVisible();
  await expect(page.getByText('t10', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('img', { name: /con bò/i })).toBeVisible();

  // Trigger a wrong answer on Q6 -> saved into Dexie Mistakes
  await page.getByRole('button', { name: 'Q6' }).click();
  await page.getByRole('button', { name: /be$/i }).click();
  await expect(page.getByText(/Thử lại nhé!/i)).toBeVisible();

  // 3. S25 Mock Exam submit -> S26 Result -> S27 Mistakes
  await page.goto('/ioe/exam/level-1');
  await page.getByRole('button', { name: 'Nộp bài' }).click();
  await page.getByRole('button', { name: 'Chấm điểm ngay' }).click();
  await expect(page).toHaveURL(/\/ioe\/exam\/level-1\/result$/);
  await expect(page.getByRole('heading', { name: 'Báo cáo thi thử IOE' })).toBeVisible();

  await page.getByRole('button', { name: /Ôn sổ lỗi/i }).click();
  await expect(page).toHaveURL(/\/ioe\/mistakes$/);
  await expect(page.getByRole('heading', { name: 'Sổ lỗi sai IOE' })).toBeVisible();
  await page.getByRole('button', { name: /Ôn sớm/i }).click();
  await expect(page.getByText(/Câu cần ôn/i)).toBeVisible();

  // 4. S28 Keyboard & Drag drill
  await page.goto('/ioe/keyboard?state=drag');
  await page.getByRole('button', { name: /Đồ vật apple/i }).click();
  await page.getByRole('button', { name: 'Giỏ apple' }).click();
  await expect(page.getByText(/Đúng rồi! "apple" đã vào đúng giỏ/i)).toBeVisible();

  // 5. S30 Video Library -> S29 Shadowing record -> persists stars in S30
  await page.goto('/videos');
  await expect(page.getByRole('heading', { name: 'Thư viện video' })).toBeVisible();
  await page.getByRole('button', { name: 'Xem & Shadow' }).first().click();
  await expect(page).toHaveURL(/\/video\//);

  await page.getByRole('button', { name: /Ghi âm giọng nói/i }).click();
  await expect(page.getByText(/Đang ghi giọng nói của bé/i)).toBeVisible();
  await page.getByRole('button', { name: /Đang ghi âm, chạm để dừng/i }).click();
  await expect(page.getByText(/Đã lưu bản ghi Shadowing lên Sân khấu/i)).toBeVisible();

  // 6. S32 Show & Tell -> save to Stage -> S33 Stage shows real recordings
  await page.goto('/show-and-tell/sat_my_pet');
  await page.getByRole('button', { name: 'rabbit' }).click();
  await page.getByRole('button', { name: 'Chấm 3 sao' }).click();
  await page.getByRole('button', { name: 'Lưu lên Sân khấu' }).click();
  await expect(page.getByText(/Đã lưu bài "My pet" \(3 sao\) lên Sân khấu/i)).toBeVisible();

  await page.getByRole('button', { name: 'Xem Sân khấu' }).click();
  await expect(page).toHaveURL(/\/stage$/);
  await expect(page.getByText('Show & Tell: My pet').first()).toBeVisible();
  await expect(
    page.getByText(/Lồng tiếng: Hello! \(Greeting & Feelings Song\)/i).first(),
  ).toBeVisible();

  // Empty state check for S32 & S30
  await page.goto('/show-and-tell?state=empty');
  await expect(page.getByRole('heading', { name: 'Chưa có chủ đề Show & Tell nào' })).toBeVisible();
  await page.goto('/videos?state=empty');
  await expect(page.getByRole('heading', { name: 'Chưa có video cho chủ đề này' })).toBeVisible();
});
