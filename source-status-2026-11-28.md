# Trạng thái khảo sát các nguồn ngày 2026-11-28

Ghi nhận phục vụ người dùng kho mã nguồn, không phải danh mục phát hành công khai. Build/cài chỉ qua CLI VBook với thiết bị xác nhận. Các nguồn hoàn chỉnh cần chuỗi đọc/phát thật; XJDJ hiện là ngoại lệ **bản thiết lập thử nghiệm** để nhập phiên cục bộ, không được ghi nhận là đã phát video.

| Website được yêu cầu | Trạng thái hiện tại |
| --- | --- |
| https://www.cool18.com/ | Trang gốc trả màn hình xác nhận 18+; chưa đi qua màn hình, chưa xác minh mô hình bài viết/truyện và chưa có gói cài. |
| https://crxs.me/ | HTTP 403, Cloudflare challenge; chưa có trang sách/chương hợp lệ, không tạo extension giả. Xem [CRXS](crxs/README.md). |
| https://www.po18gv.vip/ | [PO18GV](po18gv/README.md) đạt 29 ca runtime, 6 đối chiếu dữ liệu và kiểm tra bìa; đã build/cài lên Xiaomi Redmi K30, code=200; chưa xác nhận giao diện sau cài. |
| https://www.sinodan.link/ | [Sinodan](sinodan/README.md) v2 sửa mục lục nhiều trang, 44 ca runtime đạt (đủ 48/190 chương). **Đã build/cài lên Redmi K30, code=200**. ZIP 6.532 byte, CRC/danh sách 9 file/từng byte khớp nguồn; chưa xác nhận giao diện sau cài. |
| https://wap.epo18.com/ | [EPO18](epo18/README.md) đạt 33 ca runtime và 6 đối chiếu nội dung; đã build/cài lên Xiaomi Redmi K30, code=200; chưa xác nhận giao diện sau cài. |
| https://xjdj150.com/html/#/i/drama?p=1798&uid=wap_epo18_com | [XJDJ v1 thử nghiệm](xjdj/README.md) đã build/cài lên Redmi K30 để nhập phiên mới cục bộ, code=200. 20 ca thiết lập/danh mục/guard và 20 bài mô phỏng đạt. **Chưa có phản hồi detail/playlist/media có đăng nhập hoặc phát video được kiểm chứng.** |

## Chặn nguồn video XJDJ

Đọc mã client như văn bản, không thực thi JavaScript tải về. `POST /v226/index/get_index_data` với `{"type":"drama"}` trả danh mục thật. Một mục giá 0 dẫn tới `POST /v226/user/video` với ID thật nhưng chỉ nhận phản hồi `token?`; không nhận được detail/playlist/media. Giá 0 không đồng nghĩa được truy cập ẩn danh.

Chưa xác minh được `.m3u8`/`.mp4`. Không gọi cơ chế mở khóa/mua tập, không tạo tài khoản, không giả token hoặc vượt kiểm tra quyền đọc/xem.

Người dùng đã đồng ý làm nguồn chỉ phát tập miễn phí/đã mua/được thuê bao cho phép. Đọc thêm client dưới dạng văn bản đã xác nhận: token gửi nguyên giá trị trong `Authorization`, client lưu xoay token từ `x-token` và trường token trong JSON; quyền phát chi tiết dựa vào `data.purchased`, `data.isVipFree` hoặc `data.book.freeFlag`. Đây mới là hợp đồng client, chưa phải kiểm chứng phản hồi playlist/media thật. Không sử dụng thông tin phiên đã lộ trong ảnh.

Sau khi hoàn tất UUKanshu v2, đã tạo nguồn từ toàn bộ template video rồi bỏ phần tùy chọn chưa xác minh. Có cài đặt token động riêng, xử lý token xoay cục bộ, kiểm tra quyền trên từng detail và gọi lại khi track phát, danh mục công khai 5 tab, tra ID/URL/lọc snapshot trang chủ. Không gửi Authorization/Cookie tới CDN media. Hành động “Kiểm tra phiên XJDJ” chỉ trả thông báo trạng thái; không in token hay URL phát.

Đã build/cài **bản thiết lập thử nghiệm v1** để người dùng nhập phiên mới trên điện thoại; chưa nghiệm thu nguồn video hoàn chỉnh. ZIP 22.520 byte, 12 file (manifest, PNG thật và 10 JS), CRC/danh sách/từng byte khớp nguồn, SHA-256 `6300cf3bbab355187f4477476111ee09ad57cc220df81837f2b0d6be96404366`. 20 ca thiết lập/danh mục/guard đạt trên VBook và 20 bài helper/mô phỏng đạt; toàn dự án hiện 103 đạt, 0 lỗi, 2 fixture tùy chọn bỏ qua, 1 TODO Cool18. Chưa có phiên hợp lệ được dùng để kiểm tra detail/playlist/media, chưa xác nhận phát bằng giao diện. Người dùng cần nhập phiên mới cục bộ theo [hướng dẫn XJDJ](xjdj/README.md); không gửi token vào chat.

## Kiểm tra ảnh bìa — 2026-11-28

- **QBTR:** hai trang sách và hai danh sách đã kiểm tra không có bìa riêng; script bìa website rỗng và CSS ẩn vùng ảnh. Không đoán URL ảnh.
- **EPO18:** vùng chi tiết và các mục danh sách không có ảnh; ảnh chân trang/sprite điều hướng không phải bìa.
- **Sinodan:** trang sách và đề cử lặp lại một ảnh mặc định `jipin-default.jpg`; danh sách không có ảnh riêng.
- **UUKanshu:** đã sửa mã nguồn lên v2 để tải bìa thật từ `og:image` của trang sách theo nhu cầu bằng `cover.js`. Có 11 ca runtime hồi quy đạt, kiểm tra 120 liên kết bìa danh sách/tìm kiếm và ba JPEG thật; sách chỉ có `nocover.jpg` vẫn để bìa trống, không làm hỏng chi tiết truyện. 14 bài helper UUKanshu đạt; toàn dự án 83 đạt, 0 lỗi, 2 fixture tùy chọn bỏ qua, 1 TODO Cool18. **Đã build/cài v2 lên Redmi K30, code=200; ZIP 7.912 byte, CRC/danh sách 10 file/từng byte khớp mã nguồn. Chưa xác nhận giao diện sau cài.**

## Kết nối thiết bị

Thiết bị đã xác nhận là Xiaomi Redmi K30 qua developer server trong mạng cục bộ; không công bố địa chỉ riêng. Kết nối ban đầu hoạt động, sau 33 ca EPO18 bị `ECONNREFUSED`. Đây là lỗi developer server không còn lắng nghe, không phải bằng chứng API website bị thiếu.

Người dùng đã bật lại server trong phiên làm việc này. Đã nối lại đúng Xiaomi Redmi K30, hoàn tất PO18GV/Sinodan và build/kiểm tra ZIP/cài cả EPO18, PO18GV, Sinodan bằng CLI chính thức; mỗi lần cài trả `code=200`. 82 bài kiểm tra cục bộ đạt, 0 lỗi, 1 mục TODO cho Cool18 bị chặn; không coi TODO này là đã kiểm thử nguồn. Không tạo GitHub Release hoặc danh mục cập nhật tự động. Mã nguồn và các ZIP đã kiểm tra được chuẩn bị để đăng lên nhánh `publish/sources-2026-11-28`; XJDJ vẫn là bản thiết lập thử nghiệm.
