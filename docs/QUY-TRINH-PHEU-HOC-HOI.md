# Quy trình phễu học hỏi ZaloWeb

Mục tiêu: mỗi hạng mục sau làm nhanh hơn và chính xác hơn, bám thao tác thật của tool mẫu và chốt của user, không phỏng đoán giao diện.

## Phễu bắt buộc cho mỗi hạng mục

1. **Quan sát tool mẫu thật**
   - Mở đúng mục và phần **Tạo mới/Thêm**, không chỉ xem danh sách.
   - Thao tác theo thứ tự người dùng thật: chọn nick, bấm nút tải, chọn nhóm/bạn bè/thành viên, lọc, tích chọn, lưu.
   - Ưu tiên ca dữ liệu lớn để thấy phân trang, chọn tất cả mọi trang, trạng thái khóa/mở nút.
   - Chỉ quan sát cấu trúc; không ghi tên, SĐT, avatar hay nội dung thật; không gửi/kết bạn/mời/rời/tham gia, không lưu/chạy chiến dịch thật.

2. **Ghi bằng chứng thao tác**
   - Bố cục: tỉ lệ cột, khối trên/dưới, vị trí nút Lưu.
   - Luồng: nút nào nạp dữ liệu nào, thứ tự bắt buộc, nút khóa khi nào.
   - Bảng: cột, ô tìm kiếm theo cột, bộ lọc, checkbox, chọn tất cả áp dụng trang hiện tại hay mọi trang.
   - Cách danh sách vào chiến dịch: tích tại chỗ hay thêm sang panel riêng; số lượng đã chọn hiển thị ở đâu.

3. **Đối chiếu chốt của user**
   - Mục 3 Bạn bè và 4 Nhóm chỉ thêm chiến dịch; bỏ thời gian/cách chạy khỏi form.
   - Quản lý chiến dịch không đánh số, nằm cuối menu, quyết định ngày bắt đầu, giờ:phút hàng ngày, giãn cách hành động, giới hạn ngày, chạy luôn hôm nay, quá giờ nhắc bật thủ công, chọn tất cả và thao tác hàng loạt.
   - Điểm khác tool mẫu phải ghi rõ lý do. Ví dụ: tool mẫu tải toàn bộ thành viên; ZaloWeb tải **thành viên tương tác**, thêm cột số lần tương tác, từ khóa khớp, tương tác gần nhất và panel **Thêm vào chiến dịch** rõ số lượng/bỏ chọn.
   - Không bóc thành viên ẩn; chỉ dùng danh sách được quyền xem/tương tác công khai; hàng đợi thủ công/mô phỏng cho tới khi có cơ chế thật được chốt.

4. **Mô phỏng trước build**
   - Cập nhật tab mô phỏng trực tiếp và file mô phỏng cùng giao diện app.
   - User xem, sửa và chốt giao diện trên mô phỏng.
   - Chưa chốt thì chưa build PC cuối.

5. **Test VM**
   - Chạy Electron thật trong VM, bấm qua luồng chính và hồi quy mục trước.
   - Kiểm riêng: chọn tất cả theo tập đã lọc, panel đã chọn, bỏ chọn, tạo chiến dịch, lưu bền, quá giờ, giãn cách.
   - Ghi số test đạt/fail và bằng chứng vào `test-results/`.

6. **Build và bàn giao**
   - Chỉ build PC cuối sau khi user chốt mô phỏng.
   - Đẩy GitHub gộp ít lần ghi nhất; ghi commit, SHA-256 gói, cách mở lần đầu.
   - Nêu rõ phần chưa chứng minh trên Windows thật: QR/proxy/icon/cập nhật.

7. **User cài test và sửa**
   - User cài bản thật, báo điểm lệch.
   - Sửa trên mô phỏng trước, user chốt lại, test VM hồi quy, rồi build bản tiếp theo.

8. **Ghi bài học**
   - Sau mỗi vòng, bổ sung vào tài liệu này: thao tác thật đã học, lỗi phỏng đoán đã tránh, kiểm tra mới phải thêm vào VM.
   - Hạng mục sau bắt đầu từ bước 1 của phễu, tái dùng khung/bảng/nút đã chứng minh.

## Bằng chứng tool mẫu đã rà 18/12/2026

- Danh sách chiến dịch: Thêm/Xoá; bảng checkbox, tên, trạng thái, tiến độ, thời gian, hành động.
- Form Tạo mới: trái cấu hình hẹp khoảng 1/3; phải bảng chọn dữ liệu rộng khoảng 2/3 xếp trên/dưới; Lưu ở cuối khối trái.
- Không có nút thêm sang bên/panel đã chọn riêng trong tool mẫu: tích checkbox ngay trong bảng phải, dòng đã chọn là danh sách chiến dịch, rồi Lưu.
- Bảng nick: checkbox, SĐT có tìm kiếm, Tên có tìm kiếm, Chiến dịch đang chạy; nút Tải ở góc phải khối nick.
- Nhắn tin theo bạn bè: trái tên/nội dung/Mẫu/ảnh; phải trên nick + Tải bạn bè; phải dưới bạn bè + Chọn tất cả; cột checkbox/hình/tên tìm/bạn của/phân loại lọc/ngày tải/SĐT.
- Mời bạn bè vào nhóm: bố cục 2x2; phải trên nick + một nút Tải nhóm và bạn bè nạp cả hai; trái dưới nhóm có tìm tên, Chọn tất cả, Tìm kiếm, tên nhóm kèm nhãn số thành viên/nhóm của/phân loại; phải dưới bạn bè.
- Nhắn tin/Kết bạn theo thành viên nhóm: radio Load theo nhóm/link; theo nhóm phải trên nick + Tải nhóm, trái dưới nhóm + Tải thành viên, phải dưới thành viên + Chọn tất cả; cột thành viên checkbox/hình/tên tìm/vai trò lọc/thành viên của nhóm. Nhóm 1000 tải 999 bản ghi, 20/trang, Chọn tất cả chọn mọi trang và đổi thành Huỷ chọn tất cả.
- Nhắn tin nhóm: nick + Tải nhóm, bảng nhóm chọn tại chỗ, Lọc trùng nhóm, Mention @All.
- Tham gia nhóm: nhập/import link nhóm rồi tích chọn, Chia đều/Tham gia hết, Lọc trùng nhóm.
- Rời nhóm: thao tác trực tiếp 2 cột, không Thêm/Lưu.
- Tool mẫu tải toàn bộ thành viên, không có cột tương tác.

## Áp dụng cho ZaloWeb

- Giữ bố cục trái cấu hình hẹp, phải dữ liệu rộng xếp trên/dưới và Lưu cuối khối trái.
- Thêm panel **Đã thêm vào chiến dịch** để user thấy rõ số lượng và bỏ chọn, vì danh sách tương tác cần lọc kỹ trước khi lưu.
- **Tải thành viên tương tác** thay cho tải toàn bộ thành viên: cột số lần tương tác, từ khóa khớp, tương tác gần nhất, vai trò, thành viên của nhóm; lọc số lần/từ khóa/khoảng thời gian/vai trò, tìm tên, chọn/chọn tất cả theo tập đã lọc.
