# QBTR · 全本同人小说网

Nguồn độc lập cho **https://qbtr.cc/**, nội dung tiếng Trung. Phiên bản 1 đã qua **37 ca kiểm thử trên runtime VBook của Xiaomi Redmi K30 ngày 2026-11-28**, được build và cài thành công (`code=200`). Chưa xác nhận thao tác bằng giao diện sau cài.

Danh mục có lẫn truyện người lớn nên extension được đánh dấu **NSFW**. Trong VBook có thể cần bật hiển thị nguồn NSFW để tìm thấy nguồn này.

## Chức năng

- Tìm theo tên/đoạn tên tiếng Trung, ví dụ `火影`.
- Tra trực tiếp bằng URL truyện thuộc cả hai mục `同人小说` (đồng nhân) và `常规小说` (truyện thường).
- 4 tab: đề cử, đồng nhân, truyện thường, phổ biến; 2 danh mục lấy từ điều hướng website.
- Phân trang danh sách và tìm kiếm bằng URL trang tiếp theo do website cung cấp.
- Thông tin tên, tác giả, giới thiệu, ngày đăng và số phần đọc.
- Mục lục đầy đủ trên một trang; giữ nguyên thứ tự và cách chia phần của website.
- Đọc nội dung chương công khai, trả tiêu đề và các đoạn văn đã loại mã HTML thực thi.

## Giới hạn

- **Từ khóa tối đa 30 byte GBK**, thường tương đương **15 chữ Trung**. Hãy tìm bằng một đoạn tên ngắn; có thể dùng URL truyện nếu tên dài. Giới hạn được kiểm chứng: 15 chữ Trung được website chấp nhận, 16 chữ bị từ chối.
- Emoji và ký tự ngoài bảng GBK sẽ báo lỗi. Không tự dịch tên tiếng Việt sang tiếng Trung; không dùng dịch vụ chuyển mã bên ngoài.
- Các trang đã khảo sát không cung cấp bìa thật: ảnh đề cử có `src` rỗng, danh sách và trang sách không có ảnh. Kiểm tra lại ngày 2026-11-28: hai trang sách không có thẻ ảnh; mỗi danh sách có 20 mục nhưng không có ảnh; script `cover.js` của website trả nội dung rỗng, CSS ẩn `.book_info .pic`. Extension trả bìa rỗng để ứng dụng dùng ảnh mặc định, không dựng URL giả. Không kèm icon vì website không khai báo tài nguyên icon thật.
- Website tự mô tả sách là `全本免费阅读`/`精校全本免费阅读`; extension hiển thị hoàn thành theo tuyên bố này. Đây không phải xác nhận độc lập rằng bản đăng luôn đầy đủ hay đúng trạng thái ở nơi xuất bản gốc.
- Một phần đọc có thể chứa nhiều chương gốc hoặc chỉ là đoạn kết rất ngắn. Không tự chia lại chương hay loại phần ngắn.
- Không đăng nhập, vượt CAPTCHA/xác minh, mở khóa hay đọc khu vực thành viên. Nếu website chặn truy cập, extension trả lỗi thay vì coi thông báo chặn là nội dung truyện.
- Chưa hỗ trợ điều hướng cùng tác giả, bình luận, đánh giá tương tác hoặc tải TXT.
- Không phụ thuộc mã nguồn hay gói cài của Fanqie, TRXS, AliceSW hoặc hai kho tham khảo.

## Mã hóa và tìm kiếm

HTML dùng GBK/GB2312, đọc qua `response.html("gbk")`. Form thật của website:

```text
POST https://qbtr.cc/e/search/index.php
keyboard=<percent-encoded GBK>&show=title&classid=0

火影 → %BB%F0%D3%B0
```

[src/gbk.js](src/gbk.js) chứa bảng mã cục bộ sinh từ codec GBK chuẩn của Python. Không chạy JavaScript tải từ website. Tái tạo từ gốc kho:

```bash
python -I tools/generate-qbtr-gbk.py
```

Bảng tái tạo đã được đối chiếu byte-identical với file nguồn. Không cần npm hoặc Java/native interop.

## Kết quả kiểm thử runtime

37 ca trên VBook đã đạt:

- Thông tin và mục lục cả hai loại truyện: `tongren/10235` có 316 phần, `changgui/10092` có 301 phần; tên và thứ tự từng phần khớp website.
- Chương đầu/cuối của mỗi truyện đều đọc được. Đối chiếu toàn bộ văn bản hiển thị: lần lượt 55/2 đoạn của truyện đồng nhân và 99/30 đoạn của truyện thường khớp website. Khi so sánh chỉ chuẩn hóa khoảng trắng/ký tự vô hình.
- Phần cuối truyện đồng nhân chỉ có 49 ký tự trong 2 đoạn, đúng dữ liệu website, không phải lỗi cắt chương.
- Tìm `火影`: trang đầu 20 kết quả, trang thứ hai 20 kết quả không trùng; trang cuối 19 kết quả và kết thúc phân trang.
- Tra trực tiếp URL cả hai loại; tìm tên không tồn tại trả rỗng; tên quá giới hạn hoặc không biểu diễn được bằng GBK báo lỗi rõ ràng.
- 4 tab, 4 truyện đề cử; các danh sách đồng nhân/truyện thường/phổ biến có 20 truyện mỗi trang mẫu. Trang thứ hai không trùng link với trang đầu.
- Hai danh mục và từng đường điều hướng chạy đúng. Cả 3 danh sách vẫn chạy khi ứng dụng bỏ dấu `/` cuối URL.
- Từ chối URL ngoài nguồn, URL nhầm loại trang, token phân trang và bộ lọc không hợp lệ.
- Không có ký tự thay thế `U+FFFD` trong kết quả đã thử.

Ngoài runtime còn có 11 đối chiếu trực tiếp với trang thật: 2 mục lục, 4 chương, 3 danh sách, đề cử và một trang tìm kiếm. Đã xác nhận số lượng, nội dung và thứ tự; không chỉ dựa vào mã thành công.

## Gói cài đặt

- [plugin.zip](plugin.zip): **54.574 byte**, manifest v1 và 9 file JavaScript; không có file mẫu/probe hoặc icon giả.
- Build bằng CLI VBook ngày **2026-11-28**. ZIP đã kiểm tra CRC, danh sách file và nội dung từng file khớp byte với nguồn trên đĩa.
- SHA-256: `b4b3e09abc52d35575c33ed0897ccddcf778bd2a404c485482df36d8e2b9480c`.
- Cài lên **Xiaomi Redmi K30**, CLI xác nhận **`[install] OK code=200`**. Chưa kiểm tra trực tiếp màn hình danh mục/đọc truyện sau cài.
- Các ZIP Fanqie, TRXS và AliceSW hiện có vẫn khớp mã nguồn tương ứng; không bị sửa khi thêm QBTR.

## Kiểm thử cục bộ

```bash
node --test tests/*.test.js
```

Các bài Node chỉ kiểm tra helper thuần và hợp đồng file/manifest; không thay thế runtime VBook. Có 9 bài QBTR, tổng cộng 29 bài cùng Fanqie/TRXS/AliceSW. Cả 9 file JavaScript QBTR đã qua `node --check`.

## Kiểm thử trên VBook

Bật developer server trong ứng dụng. Ví dụ PowerShell, chạy từ gốc kho và nhập địa chỉ thiết bị thực tế:

```powershell
$cli = 'D:\youtube2\vbook-extensions-master\vbook-extensions-master\.agents\skills\vbook-extensions\scripts\vbook.js'
$server = Read-Host 'URL developer server VBook'
node $cli connect --server $server
node $cli test qbtr detail.js 'https://qbtr.cc/tongren/10235.html' --server $server
node $cli test qbtr toc.js 'https://qbtr.cc/tongren/10235.html' --server $server
node $cli test qbtr chap.js 'https://qbtr.cc/tongren/10235/1.html' --server $server
node $cli test qbtr search.js '火影' '' --server $server
node $cli test qbtr home.js --server $server
node $cli test qbtr genre.js --server $server
node $cli test qbtr list.js '/changgui/' '' --server $server
```

Chỉ build/cài khi người dùng yêu cầu, qua CLI trên. Các file thực thi đều nằm trực tiếp trong [src/](src/).
