# ZaloWeb Desktop VM test

Electron thật trong VM Linux (Xvfb), harness tự bấm qua luồng app PC v0.3.0.

- Kết quả: 25/25 đạt (xem vm-desktop-test.json).
- Hồi quy mục 1-2: proxy HTTP/SOCKS5, nhập hàng loạt 3 định dạng, password không lưu, tối đa 6 nick/proxy, webview partition riêng, proxy áp đúng phiên, Quản Lý Zalo khóa nick thứ hai, đóng rồi mở nick tiếp theo, xóa nick/proxy, nút kiểm tra cập nhật.
- Menu mới: mục 3 Bạn bè và mục 4 Nhóm hiện lưới dự án chính/đề xuất; mở dự án con, tạo hàng đợi thủ công lọc trùng/chia đều nick, đánh dấu đã xử lý, quay lại danh sách dự án.
- Updater đơn vị: 3/3 đạt.
- Chưa chứng minh trên Windows thật: QR hiện/quét đăng nhập, proxy thật, icon .exe/taskbar, vòng tự cập nhật chép đè/mở lại.
