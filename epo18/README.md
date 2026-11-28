# EPO18 · PO18 脸红心跳

Nguồn độc lập cho **https://wap.epo18.com/**, danh mục người lớn được đánh dấu **NSFW**. Chỉ lấy trang/chương được website cung cấp công khai; không đăng nhập, vượt xác minh hay mở khóa nội dung.

## Trạng thái kiểm thử ngày 2026-11-28

**33 ca runtime trên Xiaomi Redmi K30 đã đạt**, gồm detail, 613 mục lục đầy đủ, chương đầu/cuối, tìm kiếm 3 trang cục bộ, tra URL, không có kết quả, 3 tab + trang thứ hai, 8 danh mục, điều hướng danh mục chi tiết và từ chối đầu vào sai. Có 7 bài helper cục bộ đạt; cả 8 script qua kiểm tra cú pháp.

6 đối chiếu dữ liệu đã đạt: thứ tự/tên toàn bộ 613 mục, toàn bộ 20 đoạn chương đầu và 111 đoạn chương cuối, 3 lát kết quả tìm kiếm khớp HTML website. Tên được dùng để so sánh nội bộ, không trích nội dung truyện vào báo cáo.

**Đã build và cài lên Xiaomi Redmi K30 ngày 2026-11-28**, sau khi developer server được bật lại. CLI xác nhận `[install] OK code=200`; chưa kiểm tra trực tiếp giao diện sau cài.

- [plugin.zip](plugin.zip): **6.616 byte**, manifest v1 và 8 file JavaScript.
- ZIP đã kiểm tra CRC, đúng 9 file và nội dung từng file khớp byte với mã nguồn.
- SHA-256: `2461caab45e6aab8d176bef8cd6bd7e33bba4c64208bebb039768ae6d83f282b`.

## Chức năng

- Tìm tên tiếng Trung hoặc tra trực tiếp URL `/novel/<id>.html`.
- 3 tab danh mục: đô thị, ngôn tình, điền văn; 8 danh mục lấy từ điều hướng website.
- Phân trang danh mục bằng liên kết `下一页` thực tế.
- Thông tin truyện/tác giả/giới thiệu, liên kết danh mục, mục lục đầy đủ và nội dung chương.
- UTF-8, HTML/jsoup; script website và quảng cáo không được thực thi.

## Tìm kiếm và giới hạn

Form chính thức là `POST /s.php` với `type=articlename&s=<từ khóa UTF-8>`. Website trả **toàn bộ kết quả một lần**, còn liên kết trang sau trong HTML chỉ là `#`. Nguồn chia kết quả thành 20 truyện/trang cục bộ, dùng token `offset:20`, `offset:40`… và cache duy nhất bộ kết quả gần nhất trong 15 phút. Nếu cache mất hoặc tìm từ khóa khác, nguồn phải tải lại kết quả thật; không phát minh endpoint phân trang.

Từ khóa quá rộng có thể trả HTML vài MB và xử lý chậm. Hãy tìm bằng đoạn tên cụ thể. Kết quả `无结果` được phân biệt với lỗi website; không coi trang lỗi là tìm kiếm rỗng thành công.

Các trang đã khảo sát không có bìa thật hoặc icon được khai báo. Kiểm tra lại ngày 2026-11-28: vùng chi tiết `#novelMain` / `.lb_fm` và 20 mục danh sách `.common-bookele` không có ảnh; ảnh `/baidu.png` ở chân trang và sprite điều hướng không phải bìa truyện. Nguồn để bìa rỗng cho VBook dùng ảnh mặc định; không dựng URL giả. Website không cung cấp trạng thái hoàn thành đáng tin cậy ở trang chi tiết; `ongoing` mặc định `true` và ghi rõ điều này trong thông tin.

Mục lục chi tiết ban đầu chỉ là đoạn trích. Nguồn theo đúng liên kết `/novel/list/<id>/1.html` để lấy toàn bộ mục lục (mẫu `36436` có 613 mục); không ghép đoạn đầu/cuối rồi coi là đầy đủ. Nội dung chương dùng text xen `br` trong `#nr1`; lấy text và escape thành các đoạn HTML.

Không hỗ trợ bình luận, tài khoản, tặng quà, tải TXT, phiên đăng nhập hoặc nguồn video quảng cáo trên website. Giới hạn 1 luồng và độ trễ 2 giây.

## Kiểm thử

Helper thuần chạy bằng Node, không thay thế runtime VBook:

```bash
node --test tests/epo18.test.js
```

Ví dụ PowerShell từ gốc kho, với developer server điện thoại đang bật:

```powershell
$cli = 'D:\youtube2\vbook-extensions-master\vbook-extensions-master\.agents\skills\vbook-extensions\scripts\vbook.js'
$server = Read-Host 'URL developer server VBook'
node $cli connect --server $server
node $cli test epo18 detail.js 'https://wap.epo18.com/novel/36436.html' --server $server
node $cli test epo18 toc.js 'https://wap.epo18.com/novel/36436.html' --server $server
node $cli test epo18 chap.js 'https://wap.epo18.com/novel/36436/4241476.html' --server $server
node $cli test epo18 search.js '都市' '' --server $server
node $cli test epo18 list.js 'https://wap.epo18.com/wapsort/16_1.html' '' --server $server
```

Build/cài chỉ qua CLI trên và khi người dùng yêu cầu. Nguồn không phụ thuộc các extension hoặc kho tham khảo khác.
