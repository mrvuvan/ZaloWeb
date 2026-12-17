# ZaloWeb PC — test trong VM Linux

Ngày: 18/12/2026. Bản VM: `~/workspace/zaloweb-vm-test/` (Electron 33.4.11 + Xvfb, chạy thật `src/main.js`/`preload.js`/`index.html`, harness `test-main.js`).

## Kết quả: 17/17 đạt

1. Cửa sổ Electron tạo được, phiên bản hiện 0.2.0.
2. Thêm proxy HTTP; password proxy không lưu vào localStorage.
3. Nhập hàng loạt SOCKS5 đủ 3 định dạng `host:port`, `user:pass@host:port`, `host:port:user:pass`.
4. Tối đa 6 nick/proxy (bấm thêm lần 7 bị chặn).
5. Quản Lý Zalo hiện nick đã xác nhận đăng nhập.
6. Mở nick tạo webview `chat.zalo.me` với partition riêng `persist:zaloweb-<proxyId>-<accountId>`; `session.resolveProxy` chứng minh proxy đã áp: `PROXY proxy1.example.test:8080`.
7. Khi một nick đang mở, nút mở nick khác bị khóa và bấm đăng nhập nick khác bị chặn bằng cảnh báo.
8. Đóng nick rồi mở nick tiếp theo được, partition riêng của nick đó.
9. Xóa dòng nick và xóa proxy đạt.
10. Nút Kiểm tra cập nhật phản hồi; trong VM fetch GitHub lỗi SSL egress (`ERR_SSL_WRONG_VERSION_NUMBER`) nên hiện thông báo chưa kiểm tra được, không treo app. Test updater đơn vị 3/3 đạt.

Bằng chứng: `vm-desktop-test.json`, `vm-desktop-test.png` (khung webview trống vì proxy test là dữ liệu giả `proxy1.example.test`, tunnel thất bại đúng kỳ vọng).

## Chưa chứng minh

- QR hiện và quét đăng nhập thật trong webview (không đăng nhập nick thật theo quy định test).
- Proxy thật áp đúng đường mạng trên Windows.
- Icon trên `.exe`/taskbar/shortcut Windows.
- Vòng tự cập nhật tải ZIP, chép đè và mở lại trên Windows thật; GitHub Release chưa có bản phát hành để updater tải.
