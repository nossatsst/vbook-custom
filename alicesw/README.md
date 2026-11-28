# AliceSW · 爱丽丝书屋

Nguồn độc lập cho **https://www.alicesw.com/**, nội dung tiếng Trung. Có nội dung **R18/NSFW**, nên manifest đánh dấu `nsfw: true`; trang chi tiết vẫn giữ nhãn độ tuổi từng truyện theo API.

Phiên bản 1 đã qua **27 trường hợp runtime trên vBook**, build và cài thành công lên **Xiaomi Redmi K30 ngày 2026-11-28**. Developer server xác nhận cài `code=200`; chưa xác nhận giao diện ứng dụng sau cài.

## Chức năng

- Tìm theo tên tiếng Trung, số sách công khai hoặc URL `/books/<book-no>`.
- Mới cập nhật, phổ biến, sách mới, hoàn thành và phân trang.
- 29 thể loại được lấy trực tiếp từ API; điều hướng từ chi tiết truyện sang thể loại.
- Thông tin truyện, tác giả, bìa, mô tả, trạng thái, nhãn độ tuổi.
- Mục lục đầy đủ từ API, không lấy riêng 10 chương đầu trong HTML trang sách.
- Đọc nội dung khi API trả `can_read: true`; hỗ trợ văn bản thuần và HTML đoạn văn, ảnh nội dung cùng nguồn.
- Icon lấy từ tài nguyên được homepage khai báo trong `link[rel=icon]`, chuyển WebP sang PNG cục bộ.

## Giới hạn

- Không đăng nhập, mua/mở khóa chương, vượt CAPTCHA, bỏ qua kiểm tra quyền hoặc xác nhận độ tuổi của website. Nếu API từ chối đọc, extension báo lỗi thay vì trả đoạn xem trước như chương đầy đủ.
- Nhánh `can_read: false` đã có kiểm tra hồi quy với dữ liệu giả lập. **Chưa kiểm thử với chương trả phí thật trên server**: các mẫu trực tiếp đều miễn phí.
- Tìm kiếm gửi nguyên tên/chuỗi tiếng Trung, không tự dịch tên tiếng Việt.
- Chưa hỗ trợ bình luận, đánh giá, đề xuất cá nhân hóa, điều hướng cùng tác giả hoặc thao tác thư viện phía website.
- Chương hiện đại được dựng lại thành văn bản và ảnh an toàn; không giữ định dạng phức tạp, script, iframe hoặc form. Ảnh chỉ nhận URL media chính thức cùng nguồn; nếu website đổi host/định dạng cần cập nhật.
- Các giới hạn phân trang `total_pages`/`max_page` của API được giữ nguyên. Không cố tải quá giới hạn website.
- Không gửi token xác thực hoặc dùng proxy/dịch vụ trung gian. Có thể chịu giới hạn truy cập của website.

## Chi tiết tích hợp

Đã xác minh bằng client công khai của website và phản hồi trực tiếp:

- URL `/books/<book-no>` dùng **số công khai**; gọi `/api/v1/books/by-no/<book-no>` để đổi sang ID nội bộ rồi gọi `/books/<id>` và `/books/<id>/chapters`.
- URL `/read/<chapter-no>` dùng số chương công khai, khớp trường `chapter_no`; không dùng số thứ tự làm ID.
- Tìm từ khóa: `/api/v1/search/books`, với `q`, `page`, `sort=relevance`.
- Danh sách: `/api/v1/books`, với `sort_by`, `sort_order`, `page`, tùy chọn `status=completed` hoặc `category_id`.
- Thể loại: `/api/v1/categories`.
- Nội dung: `/api/v1/chapters/<chapter-no>`; kiểm tra ID, `can_read` và nội dung không rỗng trước khi dựng HTML.
- API hiện dùng hai mã thành công trong JSON: `0` cho tìm kiếm và `200` cho các endpoint khác; vẫn kiểm tra HTTP trước khi phân tích.
- Mục lục giữ đúng thứ tự API, bao gồm chương không đánh số; kiểm tra đủ `chapter_count` và không trùng mã.

Không thực thi JavaScript tải từ website. Các client JS trong lúc khảo sát chỉ được đọc như văn bản để xác định endpoint/contract.

## Kiểm thử ngày 2026-11-28

**27/27 trường hợp runtime đạt**, gồm các lỗi đầu vào dự kiến:

- 4 tab trang chủ, mỗi danh sách mẫu 20 truyện; hai trang cập nhật không trùng link.
- 29 thể loại, danh sách thể loại và điều hướng từ chi tiết.
- Tìm tên `修仙`: 20 truyện ở mỗi trang 1/2; token lần lượt `"2"`, `"3"`, không trùng link.
- Tra số sách `603509` và URL trả đúng số công khai, không nhầm ID nội bộ.
- Truyện mẫu do API đánh dấu `general`: đủ 10 mục lục, bao gồm chương không đánh số; ba chương công khai đọc được, có mẫu văn bản thuần và mẫu HTML kèm ảnh.
- Văn bản hiển thị của ba mẫu khớp API sau khi bỏ qua khác biệt khoảng trắng/ký tự vô hình; tương ứng 11, 378 và 186 đoạn không rỗng.
- Truyện mẫu khác có đủ 17 chương qua API dù HTML chỉ hiển thị 10; nhãn R18 được giữ đúng.
- URL ngoài nguồn, sai loại URL, trang sai và bộ lọc sai bị từ chối. Tên không tồn tại và trang sau tra số sách trả danh sách rỗng.
- Bìa mẫu trả HTTP 200, WebP 341×454; ảnh nội dung mẫu trả HTTP 200, WebP 1041×1600 với Referer tương ứng.

8 bài helper AliceSW cộng 12 bài của hai nguồn trước đều đạt:

```bash
node --test tests/alicesw.test.js tests/trxs.test.js tests/fanqie-config.test.js
```

Các bài Node chỉ kiểm tra helper thuần, mock API và cổng quyền đọc, không thay thế kiểm thử runtime. Cả 8 file JavaScript nguồn đã qua `node --check`.

## Gói và cài đặt

- [plugin.zip](plugin.zip): **33.001 byte**, manifest v1, icon và 8 file JavaScript — tổng 10 file.
- ZIP được build qua CLI vBook; kiểm tra CRC và đối chiếu nội dung trùng từng byte với mã nguồn trên đĩa.
- SHA-256: `8ef542da29b9d07674dd3b77cd493660c3cee9340bd1ba803e008935af84c253`.
- Cài đặt: **`[install] OK code=200`** trên Xiaomi Redmi K30.
- Chưa xác nhận thao tác qua giao diện sau cài, chưa phát hành URL tải công khai.

## Kiểm thử lại

Từ gốc kho trong PowerShell, dùng URL developer server thực tế:

```powershell
$cli = 'D:\youtube2\vbook-extensions-master\vbook-extensions-master\.agents\skills\vbook-extensions\scripts\vbook.js'
$server = Read-Host 'URL developer server VBook'
node $cli connect --server $server
node $cli test alicesw search.js '修仙' '' --server $server
node $cli test alicesw detail.js 'https://www.alicesw.com/books/603509' --server $server
node $cli test alicesw toc.js 'https://www.alicesw.com/books/603509' --server $server
node $cli test alicesw chap.js 'https://www.alicesw.com/read/28526819' --server $server
node $cli test alicesw home.js --server $server
node $cli test alicesw genre.js --server $server
node $cli test alicesw list.js 'latest' '' --server $server
```

Không chỉnh cấu hình server trong các kho tham khảo; truyền `--server` trực tiếp. Việc thêm nguồn này không thay đổi mã Fanqie hoặc TRXS.
