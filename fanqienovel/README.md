# Fanqie Novel · 番茄小说

Extension độc lập cho **https://fanqienovel.com/**, nội dung tiếng Trung. Đây là **bản nguồn chưa xác nhận chạy trên vBook**, không phải gói đã kiểm thử hoàn chỉnh.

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
7. Chưa có `plugin.zip`. Không dùng trình nén thủ công thay cho bước build/kiểm thử chính thức.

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

Đã lấy phản hồi trực tiếp từ website, không chạy JavaScript tải về:

- Trang chủ: 6 đề cử nam, 6 đề cử nữ, 20 bản ghi cập nhật; danh sách cập nhật có thể chứa một truyện nhiều lần nên script loại trùng theo link.
- Truyện `7069948840148732967`: có metadata và mục lục 351 chương.
- Chương đầu `7069952706521236001`: có nội dung công khai với font `dc027189e0ba4cd`.
- Chương cuối `7535344092251685400`: bị khóa; script được viết để từ chối trường hợp này.
- Kho truyện: 18 kết quả ở trang 1 và 18 ở trang 2, không trùng book ID giữa hai trang mẫu.
- Danh sách thể loại: API trả 260 bản ghi.
- Bộ lọc thể loại `258`, mới nhất và hoàn thành: đều có 18 kết quả trong mẫu. Mẫu hoàn thành có `creation_status: 0`.
- Hai bảng font trong mã nguồn đã đối chiếu đủ 362 ánh xạ mỗi bảng với kết quả phân tích hình dạng glyph.
- Các file JS đã qua kiểm tra cú pháp `node --check`; đây không phải kiểm thử tương thích runtime Rhino/vBook.
- CLI `connect` trả `ERROR: no server configured.` Vì chưa có URL developer server, **chưa chạy bất kỳ `execute` nào trên vBook**, chưa build và chưa cài đặt.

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
