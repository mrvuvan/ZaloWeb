# ZaloWeb Desktop

App PC Electron: mục 1 nhập nhiều proxy HTTP/SOCKS5, chọn proxy, tối đa 6 dòng nick/proxy, đăng nhập QR trong webview; mục 2 Quản Lý Zalo chỉ mở một nick. Mỗi nick partition riêng, proxy áp cho phiên, password proxy không lưu.

## Tự cập nhật

App kiểm tra GitHub Releases của `mrvuvan/ZaloWeb` khi mở và khi bấm **Kiểm tra cập nhật**. Có bản mới: tải `ZaloWeb-Desktop-Windows.zip` + `.sha256`, kiểm SHA-256, giải nén staging trong thư mục dữ liệu người dùng, đóng app, chép đè thư mục app rồi mở bản mới. Dữ liệu phiên/profile nằm ngoài thư mục app nên không bị ghi đè.

## Chạy lần đầu

Giải nén ZIP, mở `win-unpacked/ZaloWeb.exe`. Các lần sau app tự cập nhật từ GitHub Releases.

## Cấu trúc menu v0.3.0

1. Tài khoản Zalo — proxy, tối đa 6 nick/proxy, QR trong app.
2. Quản Lý Zalo — chỉ mở một nick.
3. Bạn bè — dự án chính: Nhắn tin, Mời vào nhóm. Đề xuất thêm: Nhắn tin theo số điện thoại, Kết bạn theo số điện thoại, Kết bạn theo gợi ý, Thu hồi kết bạn, Xóa bạn bè, Lọc người dùng, Backup bạn bè, Quản lý Tag, Mẫu tin nhắn.
4. Nhóm — dự án chính: Nhắn tin, Kết bạn, Mời vào nhóm. Đề xuất thêm: Tham gia nhóm, Nhắn tin nhóm, Rời nhóm, Lịch trình, Rà soát người đã tương tác công khai, Quản lý Tag, Mẫu tin nhắn.

Mỗi dự án con mở màn hình riêng với khung chiến dịch dùng chung và hàng đợi thủ công/mô phỏng; chưa tự gửi/kết bạn/mời hàng loạt thật.
