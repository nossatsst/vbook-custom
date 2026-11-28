# UU看書 · UUKanshu

Nguồn độc lập cho **https://uukanshu.cc/**, truyện chữ tiếng Trung phồn thể (`zh-TW`). Chỉ đọc nội dung công khai; không tự vượt đăng nhập, CAPTCHA hoặc hạn chế quyền đọc.

## Trạng thái và gói cài đặt

**Phiên bản 2 đã build và cài lên Xiaomi Redmi K30 ngày 2026-11-28**, sửa ảnh bìa danh sách/tìm kiếm. CLI xác nhận **`[install] OK code=200`**. Chưa kiểm tra trực tiếp giao diện sau cài.

- [plugin.zip](plugin.zip): **7.912 byte**, manifest v2 và 9 file JavaScript, gồm bộ tải bìa `cover.js`.
- ZIP đã kiểm tra CRC, đúng 10 file và từng file khớp byte với mã nguồn v2; không có file mẫu/probe hoặc icon giả.
- SHA-256: `545322bce5bfb00e1114f9c95b081b4c7531897e31916683bc24e0ecbb8f4e51`.
- Không sửa mã nguồn hoặc gói cài các nguồn khác trong lần sửa bìa này.

### Sửa bìa v2 — 2026-11-28

- Tái hiện trên điện thoại: 30/30 mục của danh sách xếp hạng trả bìa rỗng ở v1; HTML danh sách thực tế không có ảnh.
- Thêm [src/cover.js](src/cover.js): danh sách/tìm kiếm trả URL sách kèm `#script=cover.js`. Khi VBook tải ảnh, script đọc `og:image` thật từ trang sách, rồi tải ảnh ở `image.uukanshu.cc` với Referer trang sách. Không suy ra đường dẫn ảnh từ ID, không tải tuần tự 30 trang sách trước khi trả danh sách.
- Một số sách có `og:image` trỏ tới ảnh chung `/modules/article/images/nocover.jpg`; bỏ qua ảnh chung này thay vì báo URL không hợp lệ khiến trang chi tiết thất bại.
- 11 ca hồi quy runtime đạt sau sửa: hai trang danh sách, hai trang tìm kiếm, đề cử, chi tiết có/không có bìa, mục lục 237 mục, đọc chương và bộ tải bìa có/không có ảnh.
- Kiểm tra 120 liên kết bìa ở hai trang danh sách và hai trang tìm kiếm; thứ tự/liên kết danh sách đầu không đổi. Ba ảnh thực tế giải mã thành JPEG 180×240, 200×267 và 180×240; ảnh đầu khớp từng byte với ảnh website.
- Developer endpoint không hiển thị kết quả trả về base64 trần của `cover.js`; phép kiểm chứng ảnh dùng wrapper chẩn đoán cùng thân hàm, không thay đổi hợp đồng trả về base64 trần. Các script chẩn đoán đã được xóa khỏi nguồn.
- 14 bài helper UUKanshu đạt. Toàn dự án: 83 đạt, 0 lỗi, 2 bài fixture tùy chọn bỏ qua, 1 TODO Cool18. Đã build/cài v2; chưa xác nhận ảnh hiển thị bằng giao diện VBook.

## Kết quả kiểm thử

**47 ca runtime trên VBook đạt**, cùng **11 bài helper UU看書 / 50 bài cục bộ toàn dự án đạt**. Cả 8 file JavaScript đã qua kiểm tra cú pháp.

- `神通者` (`27265`): 237 mục, đúng thứ tự/tên từ website; phần thông báo, chương 1 và chương cuối đọc được.
- `青山` (`25044`): 873 mục; chương đầu đọc được. Chi tiết truyện thuộc danh sách hoàn thành (`4225`) trả `ongoing: false`.
- So sánh toàn bộ văn bản 4 chương với trang thật: 38/159/75 đoạn của mẫu thứ nhất và 130 đoạn mẫu thứ hai khớp; chỉ chuẩn hóa khoảng trắng/ký tự vô hình. Script quảng cáo không lọt vào nội dung.
- Tìm `修仙`: 30 truyện mỗi trang trong 2 trang đầu, không trùng link; trang cuối 20 truyện và token kết thúc rỗng. Tra ID/URL và tên không tồn tại đúng; từ khóa quá ngắn báo lỗi.
- 5 tab; đề cử có 8 truyện. Bốn danh sách còn lại có 30 truyện/trang mẫu; trang thứ hai hoạt động.
- Tab “mới thêm” có 3 link chồng giữa hai lần tải do danh sách website thay đổi trong quá trình kiểm thử; các trang cập nhật/xếp hạng/hoàn thành mẫu không chồng link. Không cam kết một snapshot ổn định cho các luồng cập nhật trực tiếp.
- 10 danh mục đều trả 30 truyện ở trang mẫu; kiểm tra trang thứ hai của danh mục đầu. URL hoàn thành khi bị bỏ dấu `/` cuối vẫn chạy.
- URL ngoài nguồn, nhầm trang sách/chương, token sai và bộ lọc sai bị từ chối. Không có ký tự thay thế `U+FFFD` trong kết quả đã thử.
- Bìa mẫu trả HTTP 200, JPEG 180×240, 11.646 byte khi dùng Referer trang sách.
- Tổng cộng 12 đối chiếu dữ liệu/ảnh: 2 mục lục, 4 chương, 5 trang danh sách/tìm kiếm và bìa. Những trang danh sách được đối chiếu với HTML thật đã lưu; mục lục/chương/bìa được tải đối chiếu trực tiếp.

## Chức năng

- Tìm theo tên tiếng Trung, ví dụ `修仙`, hoặc tra trực tiếp bằng ID/URL sách.
- 5 tab: đề cử, mới cập nhật, mới thêm, tổng xếp hạng và hoàn thành.
- 10 danh mục lấy trực tiếp từ website; phân trang theo liên kết thật của trang hiện tại.
- Chi tiết sách, trạng thái, mục lục đầy đủ và chương công khai.
- Tìm kiếm cần tối thiểu 4 byte UTF-8, thường tương đương 2 chữ Trung hoặc 4 chữ Latin. Tên quá ngắn báo lỗi, không coi là không có kết quả.
- Từ khóa gửi bằng form UTF-8 thật. Website chuyển kết quả sang `/search/<từ-khóa>/1.html` nhưng link trang sau dùng `/search/<từ-khóa>_2.html`; extension giữ đúng URL được trả về.

## Cách xử lý nội dung

- Trang sách dùng URL `/book/<id>/`. Extension khôi phục dấu `/` cuối vì VBook có thể bỏ dấu này khi truyền URL.
- Mục lục lấy từ `#list-chapterAll`, không lấy link chương mới nhất ở phần giới thiệu và không tự sắp xếp theo ID chương.
- Văn bản chương nằm trong `.readcotent`, chủ yếu là text xen thẻ `br`, không phải các thẻ `p`. Extension giữ ranh giới đoạn, bỏ script quảng cáo rồi lấy text bằng jsoup và escape trước khi dựng HTML đọc.
- Toàn bộ trang được đọc bằng UTF-8; không cần bảng chuyển mã GBK, dịch vụ bên ngoài hay thư viện npm.
- URL bìa lấy trực tiếp từ HTML, giới hạn vào host ảnh thật `image.uukanshu.cc`; không tạo đường dẫn bìa từ ID truyện.
- Danh sách/tìm kiếm không có ảnh trong HTML; v2 lấy bìa thật theo nhu cầu qua `cover.js`. Đề cử và chi tiết dùng URL ảnh trực tiếp. Sách mà website chỉ cung cấp ảnh `nocover.jpg` vẫn không có bìa riêng. Không kèm icon vì chưa tìm thấy tài nguyên icon được website khai báo.

## Giới hạn dữ liệu website

- Tác giả ở trang chủ và trang chi tiết có thể không nhất quán. Ví dụ `神通者`: trang chủ ghi `天蠶土豆` nhưng trang sách/metadata ghi `佚名`. Extension giữ dữ liệu trang chi tiết thay vì tự đoán tác giả khác.
- Nhãn trạng thái và tên chương theo website, không phải xác nhận độc lập về bản gốc hoặc tính đầy đủ của tác phẩm.
- Không hỗ trợ bình luận, đánh giá, đăng nhập, tải TXT hoặc chức năng tương tác tài khoản.
- Nếu website trả 403 hoặc trang xác minh, extension báo lỗi và không coi đó là danh sách/nội dung chương. Có thể cần mở website trong trình duyệt VBook để kiểm tra truy cập hợp lệ rồi thử lại.
- Giới hạn 1 luồng và độ trễ 2 giây giữa các tác vụ tải.

## Kiểm thử cục bộ

```bash
node --test tests/*.test.js
```

Node chỉ kiểm tra helper thuần và hợp đồng manifest. Các entry point cần runtime của VBook, không chạy trực tiếp bằng Node.

## Kiểm thử lại trên điện thoại

Bật developer server trong VBook. Ví dụ PowerShell từ gốc kho:

```powershell
$cli = 'D:\youtube2\vbook-extensions-master\vbook-extensions-master\.agents\skills\vbook-extensions\scripts\vbook.js'
$server = Read-Host 'URL developer server VBook'
node $cli connect --server $server
node $cli test uukanshu detail.js 'https://uukanshu.cc/book/27265/' --server $server
node $cli test uukanshu toc.js 'https://uukanshu.cc/book/27265/' --server $server
node $cli test uukanshu chap.js 'https://uukanshu.cc/book/27265/17692325.html' --server $server
node $cli test uukanshu home.js --server $server
node $cli test uukanshu genre.js --server $server
```

Chỉ build/cài đặt khi người dùng yêu cầu, qua CLI VBook. Các script thực thi nằm trực tiếp trong [src/](src/).
