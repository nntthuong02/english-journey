# CT01 — review Claude vòng 1 — 05/12/2026
**Kết luận:** `CHANGES_REQUESTED`. Cấu trúc đạt (Claude chạy tools/check_words.py rc=0, 500 từ khớp docs/02). Không chặn FE02/FE03.
| # | Mức | Vấn đề |
|---|---|---|
| 1 | P0 | Câu ví dụ theo khuôn, nhiều câu sai/vô nghĩa: "I eat a corn", "I see a vegetable", "This is my floor" |
| 2 | P1 | image.hint theo khuôn, có chỗ bị thay chuỗi hỏng ("centeW"). Dùng mô tả ở prompts/vocab-images/hints.txt |
| 3 | P1 | phonicsFocus "go out" = "oo" không có trong từ; soát các focus khác (tiger, fruit) |
| 4 | P1 | IPA chưa đối chiếu từ điển: soát lại từng chủ đề |
