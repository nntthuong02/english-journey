Bạn là ANTIGRAVITY (đọc AGENTS.md). Task FIXCHECK. Thư mục G:\Workspace\html\English (git). KHÔNG commit/push (Claude làm sau khi review).
Lỗi Owner báo: "Chọn đáp án thì phải nhận ngay thay vì phải ấn thêm check" ở nhiều bài.
Yêu cầu:
1. Rà TẤT CẢ màn bài tập/quiz trong src/features (kể cả quiz truyện, luyện IOE, phonics, mẫu câu, hội thoại, điền/nối chữ). Tìm mọi nơi cần bấm Check/Kiểm tra/Nộp sau khi đã chọn.
2. Câu một lựa chọn: bấm đáp án là chấm ngay, hiện đúng/sai (màu + âm/feedback sẵn có), bỏ nút Check. Nút sang câu tiếp vẫn giữ nếu đang có. Chặn bấm lặp làm cộng điểm/sao hai lần.
3. Bài nhiều phần (ghép chữ, sắp xếp từ, điền nhiều ô, nối cặp): tự chấm ngay khi điền đủ ô cuối / ghép xong cặp; bỏ nút Check. Sai thì cho làm lại như hành vi hiện tại.
4. Ngoại lệ: thi thử có tính giờ (mock exam) chỉ ghi nhận lựa chọn ngay, KHÔNG lộ đúng/sai trước khi nộp; nút nộp toàn bài và cổng phụ huynh giữ nguyên.
5. Cập nhật unit test và e2e theo hành vi mới; thêm test cho việc không cộng điểm hai lần.
Nghiệm thu: npm run lint, test, build, e2e đều qua. Không chụp ảnh. Tiết kiệm token.
Report reviews/FIXCHECK-report.md (dòng 1 STATUS:), liệt kê từng màn: trước/sau. Thêm 1 dòng HANDOFF.md.
