# vBook Custom

Kho mã nguồn riêng cho những website được lựa chọn. Không chỉnh sửa hoặc phụ thuộc mã nguồn của hai kho đã tham khảo.

## Extension hiện có

| Thư mục | Website | Trạng thái |
| --- | --- | --- |
| [fanqienovel](fanqienovel/README.md) | https://fanqienovel.com/ | Đã viết nguồn theo phản hồi thật; chưa kiểm thử runtime vBook, chưa build/cài đặt |

Mỗi extension chứa manifest `plugin.json`, icon và các script trực tiếp trong `src/`.

Chưa tạo danh mục phát hành `plugin.json` ở gốc vì chưa có gói ZIP được kiểm thử và URL lưu trữ do người dùng chọn. Không dùng đường dẫn tải giả hoặc trỏ vào gói của tác giả khác.

## Kiểm thử

Bật developer server trong ứng dụng vBook. Máy tính phải kết nối được đến URL server. Công cụ CLI dùng chung hiện nằm ở:

`D:\youtube2\vbook-extensions-master\vbook-extensions-master\.agents\skills\vbook-extensions\scripts\vbook.js`

Không chạy trực tiếp các script nguồn bằng Node.js: chúng cần các API do vBook cung cấp. Node chỉ dùng để chạy CLI gửi script sang ứng dụng. Xem README của từng extension để biết lệnh kiểm thử.
