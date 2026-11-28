# vBook Custom

Kho mã nguồn riêng cho những website được lựa chọn. Không chỉnh sửa hoặc phụ thuộc mã nguồn của hai kho đã tham khảo.

## Extension hiện có

| Thư mục | Website | Trạng thái |
| --- | --- | --- |
| [fanqienovel](fanqienovel/README.md) | https://fanqienovel.com/ | v2: 27 ca kiểm thử runtime đạt; đã build và cài lên Xiaomi Redmi K30; chưa xác nhận giao diện sau cài |
| [trxs](trxs/README.md) | https://trxs.cc/ | v1: 32 ca kiểm thử runtime đạt, tìm tên tiếng Trung bằng GBK; đã build và cài lên Xiaomi Redmi K30; chưa xác nhận giao diện sau cài |
| [alicesw](alicesw/README.md) | https://www.alicesw.com/ | v1 (NSFW): 27 ca kiểm thử runtime đạt; đã build và cài lên Xiaomi Redmi K30; chưa xác nhận giao diện sau cài |
| [qbtr](qbtr/README.md) | https://qbtr.cc/ | v1 (NSFW): 37 ca kiểm thử runtime đạt, tìm tên tiếng Trung bằng GBK; đã build và cài lên Xiaomi Redmi K30; chưa xác nhận giao diện sau cài |
| [faloo](faloo/README.md) | https://b.faloo.com/ | v1: đã build/cài lên Xiaomi Redmi K30; 19 ca runtime và 7 ca HTML snapshot đạt; chỉ đọc miễn phí; kiểm thử trực tuyến đầy đủ đang bị vòng lặp chuyển hướng website chặn |
| [uukanshu](uukanshu/README.md) | https://uukanshu.cc/ | v2: sửa tải bìa danh sách/tìm kiếm, 11 ca runtime hồi quy đạt; đã build/cài lên Redmi K30, code=200 (v1 có 47 ca runtime trước đó); chưa xác nhận giao diện sau cài |
| [epo18](epo18/README.md) | https://wap.epo18.com/ | v1 (NSFW): 33 ca runtime đạt; đã build/cài lên Xiaomi Redmi K30; chưa xác nhận giao diện sau cài |
| [po18gv](po18gv/README.md) | https://www.po18gv.vip/ | v1 (NSFW): 29 ca runtime đạt, tìm kiếm GBK và 12 danh mục; đã build/cài lên Xiaomi Redmi K30; chưa xác nhận giao diện sau cài |
| [sinodan](sinodan/README.md) | https://www.sinodan.link/ | v2 (NSFW) sửa mục lục nhiều trang: 44 ca runtime đạt, đủ mẫu 48/190 chương; **đã build/cài lên Redmi K30, code=200**; chưa xác nhận giao diện sau cài |
| [xjdj](xjdj/README.md) | https://xjdj150.com/ | v1 thử nghiệm (NSFW): đã build/cài để nhập phiên cục bộ; 20 ca thiết lập/danh mục/guard và 20 bài mô phỏng đạt. **Chưa kiểm chứng detail/playlist/media có đăng nhập, chưa xác nhận phát video** |

Mỗi extension chứa manifest `plugin.json`, icon tùy chọn và các script trực tiếp trong `src/`.

Chưa tạo danh mục phát hành `plugin.json` ở gốc vì chưa có URL lưu trữ do người dùng chọn. Các gói ZIP đã được build và kiểm tra tại thời điểm tạo; ZIP UUKanshu đã cập nhật v2 chứa sửa bìa. ZIP Sinodan đã cập nhật v2 chứa bản sửa mục lục nhiều trang, khớp mã nguồn. Không dùng đường dẫn tải giả hoặc trỏ vào gói của tác giả khác.

### Ảnh bìa

- **UUKanshu:** v2 lấy bìa thật từ trang sách khi tải ảnh danh sách/tìm kiếm; sách chỉ có ảnh `nocover.jpg` vẫn để trống. Đã build/cài v2, chưa xác nhận giao diện sau cài.
- **QBTR, EPO18:** các trang sách/danh sách đã kiểm tra không cung cấp bìa riêng.
- **Sinodan:** trang sách dùng ảnh mặc định chung `jipin-default.jpg`, không phải bìa riêng từng truyện; danh sách không có ảnh. Không gán ảnh logo/quảng cáo hoặc đoán đường dẫn làm bìa.

## Đợt nguồn đang triển khai

Xem [trạng thái khảo sát 2026-11-28](source-status-2026-11-28.md) cho Cool18, CRXS còn bị chặn. EPO18, PO18GV và Sinodan đã hoàn tất kiểm thử, build và cài sau khi nối lại developer server. XJDJ có **bản thiết lập thử nghiệm** đã cài để người dùng nhập phiên mới trên điện thoại, không có token trong source/ZIP; chưa được nghiệm thu phát video và không coi là nguồn hoàn chỉnh. Xem [hướng dẫn nhập phiên và giới hạn XJDJ](xjdj/README.md).

## Kiểm thử

Bật developer server trong ứng dụng vBook. Máy tính phải kết nối được đến URL server. Công cụ CLI dùng chung hiện nằm ở:

`D:\youtube2\vbook-extensions-master\vbook-extensions-master\.agents\skills\vbook-extensions\scripts\vbook.js`

Không chạy trực tiếp các script nguồn bằng Node.js: chúng cần các API do vBook cung cấp. Node chỉ dùng để chạy CLI gửi script sang ứng dụng. Xem README của từng extension để biết lệnh kiểm thử.
