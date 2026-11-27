# Bảng ký tự Fanqie

## Mục đích

Một số nội dung công khai của Fanqie dùng ký tự Unicode Private Use Area (PUA), kết hợp font riêng để hiển thị chữ. Extension chuyển chúng thành văn bản thông thường để vBook hiển thị và đọc thành tiếng. Đây không phải cơ chế mở khóa chương: script chương từ chối nội dung bị khóa/trả phí trước khi chuyển ký tự.

## Phương pháp

Đã so sánh chính xác toàn bộ thao tác vẽ, tọa độ và advance width của từng glyph với **Adobe Source Han Sans SC Normal 2.002R** bằng fontTools RecordingPen 4.63.0. Không dùng OCR, đoán theo nội dung truyện hoặc chạy JavaScript của website.

Font tham chiếu chính thức:

https://raw.githubusercontent.com/adobe-fonts/source-han-sans/2.002R/OTF/SimplifiedChinese/SourceHanSansSC-Normal.otf

SHA-256: `69a090057ee75936451397c038da6d32194e45bbf878ef674dddc0d5f0621ce5`

Không phân phối lại file font trong extension.

## Hai bảng độc lập

| Mã tài nguyên font | Phạm vi quan sát | Số ký tự |
| --- | --- | ---: |
| `dc027189e0ba4cd` | Trang truyện/chương; CSS family `DNMrHsV173Pd4pgy` | 362 |
| `e26e946d8b2ccb7` | API kho truyện; CSS family `fKts9tCXDjS49UhH` | 362 |

URL font:

- https://lf6-awef.bytetos.com/obj/awesome-font/c/dc027189e0ba4cd.otf
- https://lf6-awef.bytetos.com/obj/awesome-font/c/e26e946d8b2ccb7.otf

SHA-256 tương ứng:

- `a0b14372a725ee4443dd1ec55a3f57a3d8a3b9c96454c7d01927b1e39e45192e`
- `e951e4a1645aefe14d76141a74ac4b3cc2f46982566ff1fa56020d18d8e1de2b`

Hai font có **352 mã PUA cùng vị trí nhưng khác chữ**; không được dùng chung bảng. Ví dụ U+E423 của font đầu hiển thị 大, của font thứ hai hiển thị 门.

## Độ chính xác và quy tắc chuẩn hóa

Trong mỗi bảng:

- **278** glyph có duy nhất một mã Unicode tham chiếu.
- **62** glyph có các mã bộ thủ/ký tự tương thích cùng hình dạng; chọn chữ Hán thống nhất tương ứng.
- **22** glyph có hình dạng giống nhau giữa Latin/Hy Lạp/Cyrillic; chọn ký tự ASCII tương ứng để hiển thị. Không thể chứng minh mã Unicode gốc duy nhất từ hình dạng của nhóm này.

Do đó đây là bảng chuyển **văn bản hiển thị chuẩn hóa**, không phải tuyên bố khôi phục tuyệt đối mọi mã Unicode nguyên gốc.

Nguồn xác định mã font lúc chạy:

- HTML: trường `common.css` trong `window.__INITIAL_STATE__`.
- API: tham số `f` trong header `x-tt-zhal`.

Extension chỉ sử dụng bảng đã nhận diện đúng mã tài nguyên. Nếu gặp font chưa biết hoặc PUA không có ánh xạ, trả lỗi yêu cầu cập nhật thay vì âm thầm trả chữ sai. Lúc chạy không tải font hoặc gửi văn bản đến dịch vụ chuyển đổi nào. Mã tài nguyên không được xác thực bằng tải lại hash ở mỗi request; nếu nhà cung cấp thay nội dung dưới cùng URL, cần đối chiếu và cập nhật thủ công.

## Mẫu đã đối chiếu

- Chương công khai `7069952706521236001`: 2.244 lần xuất hiện PUA, 248 mã khác nhau, không còn PUA ngoài bảng.
- Trang đầu kho truyện: 2.464 lần xuất hiện PUA, 299 mã khác nhau, không còn PUA ngoài bảng.

Đây là kiểm tra dữ liệu và bảng ánh xạ, không thay thế kiểm thử extension trên runtime vBook.
