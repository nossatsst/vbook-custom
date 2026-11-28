# TRXS · 同人小说网

Nguồn độc lập cho **https://trxs.cc/**, nội dung tiếng Trung. Phiên bản 1 đã qua **32 trường hợp kiểm thử trên runtime vBook của Xiaomi Redmi K30 ngày 2026-11-28**, được build và cài thành công lên thiết bị. Developer server xác nhận cài đặt `code=200`; chưa xác nhận giao diện sau cài.

## Chức năng

- Tìm theo tên/đoạn tên tiếng Trung, ví dụ `人在木叶`, `火影`.
- Tra trực tiếp bằng URL truyện công khai, ví dụ `https://trxs.cc/tongren/6201.html`.
- Đề cử, mới cập nhật, hoàn thành, đang ra và bảng điểm cao.
- Phân trang danh sách và tìm kiếm bằng URL trang tiếp theo do website trả về.
- Thông tin truyện, tác giả, bìa, giới thiệu và danh sách truyện cùng tác giả.
- Mục lục công khai theo đúng thứ tự website, nội dung từng phần đọc.

## Giới hạn

- Chỉ lấy các link `/tongren/<id>.html`. Kết quả thuộc khu vực `/member/` được bỏ qua; không đăng nhập, vượt xác minh hoặc mở khóa nội dung. Vì vậy một trang có 20 kết quả trên website có thể chỉ còn 14–18 truyện công khai trong extension.
- Tên tìm kiếm phải biểu diễn được bằng GBK. Emoji và một số ký tự hiếm sẽ báo lỗi rõ ràng. Không tự dịch tên tiếng Việt sang tiếng Trung.
- Các nhãn “hoàn thành”/“đang ra” theo dữ liệu website; nhãn trong tên truyện đôi khi không nhất quán với danh sách lọc của website.
- Ảnh mặc định `/e/data/images/notimg.gif` của website được bỏ qua thay vì coi là bìa thật. Không có icon riêng khi chưa tìm thấy tài nguyên icon được website khai báo.
- Một phần đọc (`第N节`) có thể chứa nhiều chương gốc hoặc là đoạn kết ngắn. Extension giữ nguyên cách chia phần của website, không tự chia lại chương.
- Chưa hỗ trợ bình luận, đánh giá tương tác, đăng nhập, tải TXT hoặc khu vực thành viên.
- Không cần dependency npm, proxy hay dịch vụ mã hóa bên ngoài.

## Cách xử lý GBK

HTML của website dùng GBK, kể cả một số trang kết quả tìm kiếm khai báo charset UTF-8 không khớp byte thực tế. Helper đọc bằng `response.html("gbk")`.

Form tìm kiếm chính thức là `POST /e/search/indexsearch.php`, gồm `keyboard`, `show=title`, `classid=0`. Từ khóa phải được percent-encode bằng byte GBK, không phải UTF-8. Ví dụ:

```text
人在木叶 → %C8%CB%D4%DA%C4%BE%D2%B6
```

[src/gbk.js](src/gbk.js) chứa bảng mã sinh từ codec GBK chuẩn của Python, không lấy mã JavaScript từ website. Tái tạo từ gốc kho:

```bash
python -I tools/generate-trxs-gbk.py
```

## Kết quả kiểm thử

32 trường hợp runtime đã kiểm tra qua CLI vBook:

- 5 tab trang chủ; đề cử 6 truyện.
- Các danh sách mới, hoàn thành, đang ra, điểm cao và trang thứ hai; không trùng link giữa hai trang của từng danh sách mẫu.
- 4 danh mục công khai; URL điều hướng sau khi bỏ dấu `/` cuối vẫn chạy đúng.
- `人在木叶`: 10 kết quả. `火影`: có phân trang, loại các kết quả thành viên; hai trang mẫu không trùng link.
- Tra URL truyện, tên/tác giả/bìa/giới thiệu/trạng thái và điều hướng cùng tác giả.
- Truyện `6201`: 349 phần, từ `/tongren/6201/1.html` đến `/tongren/6201/349.html`.
- Phần đầu, phần thứ hai và phần cuối đọc được. Toàn bộ 66 đoạn không rỗng của phần đầu và 17 đoạn của phần cuối khớp văn bản website; phần cuối ngắn là dữ liệu thật, không phải lỗi cắt nội dung.
- Truyện `12281`: 346 phần; phần đầu đọc được.
- Tên không tồn tại trả danh sách rỗng; URL ngoài nguồn, khu vực thành viên, token sai và ký tự ngoài GBK bị từ chối.
- Bìa mẫu tải bằng Referer trang sách trả HTTP 200, JPEG 180×240.
- Không xuất hiện ký tự thay thế `U+FFFD` trong các kết quả runtime đã thử.

6 bài kiểm tra helper TRXS và 6 bài Fanqie đều đạt:

```bash
node --test tests/trxs.test.js tests/fanqie-config.test.js
```

Các bài Node chỉ kiểm tra helper thuần, không thực thi entry point thay runtime VBook. Cả 9 file JavaScript của TRXS cũng đã qua `node --check`.

## Gói và cài đặt

- Gói [plugin.zip](plugin.zip) được build bằng CLI vBook ngày 2026-11-28: **54.842 byte**, manifest phiên bản 1 và 9 file JavaScript.
- ZIP đã kiểm tra CRC và đối chiếu nội dung từng file trùng với mã nguồn trên đĩa.
- SHA-256: `a0eeaea1e65e534af3e123db4cdf99def152a296bf59f71bd5b6fc68d9001feb`.
- Cài lên **Xiaomi Redmi K30**: CLI trả **`[install] OK code=200`**. Chưa kiểm tra thao tác trực tiếp bằng giao diện ứng dụng sau cài.

## Kiểm thử lại trên VBook

Bật developer server và nhập địa chỉ thực tế của thiết bị. Ví dụ PowerShell, chạy từ gốc kho:

```powershell
$cli = 'D:\youtube2\vbook-extensions-master\vbook-extensions-master\.agents\skills\vbook-extensions\scripts\vbook.js'
$server = Read-Host 'URL developer server VBook'
node $cli connect --server $server
node $cli test trxs search.js '人在木叶' '' --server $server
node $cli test trxs detail.js 'https://trxs.cc/tongren/6201.html' --server $server
node $cli test trxs toc.js 'https://trxs.cc/tongren/6201.html' --server $server
node $cli test trxs chap.js 'https://trxs.cc/tongren/6201/1.html' --server $server
node $cli test trxs home.js --server $server
node $cli test trxs genre.js --server $server
node $cli test trxs list.js '/tongren/' '' --server $server
```

Chỉ build/cài đặt khi người dùng yêu cầu, bằng CLI vBook. Mã nguồn Fanqie và hai kho tham khảo không bị sửa khi thêm nguồn TRXS.
