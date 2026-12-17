# ZaloWeb Server

Backend tối thiểu cho mô hình web hoàn toàn: giao diện web gọi API, máy chủ giữ phiên trình duyệt riêng cho từng nick/proxy và trả khung hình QR về trang web.

## Chạy thử

```bash
cd server
npm install
npx playwright install chromium
npm start
```

Mặc định nghe `127.0.0.1:4319`, kiểm tra `GET /health`.

## API

- `POST /api/sessions` với `{proxyId, accountId, proxy:{protocol,host,port,username,password}}`
- `GET /api/sessions/:id/qr` trả trạng thái và ảnh PNG khung đăng nhập dạng data URL
- `DELETE /api/sessions/:id` đóng phiên trình duyệt

Password proxy chỉ gửi cho phiên tạo kết nối, không ghi vào file/log. Profile trình duyệt nằm trong `server/data/profiles/` và không được commit.

## Triển khai VPS

Đặt sau HTTPS reverse proxy, đặt `HOST=127.0.0.1`, `PORT=4319`, `ZALOWEB_CORS_ORIGIN=https://mrvuvan.github.io`. Sau đó nhập địa chỉ API HTTPS vào giao diện web.
