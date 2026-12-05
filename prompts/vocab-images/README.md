# Tạo ảnh từ vựng bằng Gemini web
1. Mở `PROMPTS.md`, copy từng khối vào Gemini (mỗi khối một ảnh; nên mở chat mới sau vài ảnh nếu phong cách trôi).
2. Tải ảnh, đổi tên đúng mã (vd `v_t01_a.png`), bỏ vào `assets-src/sheets/`.
3. Cắt (chạy ở thư mục dự án):
   `py -I tools/sprite_slicer.py batch --sheets assets-src/sheets --manifests assets-src/manifests/vocab`
   `py -I tools/sprite_slicer.py preview --dir public/img/words --out assets-src/preview/words.png`
4. Hoặc chỉ cần bỏ ảnh vào thư mục rồi nhắn Claude "cắt và review ảnh".

Ô cuối để trống: logo mờ góc dưới phải của Gemini (nếu có) rơi vào ô này và không bị cắt vào ảnh nào.
Kiểm kỹ: số đếm (AI hay vẽ sai số lượng), chữ lọt vào ảnh, hình tràn ô.
Làm lại một ảnh: thêm `--overwrite` khi cắt.
