Bạn là ANTIGRAVITY (đọc AGENTS.md). Task FIXROLLUP. Thư mục dự án G:\Workspace\html\English. Giữ thay đổi chưa commit, không commit.
Vấn đề: Windows (Application Control) chặn file không ký node_modules/@rollup/rollup-win32-x64-msvc/rollup.win32-x64-msvc.node nên test/build/dev không chạy.
Owner chọn: dùng bản WebAssembly chính thức bằng npm overrides trong package.json ("rollup": "npm:@rollup/wasm-node@<đúng phiên bản rollup đang khoá>"), cài lại bằng npm.
KHÔNG thay đổi cài đặt bảo mật Windows, không tắt Smart App Control, không tìm cách nạp file bị chặn. Nếu còn thư viện native khác bị chặn: chỉ thay bằng bản WASM/JS chính thức của chính dự án đó; không được thì ghi STATUS: BLOCKED và nêu tên file.
Nghiệm thu: npm run lint, test, build đều qua; `npm run dev` khởi động và trả trang (kiểm bằng một request rồi tắt server). Không chạy e2e, không chụp ảnh.
Report reviews/FIXROLLUP-report.md (dòng 1 STATUS:), thêm 1 dòng HANDOFF.md. Tiết kiệm token: chỉ đọc file cần thiết.
