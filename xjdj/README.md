# XJDJ · Drama — bản thử nghiệm cần đăng nhập

Nguồn video cho **https://xjdj150.com**, chỉ hỗ trợ tuyến `/html/#/video/drama/<id>`. Website có danh mục người lớn nên nguồn được đánh dấu **NSFW**. Không thực hiện mua tập, mở khóa trả phí, lấy bản xem thử thay tập đầy đủ hoặc vượt kiểm soát truy cập.

## Trạng thái ngày 2026-11-28

**Đã build và cài bản thiết lập thử nghiệm v1 lên Xiaomi Redmi K30**, CLI trả `[install] OK code=200`. Đây **không phải xác nhận nguồn phát video hoàn chỉnh**: chưa nhập hay dùng phiên đăng nhập thật trong quá trình phát triển, chưa có phản hồi detail/playlist/media được kiểm chứng bằng tài khoản và chưa xác nhận phát video bằng giao diện.

- [plugin.zip](plugin.zip): **22.520 byte**, manifest v1, icon PNG thật 192×192 và 10 script JavaScript.
- ZIP CRC, danh sách đúng 12 file và từng file đã khớp byte với nguồn.
- SHA-256: `6300cf3bbab355187f4477476111ee09ad57cc220df81837f2b0d6be96404366`.
- Tên nguồn trong VBook: **XJDJ · Drama (thử nghiệm)**.

Bản thiết lập được cài để người dùng nhập phiên mới trực tiếp trên điện thoại. Mọi kết quả dưới đây đều phân biệt kiểm tra công khai, kiểm tra từ chối và kiểm tra mô phỏng; không coi chúng là nghiệm thu phát video.

## Thiết lập trên điện thoại

1. Thu hồi phiên đã lộ trong ảnh trên website, sau đó đăng nhập lại để có **phiên mới**. Chỉ đăng nhập lại chưa chắc làm phiên cũ mất hiệu lực.
2. Trong VBook mở **Quản lý nguồn/Extension → XJDJ · Drama (thử nghiệm) → cài đặt nguồn**. Nếu không thấy nguồn, kiểm tra tùy chọn hiển thị NSFW.
3. Dán **chỉ giá trị token** vào **Token phiên MỚI — nhập tại đây, không gửi chat**. Không thêm `Authorization:`, `Bearer ` hay `Cookie: token=`. Client website gửi token nguyên giá trị, không thêm tiền tố Bearer.
4. Bật **Dùng phiên đăng nhập XJDJ**.
5. Chạy hành động **Kiểm tra phiên XJDJ**. Kết quả chỉ hiện API có chấp nhận phiên không, số tập và quyền xem của một tập mẫu; không trả token, nội dung truyện hay URL media.
6. Nếu API chấp nhận, mở một tập miễn phí hoặc đã có quyền xem để kiểm tra phát. Nếu có lỗi, chỉ gửi nội dung thông báo lỗi; **không gửi token/cookie, HAR chưa làm sạch hoặc ảnh màn hình chứa thông tin phiên**.

Token là thông tin đăng nhập nhạy cảm. API VBook hiện chỉ tài liệu hóa ô nhập văn bản thông thường: **không có cam kết che ký tự, mã hóa lưu trữ hoặc loại khỏi sao lưu ứng dụng**. Không chụp/chia sẻ màn hình cài đặt. Token gốc lưu trong cài đặt riêng của nguồn; token được website xoay lưu trong `localStorage` riêng của nguồn. Không có token mặc định, token thật trong mã nguồn/ZIP, không đọc token từ ảnh hội thoại.

Tắt công tắc rồi mở lại cài đặt nguồn, hoặc xóa giá trị token, sẽ khiến nguồn bỏ token xoay đang dùng khi chạy cài đặt/yêu cầu kế tiếp. Giá trị đã dán vẫn có thể nằm trong ô nhập cho tới khi người dùng xóa. Thao tác này **không thu hồi hoặc đăng xuất phiên trên website**; muốn thu hồi phải làm ở website.

## Phạm vi chức năng

- 5 tab từ API danh mục công khai: mới cập nhật, nổi bật, tuyển chọn, nguyên tác, ngẫu nhiên; mỗi mục mẫu hiện có 6 kết quả. Chưa có phân trang danh mục được xác minh.
- Tra URL tập hoặc ID 24 ký tự. Tìm bằng chữ chỉ **lọc snapshot danh mục trang chủ**, không phải tìm toàn website.
- Detail/TOC/chap/track triển khai từ các trường thật mà client công khai tiêu thụ. **Kiểu dữ liệu và tính đầy đủ playlist vẫn cần nghiệm thu bằng phiên hợp lệ**; cấu trúc không khớp sẽ báo lỗi, không dựng danh sách tập giả.
- `chap` trả danh tính tập; `track` gọi lại detail tập đã chọn và kiểm tra quyền mới nhất trước khi lấy media. Không giữ URL media sắp hết hạn trong dữ liệu track.
- Quyền phát yêu cầu `data.purchased`, `data.isVipFree` hoặc `data.book.freeFlag` bằng boolean `true` hoặc số `1`. Không suy quyền từ giá 0, vị trí tập đầu, `book.vipFree` hoặc `user.is_vip` riêng lẻ. Chuỗi như `"false"`, `"0"` hay kiểu chưa xác minh bị từ chối an toàn.
- Chọn `play_url_path` trước `play_url`, ưu tiên native HLS/MP4, chỉ chấp nhận HTTPS. Không lấy URL media trực tiếp từ đối số track tùy ý; không thêm Authorization/Cookie vào yêu cầu CDN/media.
- Chỉ gọi hai API cố định: `POST /v226/index/get_index_data` và `POST /v226/user/video`. Không gọi API mua, preview, tự tạo tài khoản, theo dõi lịch sử hoặc tự đăng nhập.
- Token API gửi bằng `Authorization` nguyên giá trị tới API chính thức. Xoay token theo header `x-token`, sau đó ưu tiên `data.token`/`token` hợp lệ của phản hồi. Đổi/xóa token gốc không tái dùng token của tài khoản cũ.

## Kiểm chứng đã thực hiện

**20 ca thiết lập/danh mục/guard trên VBook đạt**:

- Schema cài đặt và 5 tab.
- 5 danh mục trực tiếp, mỗi mục 6 kết quả, token kết thúc rỗng.
- So sánh 6 kết quả mục mới nhất: tên, ID và thứ tự khớp JSON API trực tiếp.
- Tra URL/ID, từ khóa rỗng, lọc không có kết quả.
- Từ chối thiếu phiên ở detail/TOC/chap/track/hành động kiểm tra trước khi gửi yêu cầu có xác thực.
- Từ chối host ngoài, đối số track media tùy ý, bộ lọc và phân trang chưa hỗ trợ.

**20 bài helper/mô phỏng đạt**, gồm quyền miễn phí/đã mua/VIP, giữ khóa trả phí, thu hồi quyền giữa chap và track, ID không khớp, playlist thiếu/trùng, token xoay/đổi tài khoản, lỗi HTTP/JSON không lộ bí mật, cài đặt không trả token trong schema, giới hạn URL/API. Những bài mô phỏng này **không thay thế phản hồi tài khoản thật hoặc nghiệm thu media**.

Cả 10 script qua kiểm tra cú pháp. Không chạy JavaScript tải từ website; chỉ đọc dưới dạng văn bản. Icon lấy từ đường dẫn PNG mà shell website khai báo, đã giải mã kiểm tra. Bản mã nguồn/gói thiết lập này không được coi là nguồn video đã nghiệm thu hoặc bản phát hành video hoàn chỉnh.

## Giới hạn chưa xác minh

- Chưa biết Authorization riêng đã đủ cho tài khoản thực tế hay server còn yêu cầu cookie/các header phụ; không giả tạo dấu vân tay hoặc định danh thiết bị để vượt hạn chế.
- Chưa xác minh wire types, độ đầy đủ/phân trang playlist, trạng thái hoàn thành, MIME và chữ ký media của phiên thật.
- Danh mục/chi tiết hiện để bìa trống: URL ảnh `.data` do website trả chưa được xác minh định dạng/biến đổi, không gán tệp chưa giải mã làm bìa.
- Chưa xác minh trực tiếp phát native HLS/MP4 trên điện thoại; không có fallback WebView giả hoặc cam kết mở được tất cả tập miễn phí.
- Nếu nút kiểm tra phiên báo bị từ chối, dừng ở đó và kiểm tra đăng nhập/quyền hợp lệ trên website. Không coi đó là lý do gọi đường mở khóa khác.

## Kiểm thử cục bộ

```bash
node --test tests/xjdj.test.js
```

Kiểm thử/build/cài qua CLI chính thức tại `.agents/skills/vbook-extensions/scripts/vbook.js` của kho tham chiếu. Không truyền token làm đối số CLI, không lưu token vào fixture hoặc log. Để kiểm thử có xác thực trong tương lai, chỉ nhập token qua cài đặt nguồn và dùng đầu ra chẩn đoán đã lược bỏ thông tin nhạy cảm; không chạy track qua CLI theo cách in toàn bộ URL phát vào hội thoại.
