import fs from 'node:fs';
import path from 'node:path';
import { expect, passGuestLoginIfShown, test } from './fixtures';

interface WordEntry {
  id: string;
  word: string;
  topic: string;
  vi: string;
}

const WORDS: WordEntry[] = JSON.parse(
  fs.readFileSync(path.resolve('data/words.json'), 'utf8'),
) as WordEntry[];

const WORD_BY_TEXT = new Map(WORDS.map((w) => [w.word, w]));

test('WIRE1 MVP E2E: S00 -> S01 -> S02 -> S03 -> S04 -> S05 -> S06 -> S08 -> S07 -> S09 -> S10 -> S11 (export/wipe/import) -> S12 timer', async ({
  page,
}, testInfo) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1280, height: 800 });

  // Stub getUserMedia + MediaRecorder so S03 voice recording saves a real Blob to Dexie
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
        const blob = new Blob([new Uint8Array([1, 2, 3, 4])], { type: 'audio/webm' });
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

  // 1. S00: Create profile
  await page.goto('/');
  await passGuestLoginIfShown(page);
  await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
  await page.getByLabel('Tên của bé').fill('Minh');
  await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
  await expect(page).toHaveURL(/\/map$/);

  // 2. S01 -> S02 (Greetings & me, t01)
  await page.getByRole('button', { name: /Greetings & me/i }).click();
  await expect(page).toHaveURL(/\/topic\/t01$/);
  await page.getByRole('button', { name: 'Bắt đầu bài hôm nay' }).click();
  await expect(page).toHaveURL(/\/topic\/t01\/cards$/);

  // 3. S03 Flashcards: flip, record voice, complete deck -> Practice
  await page.getByRole('button', { name: 'Flip card' }).click();
  await expect(page.getByRole('heading', { name: 'Say the word' })).toBeVisible();
  await page.getByRole('button', { name: /Ghi âm giọng nói/i }).click();
  await expect(page.getByRole('heading', { name: 'Record your voice' })).toBeVisible();
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(page.getByRole('heading', { name: 'Listen and compare' })).toBeVisible();

  const totalT01Words = WORDS.filter((w) => w.topic === 't01').length;
  await page.getByRole('button', { name: 'Next card' }).click();
  for (let i = 1; i < totalT01Words; i += 1) {
    await page.getByRole('button', { name: 'Thẻ tiếp theo' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Great job!' })).toBeVisible();
  await page.getByRole('button', { name: 'Practice' }).click();

  // 4. S04 L1 -> L2 -> S05 Match -> S06 Session Done (with t01 topic)
  await expect(page).toHaveURL(/\/practice\/t01-listen\?topic=t01&level=L1$/);
  await expect(page.getByRole('navigation', { name: 'Chọn dạng bài tập' })).toBeVisible();

  for (let i = 0; i < 6; i += 1) {
    const audioBtn = page.locator('button[aria-label^="Nghe từ "]');
    const aria = await audioBtn.getAttribute('aria-label');
    const wordText = (aria ?? '').replace(/^Nghe từ\s+/, '').trim();
    const targetWord = WORD_BY_TEXT.get(wordText);
    expect(targetWord).toBeDefined();
    await page.getByRole('button', { name: targetWord!.vi, exact: true }).click();
    await expect(page.getByRole('button', { name: 'Check' })).toHaveCount(0);
    await expect(page.getByText('Great job!')).toBeVisible();
    await page.getByRole('button', { name: 'Next' }).click();
  }

  // Advances to S04 L2
  await expect(page).toHaveURL(/\/practice\/t01-fill\?topic=t01&level=L2$/);
  // Answer first item wrong intentionally to verify Try again + tricky word tracking, then solve all 6
  for (let i = 0; i < 6; i += 1) {
    const audioBtn = page.locator('button[aria-label^="Nghe từ "]');
    const aria = await audioBtn.getAttribute('aria-label');
    const wordText = (aria ?? '').replace(/^Nghe từ\s+/, '').trim();

    const blankBtn = page.locator('button[aria-label^="Ô trống "]').first();
    const choiceBtns = page.locator('div[aria-label="Chọn chữ cái"] button');
    const choiceCount = await choiceBtns.count();

    if (i === 0) {
      // Pick wrong letter first
      let wrongIndex = -1;
      for (let c = 0; c < choiceCount; c += 1) {
        const ch = (await choiceBtns.nth(c).innerText()).trim();
        if (!wordText.toLowerCase().includes(ch.toLowerCase())) {
          wrongIndex = c;
          break;
        }
      }
      if (wrongIndex >= 0) {
        await choiceBtns.nth(wrongIndex).click();
        await expect(page.getByText('Look at the blue letters')).toBeVisible();
        await blankBtn.click();
      }
    }

    // Solve blank correctly by trying choices until auto-check passes
    let solved = false;
    for (let c = 0; c < choiceCount; c += 1) {
      await choiceBtns.nth(c).click();
      if (await page.getByText('Great job!').isVisible()) {
        solved = true;
        break;
      }
      await blankBtn.click();
    }
    expect(solved).toBe(true);
    await page.getByRole('button', { name: 'Next' }).click();
  }

  // Advances to S05 Match
  await expect(page).toHaveURL(/\/practice\/t01-match\?topic=t01&type=match$/);
  await expect(page.getByRole('navigation', { name: 'Chọn dạng bài tập' })).toBeVisible();
  for (let round = 0; round < 2; round += 1) {
    const leftBtns = page.locator('[data-left-pair-id]');
    const count = await leftBtns.count();
    for (let i = 0; i < count; i += 1) {
      const btn = leftBtns.nth(i);
      const pairId = await btn.getAttribute('data-left-pair-id');
      await btn.click();
      await page.locator(`[data-right-pair-id="${pairId}"]`).click();
    }
    await expect(page.getByText('Great job!')).toBeVisible();
    await page.getByRole('button', { name: 'Next' }).click();
  }

  // 5. S06 Session Done -> Map
  await expect(page).toHaveURL(/\/practice\/t01-match\/done/);
  await expect(page.getByRole('heading', { name: 'Great job!' })).toBeVisible();
  await expect(page.getByText('A new sticker!')).toBeVisible();
  await page.getByRole('button', { name: 'Map' }).click();
  await expect(page).toHaveURL(/\/map$/);

  // Island t01 done, island t02 unlocked as current
  await expect(page.getByRole('button', { name: /Numbers 1–20.*current/i })).toBeEnabled();

  // 6. S08 Stickers: t01 sticker unlocked (1/24)
  await page.getByRole('button', { name: 'Sổ sticker' }).click();
  await expect(page.getByText('Đã mở 1 / 24 sticker chủ đề')).toBeVisible();
  await page.getByRole('button', { name: /Quay lại từ Sticker Album/i }).click();

  // 7. S07 SRS Review: make one word due today in IndexedDB, verify review updates it to empty
  await page.evaluate(async () => {
    const req = indexedDB.open('kiddo_english_db');
    await new Promise<void>((resolve, reject) => {
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction('wordProgress', 'readwrite');
        const store = tx.objectStore('wordProgress');
        const getAllReq = store.getAll();
        getAllReq.onsuccess = () => {
          const all = getAllReq.result as Array<Record<string, unknown>>;
          if (all.length > 0) {
            all[0].due = '2020-01-01';
            all[0].box = 1;
            store.put(all[0]);
          }
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      };
      req.onerror = () => reject(req.error);
    });
  });

  await page.goto('/review');
  await expect(page.getByRole('heading', { name: 'Words ready to review' })).toBeVisible();
  await page.getByRole('button', { name: 'Review' }).click();
  await expect(page).toHaveURL(/\/practice\/srs-review\?mode=review/);
  await expect(page.getByRole('button', { name: 'Check' })).toHaveCount(0);

  // Solve the single due review item (L1, L2, L3, L4, or L7)
  await expect(page.getByText('Đang tải bài ôn tập...')).toHaveCount(0);
  const audioBtnReview = page.locator('button[aria-label^="Nghe từ "]');
  const reviewAria = await audioBtnReview.getAttribute('aria-label');
  const reviewWordText = (reviewAria ?? '').replace(/^Nghe từ\s+/, '').trim();
  const reviewWordObj = WORD_BY_TEXT.get(reviewWordText);
  expect(reviewWordObj).toBeDefined();

  const isL1 = await page
    .getByRole('heading', { name: 'Listen and pick', exact: true })
    .isVisible();
  const isL7 = await page
    .getByRole('heading', { name: 'Listen and type', exact: true })
    .isVisible();

  if (isL1) {
    await page.getByRole('button', { name: reviewWordObj!.vi, exact: true }).click();
  } else if (isL7) {
    for (const ch of reviewWordObj!.word.replace(/[^a-zA-Z]/g, '').toLowerCase()) {
      await page.getByRole('button', { name: `Phím ${ch}`, exact: true }).click();
    }
  } else {
    // L2, L3, or L4: read fixed slots & blanks to determine exact expected letters
    const slotGroup = page
      .locator('div[aria-label="Các ô chữ của từ"], div[aria-label="Xếp các chữ cái đúng thứ tự"]')
      .first();
    const slotBtns = slotGroup.locator('button');
    const slotCount = await slotBtns.count();
    const wordLetters = reviewWordObj!.word.replace(/[^a-zA-Z]/g, '').toLowerCase().split('');
    const missingLetters: string[] = [];
    for (let s = 0; s < slotCount; s += 1) {
      const label = (await slotBtns.nth(s).getAttribute('aria-label')) ?? '';
      if (label.startsWith('Ô trống')) {
        missingLetters.push(wordLetters[s] ?? '');
      }
    }
    for (const ch of missingLetters) {
      await page
        .locator('div[aria-label="Chọn chữ cái"] button:not([disabled])')
        .filter({ hasText: new RegExp(`^${ch}$`, 'i') })
        .first()
        .click();
    }
  }
  await expect(page.getByText('Great job!')).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page).toHaveURL(/\/practice\/srs-review\/done/);

  await page.goto('/review');
  await expect(page.getByRole('heading', { name: 'All caught up!' })).toBeVisible();

  // 8. S09 Gate -> S11 Settings (default) -> S10 Progress -> S11 Settings (save, export, wipe, import)
  await page.goto('/parent/gate');
  const eqText = await page.getByLabel('Câu hỏi xác nhận mở Cài đặt').innerText();
  const eqMatch = eqText.match(/(\d+)\s*×\s*(\d+)/);
  expect(eqMatch).not.toBeNull();
  const gateAnswer = Number(eqMatch![1]) * Number(eqMatch![2]);
  for (const digit of String(gateAnswer)) {
    await page.getByRole('button', { name: digit, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Mở khoá' }).click();
  await expect(page).toHaveURL(/\/parent\/settings$/);
  await expect(page.getByRole('heading', { name: 'Đồng bộ đám mây' })).toBeVisible();

  // S10 Tiến độ displays real saved recording + metrics
  await page.getByRole('link', { name: 'Tiến độ' }).click();
  await expect(page).toHaveURL(/\/parent$/);
  await expect(page.getByText('Bé Minh')).toBeVisible();
  await expect(page.getByText('1/24 sticker đảo')).toBeVisible();
  await expect(page.getByText(/Flashcard ·/i)).toBeVisible();

  // S11 Tuỳ chỉnh: update daily limit to 10 phút + slow voice + export/wipe/import
  await page.getByRole('link', { name: 'Tuỳ chỉnh' }).click();
  await expect(page).toHaveURL(/\/parent\/settings$/);
  await page.getByRole('button', { name: '10 phút' }).click();
  await page.getByRole('button', { name: 'Chậm rãi (0.5x)' }).click();
  await expect(page.getByText(/Đã lưu cài đặt/i)).toBeVisible();

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Xuất JSON tiến độ' }).click();
  const download = await downloadPromise;
  const backupPath = testInfo.outputPath('backup.json');
  await download.saveAs(backupPath);
  const backupJson = JSON.parse(fs.readFileSync(backupPath, 'utf8')) as {
    app: string;
    tables: { profiles: Array<{ id: string; name: string }> };
  };
  expect(backupJson.app).toBe('kiddo-english');
  expect(backupJson.tables.profiles[0].name).toBe('Minh');

  // Wipe all data -> verify S11 header & count both reflect 0/3 (no "Bé Bin")
  await page.getByRole('button', { name: 'Xoá toàn bộ dữ liệu' }).click();
  await page.getByRole('button', { name: 'Xác nhận xoá vĩnh viễn' }).click();
  await expect(page.getByText('Hồ sơ bé (0/3)')).toBeVisible();
  await expect(page.getByText('Chưa có hồ sơ', { exact: true })).toBeVisible();
  await expect(page.getByText('Bé Bin')).toHaveCount(0);

  // Import backup JSON -> verify Bé Minh is restored
  await page.getByLabel('Chọn file JSON sao lưu tiến độ').setInputFiles(backupPath);
  await expect(page.getByText(/Đã khôi phục 1 hồ sơ/i)).toBeVisible();
  await expect(page.getByText('Hồ sơ bé (1/3)')).toBeVisible();

  // 9. S12 automatic break reminder when dailyLimitMin (10 min = 600s) is reached
  const restoredProfileId = backupJson.tables.profiles[0].id;
  await page.evaluate((pid) => {
    const todayIso = new Date().toISOString().slice(0, 10);
    window.localStorage.setItem(`kiddo_study_seconds_${pid}_${todayIso}`, '600');
  }, restoredProfileId);

  await page.goto('/map');
  await expect(page.getByRole('heading', { name: 'Time for a break!' })).toBeVisible();
  await expect(page.getByText('Đã học 10 phút')).toBeVisible();
  await page.getByRole('button', { name: 'Đã nghỉ xong, học tiếp' }).click();
  await expect(page.getByRole('heading', { name: 'Time for a break!' })).toHaveCount(0);
});
