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

## Cổng bắt buộc: rà soát checklist đã chốt trước mỗi việc (18/12/2026)

User nhắc lỗi quên nhiều lần. Trước **mỗi** việc, bắt buộc:

1. Rà soát lại cuộc trò chuyện/checklist yêu cầu đã chốt.
2. Gộp việc cũ chưa xong + việc mới thành một danh sách duy nhất, không làm việc mới mà bỏ sót việc cũ.
3. Kiểm từng mục checklist trước bàn giao; mục nào chưa đạt phải ghi rõ, không bàn giao như đã xong.
4. Phần đã giao phải ghi nhớ: không hỏi lại, không làm lại từ đầu, không đánh mất tính năng đã chốt khi sửa lỗi mới.

### Checklist hiện hành

- [ ] Menu 1 Tài khoản Zalo, 2 Quản Lý Zalo, 3 Bạn bè, 4 Nhóm, 5 Load nhóm theo link (phát triển sau) + Quản lý chiến dịch không đánh số nằm cuối menu.
- [ ] Mục 1 lưu bền tất cả nick đã đăng nhập (phiên từng nick, mở lại app vẫn còn); mục 1 chỉ hiện danh sách proxy/nick/trạng thái.
- [ ] Mục 2 Quản Lý Zalo chỉ để chat trực tiếp khi cần, chỉ mở một nick, đóng xong mới mở nick tiếp theo.
- [ ] Proxy HTTP/SOCKS5 app tự thử cả hai và tự chọn giao thức kết nối được; nhập host:port + username + password đơn giản như tool mẫu, nhập hàng loạt 3 định dạng, tối đa 6 nick/proxy.
- [ ] Mật khẩu proxy nhập một lần, lưu mã hóa bằng safeStorage/DPAPI trên máy user, mở lại app tự dùng không hỏi lại; chỉ hỏi khi chưa từng nhập hoặc mật khẩu sai; có nút xóa mật khẩu đã lưu; không lưu dạng rõ/localStorage.
- [ ] QR hiện thẳng trong app bằng link `https://id.zalo.me/account?continue=https%3A%2F%2Fchat.zalo.me%2F`, sẵn quét, không qua trang giới thiệu, không mở cửa sổ rời.
- [ ] Mục 3 Bạn bè và 4 Nhóm chỉ thêm chiến dịch, bố cục trái cấu hình/phải dữ liệu như tool mẫu, nick quay vòng chia đều.
- [ ] Bỏ Load theo link khỏi mọi setup Bạn bè/Nhóm; mục 5 là khung chờ phát triển sau.
- [ ] Nội dung tin nhắn nhiều mẫu quay vòng Mẫu 1 → Mẫu 2 → Mẫu 3 → Mẫu 1, không lặp một mẫu liên tục; thêm/sửa/xóa từng mẫu.
- [ ] Tag và Mẫu tin nhắn hoạt động, lưu bền, áp mẫu vào chiến dịch.
- [ ] Tải nhóm/bạn bè cuộn nạp toàn bộ danh sách, nhanh, hiện kết quả dần, cache trong phiên; tự mở phiên nick đã lưu, không bắt mở mục 2 trước.
- [ ] Tải thành viên tương tác mặc định tất cả thành viên đã tương tác, bỏ phân mảnh lọc số lần/từ khóa/ngày/vai trò; tìm tên/Chọn tất cả/Thêm vào chiến dịch.
- [ ] Quản lý chiến dịch quyết định ngày bắt đầu, giờ:phút hàng ngày, giãn cách hành động, giới hạn ngày, Chạy luôn hôm nay, quá giờ nhắc bật thủ công/bỏ qua hôm nay, chọn tất cả + thao tác hàng loạt, lưu bền, sang ngày mới reset giữ lịch sử.
- [ ] File chạy update riêng `CapNhat-ZaloWeb.bat` ở gốc thư mục giải nén + kênh update hoạt động thật (bấm là tải bản mới, kiểm SHA-256, chép đè, mở lại, giữ dữ liệu).
- [ ] Trước mỗi build bật tab mô phỏng để user chốt giao diện; chốt xong mới build PC cuối.
- [ ] Bản PC chứa nội dung chính xác của từng hạng mục đã chốt, không chỉ khung mô phỏng.
- [ ] Không bóc thành viên ẩn; hàng đợi thủ công/mô phỏng ghi rõ, chưa tự gửi/kết bạn/mời hàng loạt thật.
- [ ] Đăng nhập thêm nick (tối đa 6/proxy) không bị khóa mở một nick: nick đã lưu phiên mục 1 không giữ khóa, đăng nhập nick mới tự đóng khung hiển thị cũ; chỉ mục 2 chat trực tiếp khóa một nick.
- [ ] Tải nhóm đọc từ Danh bạ → Danh sách nhóm (đủ nhóm đã tham gia, loại khách lẻ, hiện số thành viên), không đọc chính từ danh sách hội thoại trộn chat lẻ.
- [ ] Giao diện: bỏ thanh File/Edit/View/Window/Help của Electron; menu 1–5 cố định thanh trên cùng bên trái, Quản lý chiến dịch luôn sát bên phải thanh menu, cuộn trang vẫn hiện.
- [ ] Đóng gói app.asar: mọi module `main.js` require phải có trong asar (kiểm danh sách file asar bằng `desktop/build-asar.js`, mở thử app từ asar đóng gói không lỗi module) trước khi đẩy kênh CapNhat — bài học v0.5.18 thiếu `proxy-test.js` khiến app không mở được sau cập nhật.
- [ ] Tải thành viên tương tác phải xác minh khung chat đã mở đúng nhóm (tiêu đề/ô nhập tin/hàng tin) trước khi đọc, chờ tin tải bằng đọc chỉ-đọc không cuộn trước, và hiện khung **Chẩn đoán tải dữ liệu** ghi rõ kẹt bước nào + khung chat đang thấy gì (tiêu đề, ô nhập tin, hàng tin ứng viên, vị trí cuộn) kèm nút sao chép chẩn đoán — bài học v0.5.19 bấm trúng dòng nhóm đã coi như mở xong nên lỗi không rõ bước.
- [ ] Điều hướng Danh bạ theo cấu trúc Zalo Web thật: tab Danh sách nhóm/bạn bè khớp dòng đầu (có badge số đếm), icon Danh bạ là svg trên thanh trái (avatar là img, icon tìm kiếm không thuộc thanh icon), bấm bằng chuỗi pointer/mouse + click; ô tìm kiếm nhận diện placeholder/aria-label "Tìm kiếm/search" và icon kính lúp mở rộng; chỉ bấm dòng khớp đúng tên nhóm đã chọn (hoặc tên bị cắt bằng dấu …), xác minh tiêu đề khung chat đúng tên nhóm mới đọc, không đọc nhầm nhóm khác — bài học chẩn đoán thật v0.5.20.
- [ ] Tác vụ tải dữ liệu không chạy song song tranh cùng khung Zalo: đọc số thành viên nền bị hủy khi có tác vụ tải mới (loadGeneration).
- [ ] Nút **Đóng gói lỗi** trong app gom chẩn đoán tải dữ liệu + version + bước kẹt + khung chat đang thấy thành ZIP gửi Muse, không chứa mật khẩu proxy/cookie/token/nội dung tin nhắn riêng.
- [ ] Mọi thay đổi GitHub của một bản gộp thành một lần ghi duy nhất, không tách nhiều lần đẩy gây nhiều thẻ phê duyệt.
- [ ] Bấm trong khung Zalo phải là chuột thật qua `webview.sendInputEvent` (realClick), không dispatch MouseEvent tổng hợp — gói lỗi v0.5.21 chứng minh click tổng hợp không mở được Danh bạ/khung chat trên Zalo Web thật; script tiêm chỉ trả tọa độ, host bấm thật. Kiểm script sinh ra bằng `node --check`/parse trước phát hành (regex `\\n` trong template literal).
- [ ] Khung Zalo đang mở ở mục 2 bị ẩn khi user ở mục Bạn bè/Nhóm: trước khi bấm chuột thật phải hiện khung dạng overlay có kích thước thật trong lúc tải rồi khôi phục; loại phần tử 0px, chặn bấm tọa độ 0,0 — gói lỗi v0.5.22 chẩn đoán "danh bạ @0,0" suốt 14 lần, ô tìm kiếm placeholder trống bị gõ nhầm, bấm hội thoại không mở khung chat. Nguồn tham khảo 18/12/2026: tài liệu Electron `<webview>` (webview ẩn bằng hidden/display:none gây hành vi render bất thường/tải lại khi hiện lại — https://ayakael.net/mirrors/electron/raw/commit/a3d4d461a3b4ba7c0b40b9e943a5cbfc163fd5ae/docs/api/webview-tag.md), Electron issue sendInputEvent phải gọi trên phần tử webview, tọa độ tương đối guest (https://github.com/electron/electron/issues/20333), hướng dẫn Zalo Web Danh bạ → Danh sách nhóm (https://viettelstore.vn/tin-tuc/cach-roi-nhom-zalo-khong-ai-biet-tren-dien-thoai-va-may-tinh). Thư viện mô phỏng giao thức/cookie (zca-js/zlapi/zca-cli) chỉ tham khảo để loại trừ: không dùng, không bóc thành viên ẩn.
- [ ] Thử tải toàn bộ thành viên hiển thị trước: mở thông tin nhóm → mục Thành viên → cuộn đọc danh sách thành viên giao diện hiện cho nick đã tham gia, rồi quay lại khung chat lọc thành viên đã tương tác; nếu chưa lọc được người gửi thì giữ danh sách thành viên hiển thị và ghi rõ chưa lọc tương tác. Nhóm cộng đồng ẩn thành viên: nick thường chỉ thấy phần được phép hiển thị (trưởng/phó), app báo rõ giới hạn, không bóc phần ẩn.
- [ ] Tải nhóm không treo vô hạn: hiện tiến độ từng bước (bước điều hướng/cuộn, số mục đã thấy, % cuộn, giây đã trôi), timeout rõ ràng (điều hướng Danh bạ 18 giây/kẹt cùng bước 5 lần dừng sớm chuyển dự phòng; đọc danh sách 75 giây trả phần đã đọc được), dừng sớm khi không còn mục mới, cache phiên bấm lại dùng ngay, lỗi ghi bước kẹt + Đóng gói lỗi. Không đọc số thành viên nền từng nhóm trong lúc/sau tải chính và không gõ tìm kiếm từng người/nhóm: Tải nhóm chỉ cuộn đọc Danh sách nhóm, xóa nội dung tìm kiếm cũ trước khi tải — ảnh user v0.5.23 ô tìm kiếm chứa tên người, app tự tìm từng người một khiến load 132 nhóm treo nhiều phút. Bước cuộn danh sách ảo phải nhỏ hơn chiều cao khung (0,95× khung): nhảy 2,2× khung sót dòng (đo VM 88/120), 0,95× khung + chờ 35ms nạp đủ 120/120, vòng cuộn 1.701ms → 1.032ms trong VM.
- [ ] Tải danh sách nhóm phân loại chặt (lỗi cũ tái diễn v0.5.24, ảnh user: Danh sách nhóm lẫn chat lẻ, số thành viên "—"): chỉ lấy từ Danh bạ → Nhóm và cộng đồng/Danh sách nhóm đã xác minh panel thật (tiêu đề "Nhóm và cộng đồng (N)" hoặc dòng nhóm thật), mỗi dòng phải có đủ biểu tượng nhóm + dòng số thành viên riêng ("431 thành viên") mới nhận, loại chat cá nhân; không dùng dự phòng hội thoại cho Tải nhóm — không vào được panel nhóm thì báo lỗi rõ + Đóng gói lỗi thay vì trả danh sách lẫn. Hàng nhóm thật ở panel chính rộng hơn panel hội thoại trái nên bộ lọc hình học không được giới hạn left<500/width<=480; khung cuộn chọn theo khung chứa dòng nhóm đã nhận. Cache danh sách nhóm đổi khóa khi đổi luật phân loại để không dùng lại danh sách lẫn cũ. Test VM v0.5.25: panel 132 nhóm + chat lẻ mồi → nạp đủ 132/132, 0 chat lẻ, đủ số thành viên.
- [ ] Mở nhóm tải thành viên tương tác (gói lỗi v0.5.25 15:04 18/12/2026: vào đúng panel Nhóm và cộng đồng (132) nhưng bấm 1 điểm left+120 vào dòng nhóm/tìm kiếm trong Danh bạ/hội thoại đều không mở khung chat, chẩn đoán không ghi tọa độ): bấm nhiều điểm trên dòng nhóm (tên nhóm/giữa dòng/menu …→Nhắn tin/avatar + nhấp đúp tên), ghi tọa độ + phần tử trúng (elementFromPoint) vào chẩn đoán; tìm kiếm phải ở Tin nhắn (toàn cục), không tìm khi đang ở Danh bạ vì chỉ lọc danh sách 132→1; nút Nhắn tin của panel thông tin/menu bấm dù tiêu đề chưa khớp; script tiêm trong template literal phải thoát \\n/\\s (test VM bắt lỗi menu). Tải nhóm chỉ thấy 10/132 thì tăng chờ cuộn + ngưỡng dừng, đổi khóa cache.
- [ ] Chuyên sâu danh sách ảo + mở nhóm (gói lỗi v0.5.26 15:15 18/12/2026: chỉ tải 10/132 nhóm, điểm bấm trúng phần tử phủ khác tên nhóm, rect dòng cũ sau scrollIntoView): Tải nhóm quét theo vị trí xác định (đặt scrollTop từng bước 0,45 khung + bánh xe chuột thật, chờ render poll tới khi tập dòng đổi), đối chiếu tổng kỳ vọng từ tiêu đề "Nhóm và cộng đồng (132)", quét lượt 2/3 lệch nửa bước nếu còn thiếu, chẩn đoán ghi kỳ vọng/đã thấy/% quét/bước kẹt; không dừng sớm vì vài bước không mục mới khi render chậm qua proxy; định danh dòng theo vị trí tuyệt đối để nhóm trùng tên không bị gộp; cache chỉ lưu khi ĐỦ (strict4), danh sách thiếu không cache và trạng thái báo ⚠ X/Y. Khung cuộn chọn theo khung chứa dòng nhóm thật (số dòng "thành viên"), không chọn cột hội thoại. Mở nhóm: làm mới rect/điểm trúng ngay trước mỗi cú bấm, bấm dự phòng đúng phần tử tên nhóm + dòng trong DOM, tab "Nhóm và cộng đồng (132)" khớp cả dấu cách trước ngoặc. Nguồn tham khảo: danh sách ảo chỉ render dòng đang thấy + overscan, vị trí dòng = scrollTop/chiều cao dòng (https://completefrontend.com/dsa/algorithms/virtualized-list, https://www.schoolabe.com/interview-prep/javascript/virtual-list-windowing); Danh bạ → Nhóm đang tham gia hiện tổng số nhóm trong ngoặc (https://www.brandsvietnam.com/congdong/topic/tu-hive-mind-den-messaging-first-ky-1-anh-chi-dang-o-trong-bao-nhieu-nhom-zalo). Test VM v0.5.27: danh sách ảo 132 render chậm 300ms + trùng tên + chat lẻ mồi → 132/132, kỳ vọng 132, đủ, 0 chat lẻ, giữ 3 nhóm trùng tên, mở đúng nhóm khó bằng bấm dự phòng phần tử dòng.
- [ ] Hiển thị danh sách nhóm + loại mention (kiểm thử thật v0.5.27 15:37 18/12/2026: load nhóm chạy hết/khá đúng nhưng hiển thị thiếu; thành viên tương tác tốt nhưng lẫn hashtag/tag gắn thành viên dạng @<tên>): danh sách nhóm hiện dòng tổng kết đủ/thiếu X/Y kỳ vọng + nick + giờ tải + số đang hiển thị khớp lọc/tổng + số đã chọn kèm tên, cột STT/tên nhóm đầy đủ xuống dòng/số thành viên (chưa hiện số ghi rõ)/nhóm của/phân loại, tìm không cần dấu, nút Xóa lọc, Chọn tất cả theo tập khớp lọc có trạng thái indeterminate, tích chọn giữ trong `checkedGroups` qua lọc/vẽ lại (trước đây lọc ẩn dòng đã tích rồi vẽ lại là mất chọn vì chỉ đọc checkbox trong DOM). Thành viên tương tác loại mention @tên/hashtag ở cả 3 lớp: script tiêm `push()` từ chối tên bắt đầu @/# hoặc chứa @, selector người gửi bỏ `[class*="name"]` chung (khớp mention-name) và bỏ phần tử class mention/tagged/hashtag, dòng avatar/dòng tên-trên-bong-tin bắt đầu @/# là nội dung tin không phải người gửi; phía app `absorb()` lọc lần nữa + đếm số mention đã loại vào chẩn đoán, đổi khóa cache thành viên (`members-nomention`) để không dùng lại danh sách lẫn mention cũ. Chỉ giữ người gửi thật, mặc định tất cả thành viên tương tác. Lưu ý script tiêm trong template literal: comment `//` trên cùng dòng nuốt mất phần còn lại của dòng (đã bắt được `out.push` bị comment ăn) — dùng `/* */` và kiểm script sinh ra parse được + `out.push` còn nguyên trước phát hành.
- [ ] Quét danh sách nhóm đủ tổng kỳ vọng (ảnh thật v0.5.28 16:18 18/12/2026: tổng 132 nhóm nhưng chỉ hiện 30/132): danh sách Nhóm và cộng đồng nạp theo đợt (đợt đầu ~30 dòng, cuộn tới đáy mới nạp đợt tiếp, scrollHeight nở ra dần) và có thể có khung cuộn lớp ngoài cao hơn nhưng quãng cuộn ngắn. Quét phải dùng maxScroll ĐỘNG (đọc lại sau mỗi bước, scrollHeight nở thì quét tiếp trong cùng lượt), dừng ở đáy chờ nạp đợt mới (bánh xe chuột thật deltaY âm = cuộn xuống, đã đo VM), bước cuộn nhỏ 0,32 khung, chờ render dài qua proxy (poll tới ~2 giây/bước khi chưa có dòng mới), tự quét tối đa 6 lượt lệch bước khi còn thiếu so với kỳ vọng — không bắt user bấm Tải lại nhiều lần; tiến độ hiện X/kỳ vọng từng bước. Khung cuộn chọn theo quãng cuộn (scrollHeight-clientHeight) lớn nhất, không theo clientHeight; đặt scrollTop lên mọi khung chứa dòng nhóm; chẩn đoán ghi khung cuộn (kích thước, cuộn hiện tại/tối đa, chứa dòng) + dòng đang hiện. Cache đổi khóa strict5. Test VM v0.5.29: danh sách ảo 132 nạp đợt 30 + render chậm 500ms + chỉ hiện 9 dòng + lớp cuộn ngoài → 132/132, 0 chat lẻ, tiến độ X/132; hồi quy v0.5.27 (132/132, trùng tên, mở đúng nhóm) và v0.5.28 (hiển thị + loại mention) đạt, updater 3/3.
- [ ] Tên chiến dịch + dán link nhóm (user báo 18/12/2026 16:25: tên chiến dịch không nhập được; load nhóm khó thì chuyển sang dán link nhóm tự add đúng nhóm): ô Tên chiến dịch type=text rõ ràng, scroll-margin-top tránh header dính che ô nhập, gõ tới đâu lưu nháp localStorage theo mục/dự án tới đó, mở lại dự án khôi phục tên đã gõ (không ghi đè mặc định); Quản lý chiến dịch đổi tên trực tiếp trong bảng, lưu bền. Dán link nhóm là đường chính ở đầu Danh sách nhóm (mục 4): dán https://zalo.me/g/… mỗi dòng một link (loại link cá nhân zalo.me/SĐT và link ngoài zalo.me), app mở link bằng nick đã đăng nhập, đọc tên nhóm/số thành viên trên trang xác nhận, bấm Nhắn tin/Tham gia nhóm bằng chuột thật để vào đúng khung chat, thêm nhóm vào danh sách + chọn sẵn + lưu bền (zaloweb-link-groups, mở lại app vẫn còn), Tải thành viên tương tác mở lại bằng link trước khi mở theo tên; nhóm chờ duyệt/link hết hạn báo rõ, chỉ nhóm nick mở được, không bóc thành viên ẩn. Tải danh sách nhóm toàn bộ vẫn giữ. Script tiêm probe link trong template literal phải thoát \\n/\\s/\\d (test VM bắt lỗi). Nguồn: link nhóm dạng zalo.me/g/xxxxxxxx, máy tính mở trang xác nhận/tham gia (https://www.nclautopost.com/tim-nhom-zalo-bang-link-ten-so-ien-thoai/). Test VM v0.5.30: gõ thật vào ô tên + nháp khôi phục + đổi tên lưu bền + parse link + mở đúng nhóm từ link giả lập (Tham gia nhóm → khung chat) đạt; hồi quy v0.5.28 + updater 3/3 đạt.

- [ ] Quét link nhóm không bật Zalo máy tính (gói lỗi thật v0.5.30 16:40 18/12/2026: bấm "Tham gia nhóm" trên trang zalo.me/g bật Zalo PC, trang kẹt ở link 50 giây, rồi mở theo tên ngay trên trang link nên rail=[]/không ô tìm kiếm): nút **🔍 Quét link nhóm** chỉ quét đúng tên nhóm trên trang link, chặn deep-link/mở ứng dụng ngoài ở cả main process (will-navigate/will-redirect/setWindowOpenHandler chỉ http/https) lẫn khung nick (guardWebview), không bấm "Tham gia nhóm/Mở Zalo" trên zalo.me/g; quét xong quay về chat.zalo.me mở đúng nhóm theo tên chính xác, `openGroupInView` luôn `ensureChatPage` trước. Tải thành viên nhóm từ link: truyền tên đã biết, chỉ coi mở được khi `opened=true`, mở lại sau panel thành viên bằng link trước rồi mới theo tên; khung chat mở từ link có thể rộng toàn khung nên bộ đọc người gửi chọn khung cuộn rộng ≥400px ở mọi vị trí trái, loại @mention/hashtag, mặc định tất cả.

- [ ] Lọc thành viên là LOẠI TRỪ + quét chạy nền toàn bộ (ảnh thật v0.5.31 16:47–16:49 18/12/2026: lọc phân loại không hoạt động đúng, cần loại trừ Bạn bè/Quản trị viên; quét tương tác mới load một phần nên không hết, nên chạy ngầm load toàn bộ; cả quét nhóm cũng chạy ngầm): nguyên nhân lọc cũ chết là mọi thành viên tương tác bị gán category cố định "Thành viên tương tác" nên chọn Bạn bè/Khách cũ không bao giờ khớp. Bỏ select phân loại, thay bằng tích **Loại trừ** Bạn bè/Quản trị viên/Khách cũ/Khách mới/Thành viên thường kèm số lượng từng mục, mặc định không tích = tất cả, hiển thị còn lại X/Y + đã loại N, Chọn tất cả áp dụng sau loại trừ, người đã chọn bị loại trừ thì gỡ khỏi panel đã chọn. Phân loại thật: Bạn bè = danh sách bạn bè của nick (tải một lần từ Danh bạ khi quét thành viên, lưu bền theo nick), Quản trị viên = vai trò trưởng/phó/quản trị đọc ở danh sách thành viên hiển thị và truyền sang người gửi tương tác, Khách cũ/mới = Tag đã gắn; cột Phân loại hiện badge từng người. Quét tương tác chạy nền nạp TOÀN BỘ lịch sử đọc được: khung Zalo thu nhỏ góc dưới phải không chặn giao diện, tiến độ người/tin/% về đầu lịch sử, stall tính theo tin mới thấy được (không theo số người — tin cũ của người đã biết vẫn là tiến triển), bánh xe chuột thật kích nạp tin cũ, chỉ dừng khi ở đầu lịch sử và xác nhận 7 lần không còn tin cũ nạp thêm (chờ 1,1 giây/lần), nút Dừng quét giữ phần đã quét và không cache bản quét dở, loại @mention/hashtag, chỉ phiên web. Quét nhóm/bạn bè cũng chạy nền cùng cách: tiến độ X/kỳ vọng (vd X/132) + % quét + giây, kết quả nạp dần vào danh sách. Cache thành viên đổi khóa members-exclude-bg. Test VM v0.5.32: 8 người như ảnh user, đếm Bạn bè 2/Quản trị 2/Khách cũ 1/Khách mới 1/Thành viên thường 6, loại trừ bạn bè còn 6, thêm quản trị còn 4, chọn tất cả sau loại trừ đúng 4, loại thêm khách cũ/mới còn 2, bỏ tích về đủ 8; lịch sử giả 120 tin quét tới người cũ nhất ở đầu, 120/120 tin, 0 mention; hồi quy v0.5.31 + updater 3/3 đạt.
- [ ] Cache quét nhóm không trả nhóm cũ (user bổ sung 16:51 18/12/2026: quét nhóm mới lỗi chỉ ra nhóm cũ): cache danh sách nhóm/bạn bè theo nick + thời gian (quá 10 phút tự quét lại), bấm Tải nhóm/Tải bạn bè là quét mới luôn bỏ cache quét lại và thay kết quả cũ; quét mới lỗi thì bỏ danh sách nhóm quét cũ khỏi danh sách/lựa chọn, báo lỗi rõ, chỉ giữ nhóm từ link user đã chọn. Quét link mới bỏ chọn nhóm link cũ trước, chỉ nhóm quét được từ link mới mới chọn sẵn; quét link lỗi không chọn/trả nhóm cũ thay thế.
- [ ] Popup Kiểm tra bảo mật (user bổ sung 16:52 18/12/2026: cứ hiện Kiểm tra bảo mật không hiểu mục đích gì): popup là của Zalo Web, không phải app (app không có popup này) — Zalo hiện khi đăng nhập qua proxy/IP lạ hoặc thao tác nhiều để xác minh người thật. App không tự vượt kiểm tra bảo mật: phát hiện popup trong khung nick thì tạm dừng quét, đưa khung Zalo ra trước bật tương tác (khung quét nền pointer-events none nên phải bật lại, không user không bấm được), giải thích rõ mục đích trong trạng thái + ghi chú giao diện, chờ user tự xử lý trong phiên web tối đa 5 phút, popup biến mất thì tự quét tiếp; kiểm tra ở đầu phiên nick, trong quét nhóm và quét tương tác.
