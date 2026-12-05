# FE01 — review Claude vòng 1 — 05/12/2026

**Kết luận:** `PASS với nợ`
**Đã kiểm:** chạy lại format:check, lint, test (2/2), build, e2e (1/1): đều rc=0. Đọc router và playwright config. Không thấy file docs/prompts/tools/data bị agy sửa (docs/10 là Claude sửa).

## Nợ (P2)
- Chỉ có 2 unit test mẫu và 1 e2e; `validate:data`, `tokens` còn là TODO (đúng kế hoạch FE02/FE05).
- `vite-plugin-pwa@2.0.0`: kiểm lại khi làm PWA offline (FE17).
- Route mới có S00–S12; S13–S33 thêm theo giai đoạn.

## Cập nhật
- Backlog: FE01 → DONE.
