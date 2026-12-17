# ZaloWeb Server

Backend cho mô hình web hoàn toàn: giao diện web gọi API, máy chủ giữ phiên trình duyệt riêng cho từng nick/proxy và trả khung QR về trang web. Không dùng thư viện mô phỏng giao thức, không đọc cookie/token Zalo.

## Biến môi trường

- `ZALOWEB_API_TOKEN` bắt buộc cho mọi `/api/*` (Bearer token, tự tạo chuỗi dài ngẫu nhiên, không commit).
- `ZALOWEB_CORS_ORIGIN=https://mrvuvan.github.io` (nhiều origin cách nhau dấu phẩy).
- `ZALOWEB_MAX_SESSIONS=6`, `ZALOWEB_SESSION_TTL_MS=900000` (phiên tự đóng sau TTL).
- `HOST`, `PORT`, `ZALOWEB_DATA_DIR`.

## Chạy một chạm bằng Docker/VPS

```bash
cd server
export ZALOWEB_API_TOKEN='chuoi-dai-ngau-nhien'
docker compose up -d --build
curl http://127.0.0.1:4319/health
```

Đặt reverse proxy HTTPS (Caddy/Nginx) trỏ tới `127.0.0.1:4319`, rồi nhập địa chỉ API HTTPS + token vào mục 1 trên trang web. Khuyến nghị VPS tối thiểu 2 GB RAM cho 1–2 Chromium, 4 GB cho 6 nick.

## API

- `GET /health` công khai, không chứa bí mật.
- `POST /api/sessions` + Bearer token: `{proxyId, accountId, proxy:{protocol,host,port,username,password}}`.
- `GET /api/sessions/:id` trả `state`: `waiting_qr|logged_in|expired|error`.
- `GET /api/sessions/:id/qr` trả trạng thái + ảnh PNG vùng QR/khung đăng nhập.
- `DELETE /api/sessions/:id` đóng phiên.

Password proxy chỉ dùng khi tạo phiên, không ghi file/log. QR/cookie không ghi log. Profile nằm trong volume dữ liệu, không commit.

## Hosting đã chuẩn bị

- Render: `render.yaml` ở gốc repo (Docker, health check, token tự sinh). Gói Free 512 MB RAM, ngủ sau 15 phút không traffic, không đĩa bền vững: chỉ thử 1 phiên, dễ OOM/mất profile.
- Railway: `railway.json` (Dockerfile `server/Dockerfile`). Cần đặt biến môi trường trong Railway; gói Free/Trial RAM 0,5–1 GB, ngủ/giới hạn credit: chỉ thử nghiệm.
- Fly.io: `fly.toml` (1 GB, Singapore, auto-stop). Cần `fly secrets set ZALOWEB_API_TOKEN=...`; tài khoản mới không card bị giới hạn trial ngắn, chạy bền cần thẻ/VPS.
- Oracle Always Free/VPS: dùng docker-compose; Arm 2 OCPU/12 GB đủ cho Chromium nếu còn capacity và có tài khoản, nhưng đăng ký cần thẻ xác minh.

GitHub Pages/Actions không chạy backend 24/7 và không giữ phiên Chromium bền vững.
