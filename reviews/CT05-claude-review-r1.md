# CT05 — review Claude — 05/12/2026
**Kết luận:** `PASS với nợ`. 300 từ IOE không trùng 500 từ cơ bản, 360 câu hỏi (6 dạng x 60), không BOM. Chưa soát đúng/sai từng câu.
| Mức | Nợ |
|---|---|
| P1 | Vị trí đáp án lệch: Q9 đáp án đúng luôn ở vị trí 0 (60/60), Q11 45/60 ở vị trí 0. App PHẢI xáo trộn options khi hiển thị (đưa vào task UI IOE), và sửa dữ liệu ở đợt nội dung sau |
| P2 | Q9 tham chiếu ảnh từ chưa có (gói IOE chưa có ảnh) |

## Bổ sung (phát hiện nhờ UI23)
- P0: words-ioe.json và q5/q9/q10/q11 bị mojibake tiếng Việt (lần review trước bỏ sót). Đã giao vào CT08.
