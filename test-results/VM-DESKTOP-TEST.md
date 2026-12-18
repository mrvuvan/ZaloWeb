# ZaloWeb PC v0.5.4 — VM Electron test (18/12/2026)

User chốt mô phỏng v0.5.4, build PC để tải/test trực tiếp. Nội dung từng hạng mục đã chốt có đầy đủ trong app, không chỉ khung mô phỏng.

## Hồi quy đầy đủ: 46/46 đạt
- 1. Tài khoản Zalo: thêm proxy HTTP, nhập hàng loạt SOCKS5 đủ 3 định dạng, mật khẩu proxy không lưu, tối đa 6 nick/proxy, webview chat.zalo.me partition riêng từng nick, session.resolveProxy xác nhận proxy áp phiên nick.
- 2. Quản Lý Zalo: khóa mở nick thứ hai khi một nick đang mở, đóng rồi mở tiếp partition riêng, xóa dòng nick/proxy.
- Phiên bản hiển thị 0.5.4, nút Kiểm tra cập nhật phản hồi.
- 3. Bạn bè thêm chiến dịch: bố cục trái cấu hình hẹp/phải nick+dữ liệu, không trường thời gian/cách chạy, Tải bạn bè đủ cột, lọc, chọn tất cả theo tập đã lọc, panel đối tượng đã thêm/bỏ chọn.
- Quản lý chiến dịch: ngày bắt đầu, giờ:phút tương lai Chờ giờ, Chạy luôn hôm nay đã chọn, sửa giãn cách 45-45 giây hàng đợi tôn trọng mốc, chọn tất cả + tạm dừng hàng loạt, ngày bắt đầu tương lai không nhắc quá giờ, quá giờ mở lại nhắc bật thủ công/bỏ qua hôm nay, sang ngày mới reset giữ lịch sử/giờ.
- 4. Nhóm thêm chiến dịch: Tải nhóm nhãn số thành viên, Tải thành viên tương tác đủ cột số lần/từ khóa/tương tác gần nhất/vai trò/thành viên của nhóm, lọc số lần+từ khóa.

## Phần mới v0.5.4: 16/16 đạt
- Menu 1-5 + Quản lý chiến dịch cuối; mục 5 Load nhóm theo link khung chờ phát triển sau, không input/button.
- Setup Bạn bè/Nhóm không còn Load theo link/Tải từ link.
- Nhiều mẫu tin: thêm 3 mẫu, xóa đánh số lại, quay vòng Mẫu 1→2→3→1, tasks [0,1,2,0] không lặp liên tục, Quản lý chiến dịch hiện quay vòng + mẫu tiếp theo.
- Tag/Mẫu tin hồi quy, áp mẫu vào nội dung.

## Updater: 3/3 đạt
version compare, pick release assets, sha256/find app dir.

Chưa chứng minh Windows thật: QR quét đăng nhập, proxy thật, icon .exe/taskbar, vòng tự cập nhật chép đè. Hàng đợi thủ công/mô phỏng, chưa tự gửi/kết bạn/mời hàng loạt thật, không bóc thành viên ẩn.
