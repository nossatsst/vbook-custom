# Faloo · 飞卢小说网

Nguồn độc lập cho **https://b.faloo.com/**, nội dung tiếng Trung. Chỉ đọc **chương miễn phí công khai trên web**. Không sử dụng gói mã hóa của tác giả khác hoặc API ứng dụng riêng.

## Trạng thái ngày 2026-11-28

**Đã build và cài v1 lên Xiaomi Redmi K30**, developer server xác nhận `[install] OK code=200`. Chưa kiểm tra trực tiếp giao diện sau cài.

**Kiểm thử trực tuyến chưa hoàn tất:** sau các ca đọc/tìm kiếm đạt, Faloo bắt đầu trả HTTP 302 có `Location` trỏ lại chính URL trên trang sách và thư viện; VBook báo HTTP 504. Máy tính cũng xác nhận vòng lặp chuyển hướng này. Không đổi domain, giả cookie hoặc vượt cơ chế chặn để tránh lỗi. Cần kiểm thử trực tuyến lại khi website truy cập bình thường.

Kết quả đã xác nhận trước khi gặp lỗi:

- 19 ca gọi script trên runtime VBook đạt, gồm thông tin truyện, mục lục, 3 chương miễn phí, 2 chương VIP bị từ chối, tìm kiếm 2 trang, tra URL, trang chủ và các lỗi đầu vào/kết thúc tìm trực tiếp.
- Truyện `1484744`: 475 mục, gồm 25 miễn phí và 450 VIP. Tên, thứ tự và cờ quyền đọc từng mục khớp HTML mục lục thật đã tải.
- Toàn bộ 160 đoạn của chương đầu (4.561 ký tự hiển thị sau chuẩn hóa) khớp HTML nguồn đã lưu; không chỉ kiểm tra mã thành công.
- Tìm `火影`: 30 kết quả mỗi trang trong 2 trang mẫu, không trùng link; URL trang sau dùng GBK và giữ đúng đường dẫn website.
- 7 ca **HTML snapshot trên runtime VBook**, không phải kiểm thử mạng trực tiếp: 4 thư viện, 2 trang tìm kiếm và trạng thái không có kết quả. Số lượng, tên, thứ tự và token khớp dữ liệu thật đã lưu.
- Trước đó máy tính truy cập được 2 trang của mỗi thư viện/mục miễn phí/hoàn thành/đồng nhân và tìm kiếm; không coi việc này là đã kiểm thử các entry point trực tuyến trên điện thoại.
- Chưa xác minh trực tuyến đủ 11 danh mục, 2 điều hướng danh mục từ chi tiết và mẫu truyện thứ hai do lỗi mạng nói trên.
- 10 bài kiểm tra helper Faloo đạt; tổng 39 bài của dự án đạt. Cả 9 file JavaScript qua kiểm tra cú pháp. Bảng GBK sinh lại khớp byte với nguồn.

## Gói cài đặt

- [plugin.zip](plugin.zip): **58.290 byte**, manifest v1, icon thật và 9 file JavaScript.
- ZIP đã kiểm tra CRC, đúng 11 file và từng file khớp byte mã nguồn; không có script chẩn đoán hoặc mẫu còn sót.
- SHA-256: `dffd5d85dfe11b4c6e2e286b9450db827d625b8f157cf395830c0a44d2ebaf31`.
- Fanqie, TRXS, AliceSW và QBTR giữ nguyên; các ZIP hiện có vẫn khớp mã nguồn tương ứng.

## Chức năng

- Tìm theo tên/đoạn tên tiếng Trung, ví dụ `火影`.
- Tra trực tiếp bằng ID, URL sách hoặc URL mục lục. Ví dụ `1484744`, `https://b.faloo.com/1484744.html`.
- 4 tab: thư viện, miễn phí, hoàn thành và đồng nhân.
- Danh mục lấy từ bộ lọc thư viện trên website; phân trang danh sách/tìm kiếm dùng đúng URL tiếp theo do website trả về.
- Tên, tác giả, bìa thật, giới thiệu, ngày cập nhật và điều hướng danh mục của truyện.
- Mục lục đầy đủ, bao gồm phần liên quan/tác giả thông báo; giữ đúng thứ tự website. Chương VIP được đánh dấu `lock` và `pay`.
- Chương miễn phí trả HTML đoạn văn đã escape và tiêu đề; không chạy JavaScript từ website.

## Giới hạn quan trọng

- **Không đọc chương VIP**, kể cả khi người dùng đã mua trên website: phiên bản này chưa tích hợp phiên đăng nhập hoặc quyền đọc tài khoản. Hãy đọc phần đó trực tiếp trên Faloo. Không cung cấp cơ chế mở khóa, mua tự động hoặc vượt xác minh.
- Kiểm tra cờ công khai `is_vip=0` trước khi lấy đoạn văn. Cờ VIP, biểu mẫu đăng nhập/đăng ký hoặc không xác định được trạng thái đều trả lỗi; không coi màn hình đăng nhập hay bản xem trước là chương đầy đủ.
- Tên tìm kiếm phải biểu diễn được bằng GBK; bỏ emoji/ký tự hiếm hoặc dùng ID/URL nếu gặp lỗi. Không tự dịch tiếng Việt sang tiếng Trung.
- Một số trang sách để trống trạng thái hoàn thành. Chi tiết sẽ ghi website không nêu trạng thái; trường `ongoing` mặc định `true` theo hợp đồng VBook, không phải xác nhận truyện còn cập nhật.
- Nhãn “miễn phí” và “hoàn thành” trên tab dựa vào bộ lọc website; quyền đọc từng chương vẫn được kiểm tra riêng.
- Không hỗ trợ bình luận, đánh giá tương tác, tải TXT, tặng quà, đăng nhập hoặc API Faloo cục bộ.
- Dùng 1 luồng, độ trễ 2 giây; lỗi mạng/website trả lỗi rõ ràng thay vì kết quả rỗng giả.

## Mã hóa

Website khai báo GB2312 nhưng một số tên dùng tập ký tự rộng hơn; extension đọc bằng `response.html("gb18030")`.

JavaScript tìm kiếm của website dùng `escape()` cũ (`%uXXXX`). Kiểu URL này trả HTTP 504 trong HTTP client VBook đã thử, trong khi cùng endpoint với byte GBK trả đúng 30 kết quả. Vì vậy nguồn dùng GBK:

```text
火影 → %BB%F0%D3%B0
GET https://b.faloo.com/l/0/1.html?t=1&k=%BB%F0%D3%B0
```

URL trang sau có dạng `/l_0_2.html?t=1&k=火影`. Extension giữ nguyên đường dẫn thật và chỉ mã hóa phần chữ Trung chưa encode; không biến thành một endpoint tự đoán.

[src/gbk.js](src/gbk.js) là bảng cục bộ sinh từ codec chuẩn Python. Tái tạo từ gốc kho:

```bash
python -I tools/generate-faloo-gbk.py
```

Không cần npm, dịch vụ mã hóa, Java/native interop hoặc mã JavaScript tải từ website. Icon là favicon thật do Faloo khai báo, đã chuyển cục bộ từ ICO sang PNG; URL bìa được lấy từ HTML, không dựng từ ID truyện.

## Kiểm thử cục bộ

```bash
node --test tests/*.test.js
```

Node chỉ kiểm tra helper và hợp đồng manifest, không thay thế runtime VBook.

## Kiểm thử lại trên điện thoại

Bật developer server trong VBook. Ví dụ PowerShell từ gốc kho:

```powershell
$cli = 'D:\youtube2\vbook-extensions-master\vbook-extensions-master\.agents\skills\vbook-extensions\scripts\vbook.js'
$server = Read-Host 'URL developer server VBook'
node $cli connect --server $server
node $cli test faloo search.js '火影' '' --server $server
node $cli test faloo detail.js 'https://b.faloo.com/1484744.html' --server $server
node $cli test faloo toc.js 'https://b.faloo.com/1484744.html' --server $server
node $cli test faloo chap.js 'https://b.faloo.com/1484744_1.html' --server $server
node $cli test faloo list.js '/y_0_1.html' '' --server $server
node $cli test faloo genre.js --server $server
```

Chỉ build/cài đặt khi người dùng yêu cầu, qua CLI VBook. Các script thực thi nằm trực tiếp trong [src/](src/).
