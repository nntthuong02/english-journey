# DS00-TRY — review Claude vòng 2 — 05/12/2026

**Kết luận:** `PASS với sửa nhỏ` cho mục đích xem thử phong cách. Chưa đủ để làm chuẩn G-UI.
**Đã kiểm:** report, mở PNG S01 r2, preview icon và đảo. Chưa tự đọc lại node Figma.

## Cần sửa (vòng r3, P1)
| # | Vị trí | Vấn đề |
|---|---|---|
| 1 | S01 nền | Dải mờ phía trên cắt ngang mặt trời và mây, tạo hai đường ranh cứng (y≈206, y≈461) |
| 2 | S01 đảo | Đảo khoảng 90 px, nhãn to hơn đảo; nên tăng lên khoảng 150 px |
| 3 | S01 T04 | Trạng thái đang học chỉ là đĩa vàng mờ, cần viền sáng rõ và đảo to hơn |
| 4 | S01 T02 | Badge "3" nằm rời đảo |

## Nợ (P2)
- Tên đảo "Hello & Me", "Classroom" khác docs/02 ("Greetings & me", "Classroom commands"): Owner chọn tên ngắn hay tên gốc.
- Hoa dâm bụt lặp trên mọi icon, rối khi hiển thị nhỏ.
- `assets-src/.vendor` (Pillow 17 MB) do Codex không gọi được `py` trong sandbox: không commit, xoá khi môi trường Codex có Python.
- Claude đã bỏ cảnh báo "không chia hết lưới" trong tools/sprite_slicer.py (vô hại).

## Bạn cần xem
- [S01/Default/Tablet (3:54)](https://www.figma.com/design/KkhlR6CjkTi9HAT4SZOLpQ?node-id=3-54)
- `design/exports/DS00-TRY/S01-Default-Tablet-r2.png`

## Prompt sửa (giao cho Codex, sau khi Owner xem)
```text
Bạn là CODEX DESIGNER. Task DS00-TRY vòng r3, file Figma KkhlR6CjkTi9HAT4SZOLpQ, frame 3:54. Giữ thay đổi chưa commit. Nhận writer khi HANDOFF ghi NONE, xong trả NONE. Không tạo ảnh mới.
1. Bỏ dải mờ phía trên; nền liền mạch, chỉ đặt tấm trắng bo tròn sau tiêu đề; mặt trời không bị cắt.
2. Đảo hiển thị khoảng 150 px, nhãn không đè đảo, không tràn khung.
3. T04: viền sáng vàng rõ quanh đảo, đảo to hơn 15%.
4. Badge "3" gắn sát góc trên phải đảo T02.
Xuất S01-Default-Tablet-r3.png, mở kiểm tra, report reviews/DS00-TRY-r3-report.md (dòng 1 STATUS:), thêm dòng HANDOFF.
```
