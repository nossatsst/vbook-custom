# Fanqie Novel · 番茄小说

Extension độc lập cho **https://fanqienovel.com/**, nội dung tiếng Trung. **Phiên bản 2 đã qua 27 trường hợp kiểm thử trên runtime vBook, được build và cài thành công lên Xiaomi Redmi K30 ngày 2026-11-28.** Việc cài đặt được xác nhận bằng phản hồi developer server; chưa xác nhận thao tác đọc bằng giao diện ứng dụng.

## Đã triển khai

- Đề cử nam/nữ và danh sách mới cập nhật từ trang chủ.
- Kho truyện phổ biến, mới nhất và hoàn thành; phân trang 18 truyện, tối đa 99 trang theo website.
- Thể loại lấy từ API công khai, không giữ danh sách ID tự đoán.
- Tra truyện bằng URL `https://fanqienovel.com/page/<book-id>` hoặc book ID.
- Thông tin sách, tác giả, bìa, mô tả, trạng thái và tag thể loại.
- Mục lục đúng thứ tự trong `chapterListWithVolume`, không dùng mảng `itemIds` đảo ngược.
- Nội dung các chương được website cung cấp công khai.
- Chuyển hai bộ font PUA đã quan sát sang chữ hiển thị thông thường; xem [FONT-MAPPING.md](docs/FONT-MAPPING.md).

## Giới hạn bắt buộc biết

1. **Chưa hỗ trợ tìm từ khóa.** Endpoint tìm kiếm của website trả HTTP 200 nhưng body rỗng trong lần khảo sát. Script báo rõ giới hạn và hướng dẫn nhập URL/ID, không giả vờ trả kết quả rỗng.
2. **Không đọc được mọi chương.** Trang mẫu có 351 chương nhưng chương cuối trả `isChapterLock: true` và chỉ một đoạn ngắn. Script trả lỗi với chương khóa/trả phí hoặc chứa dấu giới hạn trả phí; không trả đoạn xem trước như thể đó là chương đầy đủ.
3. Không vượt CAPTCHA, đăng nhập, mua chương hay lấy nội dung riêng của ứng dụng.
4. Nếu Fanqie đổi font, cấu trúc SSR hoặc API, extension có thể cần cập nhật. Font chưa biết được báo lỗi thay vì giải mã bằng bảng không tương ứng.
5. URL bìa có chữ ký và hạn dùng do website cấp; mỗi lần lấy dữ liệu sẽ nhận URL hiện tại.
6. Chưa triển khai bình luận, gợi ý liên quan hoặc đăng nhập.
7. Danh sách “Mới cập nhật” không có ảnh bìa trong dữ liệu website; các mục đó có thể hiển thị ảnh mặc định. Không tải riêng từng trang truyện chỉ để bổ sung bìa.
8. Gói [plugin.zip](plugin.zip) được build bằng developer server vBook; không dùng trình nén thủ công thay cho bước build/kiểm thử chính thức.

## Cấu trúc

| File | Vai trò |
| --- | --- |
| `plugin.json` | Manifest, ánh xạ script, domain và giới hạn tần suất |
| `src/config.js` | Kiểm tra URL, lấy HTTP/JSON, đọc JSON SSR an toàn, tạo card sách |
| `src/font-map.js` | Hai bảng chuyển ký tự theo mã tài nguyên font |
| `src/home.js` | Các tab trang chủ |
| `src/list.js` | Danh sách trang chủ/kho truyện/thể loại và phân trang |
| `src/genre.js` | Danh sách thể loại |
| `src/search.js` | Tra truyện theo URL hoặc ID; báo giới hạn tìm từ khóa |
| `src/detail.js` | Thông tin truyện |
| `src/toc.js` | Mục lục và cờ khóa/trả phí |
| `src/chap.js` | Nội dung chương công khai, chuyển font và làm sạch đoạn văn |
| `icon.png` | Icon chính thức được liên kết từ trang chủ Fanqie |

Mỗi script chạy trực tiếp có một hàm `execute`. Hai thư viện `config.js` và `font-map.js` được load trực tiếp ở từng entry point, không load lồng nhau. Không có dependency npm.

## Kết quả kiểm tra hiện tại — 2026-11-28

Đã chạy các script thật trên **Xiaomi Redmi K30** bằng CLI vBook, không thực thi JavaScript tải từ website:

- **27/27 trường hợp runtime đạt**, bao gồm cả lỗi dự kiến cho chương khóa, URL ngoài Fanqie, trang không hợp lệ và giới hạn tìm từ khóa.
- Trang chủ có 6 tab; đề cử nam/nữ mỗi mục có 6 truyện. Mẫu cập nhật cuối có 20 truyện sau loại trùng; số lượng thay đổi theo dữ liệu trực tiếp.
- Kho phổ biến: 18 truyện ở trang 1 và 18 ở trang 2, không trùng link; token tiếp theo lần lượt là chuỗi `"2"` và `"3"`.
- Kho mới nhất, hoàn thành và thể loại `258` đều trả 18 truyện; các mục trong mẫu hoàn thành đều có tag `已完结`.
- Thể loại trả 260 mục. Điều hướng thể loại từ trang chi tiết cũng trả dữ liệu thật.
- Tìm bằng ID và URL trả đúng truyện; trang thứ hai kết thúc bằng danh sách rỗng và token `""`.
- Truyện `7069948840148732967`: đủ 351 chương, đúng thứ tự; hai chương đầu đọc được. Chương `7535344092251685400` bị từ chối với thông báo khóa/trả phí.
- Truyện `7617740782291651646`: đủ 365 chương tại thời điểm thử; chương đầu đọc được.
- Nội dung ba chương công khai đã kiểm tra không còn PUA; tên chương trả về khớp mục lục.
- Bìa kho truyện được trả bằng HTTPS; một bìa mẫu tải với Referer trang sách trả HTTP 200, ảnh JPEG 195×260.
- Hai bảng font giữ nguyên 362 ánh xạ đã đối chiếu mỗi bảng.
- **6/6 kiểm tra hồi quy helper** đạt với `node --test tests/fanqie-config.test.js` từ gốc kho. Đây là kiểm tra parser/URL thuần, không thay thế runtime vBook. Cả 9 file nguồn cũng qua `node --check`.

### Sửa trong phiên bản 2

- Đặt User-Agent desktop trong helper HTTP dùng chung: SSR mobile không cung cấp danh sách đề cử và mục lục đầy đủ.
- SSR đôi lúc chứa giá trị trần `undefined`: chuyển riêng token giá trị ngoài chuỗi thành `null`, rồi dùng `JSON.parse`. Không dùng `eval`, không thay chữ `undefined` bên trong nội dung văn bản.
- Chuẩn hóa URL bìa sang HTTPS, giữ nguyên đường dẫn và chữ ký.

### Gói và cài đặt

- Build bằng CLI chính thức: **18.936 byte**, 11 file, manifest phiên bản 2; kiểm tra ZIP không lỗi và nội dung trùng từng byte với manifest, icon và 9 file nguồn. Không có script chẩn đoán tạm.
- SHA-256: `c94be6369667167f633bd418875326ca5975dd99f53c9a5e7344300c45fa5203`.
- Cài lên Xiaomi Redmi K30: developer server trả **`[install] OK code=200`**.
- Chưa kiểm tra hiển thị và thao tác đọc trực tiếp bằng giao diện ứng dụng sau cài đặt.

## Kiểm thử trên vBook

Bật chế độ nhà phát triển trong vBook và lấy URL server hiển thị. Không đoán IP. Trong PowerShell:

```powershell
$cli = 'D:\youtube2\vbook-extensions-master\vbook-extensions-master\.agents\skills\vbook-extensions\scripts\vbook.js'
$ext = 'D:\youtube2\vbook-custom\fanqienovel'
$server = Read-Host 'Nhap URL developer server cua vBook'

node $cli connect --server $server
node $cli test $ext detail.js 'https://fanqienovel.com/page/7069948840148732967' --server $server
node $cli test $ext toc.js 'https://fanqienovel.com/page/7069948840148732967' --server $server
node $cli test $ext chap.js 'https://fanqienovel.com/reader/7069952706521236001' --server $server
node $cli test $ext search.js '7069948840148732967' '1' --server $server
node $cli test $ext home.js --server $server
node $cli test $ext genre.js --server $server
node $cli test $ext list.js 'library:hot' '1' --server $server
node $cli test $ext list.js 'library:hot' '2' --server $server
```

Tiếp tục kiểm tra từng tab (`home:boyList`, `home:girlList`, `home:updateList`, `library:new`, `library:complete`), thể loại (`category:258`), URL không hợp lệ và chương khóa. Đối chiếu tên, thứ tự, nội dung, bìa, dữ liệu phân trang với website; mã thành công không đủ để kết luận đạt.

Chỉ build/cài đặt khi các kiểm tra runtime đạt và người dùng yêu cầu. Không chỉnh cấu hình server trong hai kho cũ; truyền `--server` trực tiếp.
