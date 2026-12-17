# ZaloWeb Companion

Prototype không thuê VPS: trang web vẫn là nơi thao tác; extension chạy trong profile Chrome của người dùng, mở Zalo Web chính thức, chụp khung đăng nhập và trả ảnh về trang ZaloWeb để QR hiện ngay trong giao diện.

## Cài thử
1. Mở `chrome://extensions`, bật Developer mode.
2. Load unpacked thư mục `extension/`.
3. Mở https://mrvuvan.github.io/ZaloWeb/ , chọn proxy/nick rồi bấm Quét QR đăng nhập.

## Giới hạn đã biết
- Mỗi nick đồng thời cần profile Chrome riêng; extension trong một profile dùng chung phiên Zalo của profile đó.
- `chrome.proxy` áp cho cả profile, không tách proxy theo từng tab/nick trong cùng profile.
- Prototype chưa tự cắt đúng vùng QR và chưa nhận diện đã đăng nhập; cần test trên Chrome thật của người dùng.
- Không đọc cookie/token, không mô phỏng giao thức Zalo.
