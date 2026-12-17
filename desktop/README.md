# ZaloWeb Desktop

App PC Electron: mục 1 nhập nhiều proxy HTTP/SOCKS5, chọn proxy, tối đa 6 dòng nick/proxy, đăng nhập QR trong webview; mục 2 Quản Lý Zalo chỉ mở một nick. Mỗi nick partition riêng, proxy áp cho phiên, password proxy không lưu.

## Tự cập nhật

App kiểm tra GitHub Releases của `mrvuvan/ZaloWeb` khi mở và khi bấm **Kiểm tra cập nhật**. Có bản mới: tải `ZaloWeb-Desktop-Windows.zip` + `.sha256`, kiểm SHA-256, giải nén staging trong thư mục dữ liệu người dùng, đóng app, chép đè thư mục app rồi mở bản mới. Dữ liệu phiên/profile nằm ngoài thư mục app nên không bị ghi đè.

## Chạy lần đầu

Giải nén ZIP, mở `win-unpacked/ZaloWeb.exe`. Các lần sau app tự cập nhật từ GitHub Releases.
