# 06 — Data schema

Nội dung tĩnh nằm ở `data/*.json` (Codex soạn, Claude review). App đọc lúc build (import JSON) và cache cho offline. Tiến độ người dùng nằm trong IndexedDB (Dexie). Mọi `id` dạng `snake_case`, **bất biến** sau khi phát hành (tiến độ SRS gắn vào id).

Định nghĩa TypeScript chuẩn đặt ở `src/content/types.ts` (task FE02). Kiểm tra dữ liệu bằng `npm run validate:data` (zod, task FE02): sai cấu trúc thì build fail.

## 1. `data/topics.json`

```json
[{ "id": "t05", "order": 5, "title": "School things", "titleVi": "Đồ dùng học tập",
   "color": "#5AA9E6", "island": "img/islands/t05.webp", "pack": "core" }]
```

## 2. `data/words.json`

```json
{
  "id": "pencil_case",
  "word": "pencil case",
  "topic": "t05",
  "pack": "core",
  "pos": "noun",
  "ipa": "/ˈpen.səl ˌkeɪs/",
  "syllables": ["pen", "cil", "case"],
  "phonicsFocus": ["c"],
  "vi": "hộp bút",
  "example": { "en": "My pencil case is blue.", "vi": "Hộp bút của mình màu xanh.", "id": "s_pencil_case_1" },
  "image": { "kind": "object", "hint": "a zipped blue fabric pencil case with a pencil peeking out", "file": "pencil_case" },
  "audio": { "normal": "audio/words/pencil_case.mp3", "slow": "audio/words/pencil_case_slow.mp3" },
  "confusables": ["pencil", "pen"],
  "level": 1
}
```

- `pack`: `core` (500) | `ioe` (300).
- `image.kind`: `object` | `scene` | `none` (xem `02` cột img). `hint` viết bằng tiếng Anh, mô tả cụ thể để AI vẽ đúng và nhất quán.
- `phonicsFocus`: chữ/âm ưu tiên ẩn trong bài L2/L3.
- `confusables`: từ dễ nhầm, dùng làm đáp án nhiễu.
- `level`: 1 (dễ) – 3 (khó), dùng cho IOE.

## 3. `data/sentences.json`

```json
{ "id": "p_t05_whats_this", "topic": "t05", "pattern": "What's this? → It's a ___.",
  "lines": [ { "id": "s_t05_1", "en": "What's this?", "vi": "Đây là cái gì?" },
             { "id": "s_t05_2", "en": "It's a pen.", "vi": "Đó là cái bút.", "slots": { "pen": "word:pen" } } ] }
```

## 4. `data/dialogs/<id>.json`

```json
{ "id": "d_t05_borrow", "topic": "t05", "title": "Can I borrow your eraser?",
  "characters": [ { "id": "minh", "name": "Minh", "voice": "boy" }, { "id": "lily", "name": "Lily", "voice": "girl" } ],
  "scene": "img/dialogs/d_t05_borrow.webp",
  "lines": [ { "id": "l1", "by": "minh", "en": "Lily, can I borrow your eraser?", "vi": "Lily ơi, cho mình mượn cục tẩy nhé?", "audio": "audio/dialogs/d_t05_borrow_l1.mp3" },
             { "id": "l2", "by": "lily", "en": "Sure. Here you are.", "vi": "Được chứ. Của bạn đây." },
             { "id": "l3", "by": "minh", "en": "Thank you!", "vi": "Cảm ơn bạn!" } ],
  "choose": [ { "after": "l1", "options": ["Sure. Here you are.", "I'm six.", "It's red."], "answer": 0 } ] }
```

## 5. `data/stories/<id>.json`

```json
{ "id": "st_t10_hungry_cat", "topic": "t10", "title": "The Hungry Cat", "knownWordRatio": 0.93,
  "pages": [ { "n": 1, "image": "img/stories/st_t10_hungry_cat/1.webp",
               "text": "This is Tom. Tom is a cat.", "words": ["this", "cat"], "audio": "…", "timings": [[0, 0.4], [0.4, 0.7]] } ],
  "quiz": [ { "q": "Who is hungry?", "qVi": "Ai bị đói?", "type": "who", "options": ["img:cat", "img:dog", "img:bird"], "answer": 0 } ],
  "pictureMap": { "slots": ["beginning", "middle", "middle", "end"], "pages": [1, 3, 4, 6] },
  "mindMap": { "center": { "label": "Tom", "image": "img/words/cat.webp" },
               "branches": [ { "key": "who", "label": "Who?", "items": ["a cat"] },
                             { "key": "where", "label": "Where?", "items": ["in the kitchen"] },
                             { "key": "what", "label": "What?", "items": ["hungry", "fish"] },
                             { "key": "feeling", "label": "Feeling?", "items": ["happy"] } ] },
  "retell": { "level1": ["Tom is a ___.", "Tom is ___.", "Tom eats a ___."], "level2": ["cat", "hungry", "fish", "happy"] } }
```

`timings`: mốc [bắt đầu, kết thúc] (giây) của từng từ để highlight karaoke. Sinh từ TTS có word timestamps, hoặc chia đều theo âm tiết khi chưa có.

## 6. `data/ioe/questions/*.json`

```json
{ "id": "q06_0123", "type": "Q6", "topic": "t13", "level": 2, "skill": "grammar:a_an",
  "stem": "I have ___ orange.", "image": "img/words/orange.webp", "audio": null,
  "options": ["a", "an", "the", "two"], "answer": 1,
  "explainVi": "Trước từ bắt đầu bằng nguyên âm a, e, i, o, u dùng 'an'." }
```

Q1–Q4, Q7, Q8 được **sinh lúc chạy** từ `words.json` (`src/ioe/generators/`), không lưu sẵn. `data/ioe/exam-config.json`: số câu, thời gian, tỉ lệ từng dạng cho mỗi cấp đề (cấu hình được).

## 7. `data/videos.json`

```json
{ "id": "v_t12_broccoli", "youtubeId": "<11 ký tự>", "channel": "Super Simple Songs", "title": "Do You Like Broccoli Ice Cream?",
  "topic": "t12", "level": 1, "embeddable": true, "checkedAt": "2026-12-10",
  "segments": [ { "id": "g1", "start": 12.4, "end": 15.1, "text": "Do you like broccoli ice cream?", "vi": "Bạn có thích kem bông cải không?", "viSource": "machine", "role": null } ],
  "dubRole": null, "keywords": ["like", "ice cream"] }
```

`vi` (nghĩa tiếng Việt) tuỳ chọn; `viSource` là `"caption"` (phụ đề có sẵn) hoặc `"machine"` (dịch máy, cần soát). Xem D-022.

`embeddable` phải được kiểm tra thật (oEmbed hoặc thử nhúng). Không có `youtubeId` thật thì để `null` và ghi TODO, không bịa.

## 8. `data/show-and-tell.json`

```json
{ "id": "sat_my_pet", "topic": "t10", "title": "My pet",
  "frame": { "open": "Hello everyone! My name is {name}.", "intro": "Today I'll show you my {thing}.", "close": "Thank you for listening! Bye-bye!" },
  "level1": [ { "template": "It's a {animal}.", "choices": { "animal": ["dog", "cat", "rabbit", "fish"] } },
              { "template": "It's {color}.", "choices": { "color": ["brown", "white", "black", "orange"] } },
              { "template": "It can {action}.", "choices": { "action": ["run", "jump", "swim", "fly"] } } ] }
```

## 9. IndexedDB (Dexie) — tiến độ trên máy

| Bảng | Khoá | Trường chính |
|---|---|---|
| `profiles` | `id` | name, avatar, createdAt, settings (dailyLimitMin, voiceRate) |
| `wordProgress` | `[profileId+wordId]` | box (1–5), due (ISO date), seen, correct, wrong, lastLevel (L1–L7), letterErrors {"b>d": 2} |
| `sessions` | `id` | profileId, type, topicId, startedAt, endedAt, stars, items[] |
| `recordings` | `id` | profileId, kind (card/dialog/retell/shadow/showtell), refId, blob, createdAt, parentStars |
| `rewards` | `[profileId+stickerId]` | earnedAt |
| `ioeResults` | `id` | profileId, examId, score, byType {Q1: [đúng, tổng]}, durationSec |
| `mistakes` | `[profileId+questionKey]` | firstWrongAt, nextAsk, count |
| `missions` | `[profileId+date]` | missionId, doneByChild, confirmedByParent |

Có chức năng xuất/nhập JSON tiến độ (sao lưu thủ công) ở trang phụ huynh.
