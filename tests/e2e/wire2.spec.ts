import { expect, passGuestLoginIfShown, test } from './fixtures';

test('WIRE2 GĐ2–GĐ3 E2E: S00 -> S02 -> S13 (dialog+record) -> S14–S18 (story+map+retell) -> S19–S22 (phonics/games/missions/pet) -> S10', async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1280, height: 800 });

  // Stub getUserMedia + MediaRecorder so S13/S18 voice recording saves real Blobs to Dexie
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
        const blob = new Blob([new Uint8Array([5, 6, 7, 8])], { type: 'audio/webm' });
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

  // 1. S00 Create profile
  await page.goto('/');
  await passGuestLoginIfShown(page);
  await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
  await page.getByLabel('Tên của bé').fill('Bông');
  await page.getByRole('button', { name: 'Tạo hồ sơ' }).click();
  await expect(page).toHaveURL(/\/map$/);

  // 2. S02 (t05) -> S13 Dialog (browse dialog list, roleplay record, choose reply, complete -> S06)
  await page.goto('/topic/t05');
  await page.getByRole('button', { name: 'Hội thoại' }).click();
  await expect(page).toHaveURL(/\/dialog\/d_t05_/);

  await page.getByLabel('Chọn đoạn hội thoại').selectOption('d_t05_borrow_eraser');
  await expect(page.getByRole('heading', { name: 'Borrowing an Eraser' })).toBeVisible();

  await page.getByRole('tab', { name: /2\. Nhập vai/i }).click();
  await page.getByRole('button', { name: /Ghi âm giọng nói/i }).click();
  await expect(page.getByText(/Đang ghi âm/i)).toBeVisible();
  await page.getByRole('button', { name: /Đang ghi âm, chạm để dừng/i }).click();
  await expect(page.getByText(/Đã ghi âm lượt của bé/i)).toBeVisible();

  await page.getByRole('tab', { name: /3\. Chọn câu đáp/i }).click();
  await page
    .getByRole('group', { name: 'Chọn câu đáp' })
    .locator('button')
    .first()
    .click();
  await expect(page.getByText(/Tuyệt vời! Bé chọn đúng câu đáp rồi!/i)).toBeVisible();

  await page.getByRole('tab', { name: /4\. Nghe cả đoạn/i }).click();
  await page.getByRole('button', { name: 'Hoàn thành bài' }).click();
  await expect(page).toHaveURL(/\/practice\/d_t05_borrow_eraser\/done/);
  await expect(page.getByRole('heading', { name: 'Great job!' })).toBeVisible();

  // 3. S14 Story Reader -> S15 Quiz -> S16 Picture Map -> S17 Mind Map -> S18 Retell -> S06
  await page.goto('/story/st_t05_lost_pencil');
  await expect(page.getByRole('heading', { name: 'The Lost Pencil' })).toBeVisible();
  await page.getByRole('button', { name: 'pencil' }).click();
  await expect(page.getByRole('dialog', { name: /Nghĩa của từ pencil/i })).toBeVisible();
  await page.getByRole('button', { name: 'Trang 4' }).click();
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
  const pageTexts = [
    'A pencil on the desk.',
    'Look under the book.',
    'No pencil! Look behind the bag.',
    'Here! The pencil in the bag!',
  ];
  for (let i = 0; i < 4; i += 1) {
    await page
      .getByRole('button', {
        name: new RegExp(pageTexts[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
      })
      .click();
    await page.getByRole('button', { name: new RegExp(`^Ô ${i + 1}:`) }).click();
  }
  await expect(page.getByRole('button', { name: 'Kiểm tra thứ tự' })).toHaveCount(0);
  await expect(page.getByText(/Đúng thứ tự Đầu – Giữa – Cuối rồi/i)).toBeVisible();
  await page.getByRole('button', { name: 'Sang Mind Map' }).click();

  await expect(page).toHaveURL(/\/story\/st_t05_lost_pencil\/mind-map$/);
  await page.getByRole('button', { name: 'Đang điền nhánh' }).click();
  await page.getByRole('button', { name: 'look and find' }).click();
  await page.getByRole('button', { name: 'Sang Kể lại truyện' }).click();

  await expect(page).toHaveURL(/\/story\/st_t05_lost_pencil\/retell$/);
  await page.getByRole('button', { name: /Ghi âm giọng nói/i }).click();
  await expect(page.getByText(/Đang ghi âm giọng kể/i)).toBeVisible();
  await page.getByRole('button', { name: /Đang ghi âm, chạm để dừng/i }).click();
  await expect(page.getByText(/Đã lưu bản kể lại/i)).toBeVisible();
  await page.getByRole('button', { name: '3 sao' }).click();
  await page.getByRole('button', { name: 'Hoàn thành truyện' }).click();
  await expect(page).toHaveURL(/\/practice\/st_t05_lost_pencil\/done/);

  // Verify Story time station on S02 (t05) is now marked done
  await page.goto('/topic/t05');
  await expect(page.getByRole('button', { name: /Story time — Đã xong/i })).toBeEnabled();

  // 4. S19 Phonics: real words for all letters + CVC + Digraph + Rhyme
  await page.goto('/phonics');
  await page.getByRole('button', { name: 'Chữ I' }).click();
  await expect(page.getByText('kem')).toBeVisible();
  await page.getByRole('tab', { name: /2\. Ghép CVC/i }).click();
  await page.getByRole('button', { name: 'Chọn âm đầu b' }).click();
  await page.getByRole('button', { name: 'Chọn âm cuối g' }).click();
  await expect(page.getByText('cái cặp')).toBeVisible();
  await page.getByRole('tab', { name: /3\. Âm ghép/i }).click();
  await page.getByRole('button', { name: 'ship', exact: true }).click();
  await expect(page.getByText(/Đúng rồi! "ship" có âm sh/i)).toBeVisible();

  // 5. S20 Mini Games: Bingo win earns +2 stars
  await page.goto('/games/bingo');
  await page.getByRole('button', { name: 'Ô crayon' }).click();
  await expect(page.getByText(/BINGO! Bé nối đủ 3 ô thẳng hàng rồi!/i)).toBeVisible();

  // 6. S21 Missions: persists across page reloads in Dexie & earns +2 stars
  await page.goto('/missions');
  await page.getByRole('button', { name: 'Bé đã làm xong!' }).click();
  await expect(page.getByText('Chờ phụ huynh xác nhận')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Chờ phụ huynh xác nhận')).toBeVisible();

  await page.getByRole('button', { name: 'Phụ huynh xác nhận' }).click();
  await expect(page.getByText(/Bố mẹ đã xác nhận nhiệm vụ hôm nay/i)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Đã hoàn thành \(\+2 sao\)/i)).toBeVisible();

  // 7. S22 Pet: spends real Dexie stars, grows to stage 2, and persists across reloads
  await page.goto('/pet');
  await expect(page.getByRole('img', { name: 'Bé rùa mới nở cấp 1' })).toBeVisible();
  await page.getByRole('button', { name: /Cho ăn trái cây/i }).click();
  await page.getByRole('button', { name: /Cho ăn trái cây/i }).click();
  await expect(page.getByRole('img', { name: 'Bé rùa thám hiểm cấp 2' })).toBeVisible();
  await expect(page.getByText('30/90 điểm')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('img', { name: 'Bé rùa thám hiểm cấp 2' })).toBeVisible();
  await expect(page.getByText('30/90 điểm')).toBeVisible();

  // 8. S10 Progress shows saved Dialog & Retell recordings (via Gate -> S11 -> Tiến độ tab)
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
  await page.getByRole('link', { name: 'Tiến độ' }).click();
  await expect(page).toHaveURL(/\/parent$/);
  await expect(page.getByText('Bé Bông')).toBeVisible();
  await expect(page.getByText(/Hội thoại · Borrowing an Eraser/i)).toBeVisible();
  await expect(page.getByText(/Kể lại truyện · The Lost Pencil/i)).toBeVisible();
});
