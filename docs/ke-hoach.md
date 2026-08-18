# Kế hoạch phát triển GroBok

Tài liệu này ghi lại hướng đi của dự án: đã làm xong những gì, đang làm gì, và các giai đoạn còn lại. Cập nhật mỗi khi kết thúc một giai đoạn.

## Mục tiêu

GroBok là ứng dụng đọc sách và ghi lại việc đọc, làm cho người Việt, chạy hoàn toàn trong trình duyệt. Hai nửa của sản phẩm:

- **Trình đọc**: người dùng tự tải file EPUB/PDF lên, đọc tại chỗ với typography hợp tiếng Việt, nghe sách bằng giọng Việt, theo dõi thời gian đọc.
- **Mạng xã hội đọc sách**: giá sách theo trạng thái, ghi chép và cảm nhận, bảng tin, câu lạc bộ, gợi ý sách theo tâm trạng và sở thích.

Mô hình tính năng của nửa thứ hai tham khảo các nền tảng đọc sách xã hội đang phổ biến, nhưng toàn bộ thương hiệu, bảng màu, văn bản và dữ liệu mẫu đều do dự án tự làm. Không sao chép logo, tên thương hiệu, ảnh hay tài sản thiết kế của bất kỳ ứng dụng nào.

## Quyết định đã chốt

- **Nền tảng**: web demo trước, làm MVP xem được ngay trên trình duyệt.
- **Nguồn sách**: người dùng tự tải file lên, tránh hoàn toàn vấn đề bản quyền nội dung. Kèm một danh mục sách tiếng Việt dựng sẵn để các màn hình khám phá và ghi chép có dữ liệu.
- **Lưu trữ**: local trước (IndexedDB qua Dexie), nhưng mọi truy cập dữ liệu đi qua interface `KhoDuLieu` để sau này cắm backend chỉ phải đổi một dòng export.
- **Mạng xã hội**: giả lập bằng dữ liệu mẫu trong máy, không tài khoản, không server. Giao diện phải nói rõ đây là dữ liệu mẫu.
- **Bố cục**: responsive đầy đủ — thanh tab dưới đáy trên điện thoại, thanh bên trái từ bề ngang `lg` trở lên.
- **Thứ tự ưu tiên**: dựng phần mạng xã hội trước, phát triển thêm cho trình đọc sau.

## Kiến trúc điều hướng

| Khu vực | Đường dẫn | Nội dung |
|---|---|---|
| Trang chủ | `/` | Đang đọc dở, đồng hồ đọc, tiến độ mục tiêu hôm nay, gợi ý theo tâm trạng, vài bài mới |
| Khám phá | `/kham-pha` | Tìm sách, lọc thể loại, gợi ý theo tâm trạng, bảng xếp hạng |
| Giá sách | `/gia-sach` | Ba trạng thái đọc và các giá tự tạo |
| Cộng đồng | `/cong-dong` | Bảng tin cảm nhận, trích đoạn; câu lạc bộ ở `/cong-dong/clb` |
| Cá nhân | `/toi` | Thống kê, chuỗi ngày đọc, sách để đời, ghi chép, người theo dõi |

Các đường dẫn khác: `/thu-vien` (file đã tải lên), `/sach/[id]`, `/gia-sach/[id]`, `/dong-ho`, `/nguoi-dung/[id]`, `/toi/ghi-chep`, `/toi/thong-ke`, `/cai-dat`, và `/doc/[id]` cho trình đọc — trang này chiếm trọn màn hình, không kèm khung điều hướng.

## Trạng thái các giai đoạn

### Giai đoạn 1 — Trình đọc (xong)

Thư viện với kéo thả file, đọc metadata và ảnh bìa từ chính file, tìm kiếm không dấu, trình đọc EPUB và PDF, bảng chỉnh typography, nghe sách bằng Web Speech API với giọng tiếng Việt, thống kê thời gian đọc và chuỗi ngày đọc.

Kiểm chứng: `tsc --noEmit` sạch, lint sạch, build sạch, 15/15 test logic, 16/16 bước kiểm chứng đầu-cuối trong Chrome thật.

### G1 — Khung và nền dữ liệu (xong)

- Dexie lên `version(2)` với tám bảng mới: danh mục sách, giá sách, mục giá sách, ghi chép, người dùng, bài đăng, theo dõi, câu lạc bộ.
- `SachRef` gom hai nguồn sách (file tải lên và danh mục dựng sẵn) về một kiểu tham chiếu dạng chuỗi để Dexie index được.
- Dữ liệu mẫu trong `src/data/`: 50 cuốn sách tiếng Việt kèm thể loại và nhãn tâm trạng, 12 người dùng giả, 32 bài đăng có bình luận, 6 câu lạc bộ. Toàn bộ mô tả và bài đăng do dự án tự viết.
- `src/lib/seed.ts` nạp dữ liệu mẫu một lần trong một transaction.
- `KhoDuLieu` mở rộng thêm sáu nhóm phương thức, `khoLocal` cài đặt đủ.
- `KhungUngDung` thay thanh điều hướng cũ: tab đáy 5 mục trên điện thoại, thanh bên trái từ `lg`, ẩn cả hai trên `/doc/*`.
- Ba chỗ dọn dẹp: cài đặt chuyển thành context ở layout gốc, theme áp ở một chỗ duy nhất, bảng màu gộp về `BANG_MAU` trong `src/lib/theme.ts`.
- Chuyển `/` cũ sang `/thu-vien`, `/thong-ke` sang `/toi/thong-ke`.

Kiểm chứng: 21/21 bước trong Chrome thật cho phần mới, 16/16 bước cũ của trình đọc vẫn đạt, build và lint sạch.

### G2 — Sách và giá sách (xong)

- `/kham-pha`: ô tìm không dấu chạy trên cả tên sách lẫn tên tác giả, chip lọc thể loại, và khi chưa lọc gì thì hiện ba khối "Gợi ý cho bạn", "Đang thấy thế nào?", "Nhiều người đọc".
- `/kham-pha/tam-trang`: chọn tâm trạng bằng chip hoặc vào thẳng bằng liên kết có tham số, ra danh sách gợi ý đã chấm điểm.
- `/sach/[id]`: bìa sinh từ tên sách, mô tả, điểm trung bình, ba nút trạng thái đọc (bấm lại nút đang bật thì bỏ khỏi giá sách), chấm sao 1–5, xếp vào giá tự tạo, và cảm nhận của người khác kèm dòng nói rõ đây là dữ liệu mẫu.
- `/gia-sach`: ba trạng thái kèm số đếm, lưới sách, danh sách giá tự tạo có số cuốn, tạo giá mới và xoá giá. `/gia-sach/[id]` liệt kê một giá và cho bỏ sách khỏi giá mà vẫn giữ trạng thái đọc.
- Component dùng chung trong `src/components/chung/`: `BiaSach` (nhận `{ title, author, cover? }` thay vì nguyên bản ghi sách), `TheSach`, `Chip`, `TheGhiChep`.
- Logic thuần mới: `goiY.ts` (chấm điểm, gợi ý, bảng xếp hạng) và `giaSach.ts` (nhãn trạng thái, đếm, chuyển trạng thái, xếp giá, chấm điểm), cùng `thoiGian.ts` và `ghiChep.ts` cho phần hiển thị.
- Thêm mục "Thể loại quan tâm" vào `/cai-dat` để phần gợi ý bám theo sở thích.
- Sửa một lỗi thật: các trang mới đọc danh mục trong lúc dữ liệu mẫu còn đang nạp nên lần mở đầu tiên ra danh sách rỗng và đứng im. Nay mọi trang đều đợi `napDuLieuMau()` xong mới đọc.

Kiểm chứng: 39/39 test logic, `tsc --noEmit` sạch, lint sạch, build sạch với 16 route, 22/22 bước kiểm chứng đầu-cuối cho phần mới, 21/21 bước của G1 và 16/16 bước của trình đọc vẫn đạt.

### G3 — Ghi chép (xong)

- Ô viết ghi chép ở cuối trang chi tiết sách: ba kiểu (trích đoạn, cảm nhận, một dòng), số trang cho trích đoạn, công tắc riêng tư mặc định bật. Một dòng cảm nhận giới hạn 140 ký tự, quá thì báo lỗi ngay chứ không lưu.
- `/toi/ghi-chep`: đếm theo kiểu, lọc theo kiểu, theo mức riêng tư và theo từng cuốn sách; đổi mức riêng tư và xoá ngay trên từng thẻ.
- Sách để đời: đánh dấu ở trang chi tiết sách, hiện thành lưới trên `/toi`, bỏ đánh dấu được ở cả hai nơi.
- `/toi` thành trang hồ sơ thật: sửa tên và dòng giới thiệu, bốn con số (đang đọc, đã đọc, muốn đọc, số ghi chép), sách để đời, ba ghi chép gần nhất, lối tắt sang thống kê, giá sách và cài đặt.
- `/cong-dong` thành bảng tin: trộn bài đăng mẫu với ghi chép công khai của người dùng theo một dòng thời gian, thích được bài đăng mẫu, lọc riêng phần của mình. Ghi chép riêng tư bị loại ngay trong hàm trộn nên không màn hình nào hiện nhầm.
- Logic thuần mới trong `ghiChep.ts`: kiểm tra nội dung, dựng bản ghi, lọc, đếm theo kiểu, trộn bảng tin.

Kiểm chứng: 50/50 test logic, `tsc --noEmit` sạch, lint sạch, build sạch, 24/24 bước kiểm chứng đầu-cuối cho phần mới, và G2 22/22, G1 21/21, trình đọc 16/16 vẫn đạt.

### G4 — Trang chủ và đồng hồ đọc (xong)

- Màn hình chào lần đầu ngay trên `/`: chọn thể loại quan tâm, lưu vào `interests` và bật `daOnboard` nên lần mở sau vào thẳng trang chủ. Bỏ qua cũng được, đổi lại ở `/cai-dat`.
- `/` thành trang chủ thật: lời chào theo giờ, một dòng nói rõ chuỗi ngày đọc và thời gian hôm nay, vòng mục tiêu tái dùng `VongMucTieu`, lối tắt sang đồng hồ, lưới sách đang đọc dở, ba chip tâm trạng chọn theo giờ trong ngày, ba bài mới nhất từ bảng tin.
- `/dong-ho`: chọn 10/15/25/45 phút, đếm ngược vòng tròn, tạm dừng và chạy tiếp không mất thời gian đã đọc, kết thúc sớm vẫn ghi phần đã đọc, gắn được với cuốn đang đọc. Hết giờ thì tự ghi phiên và báo lại số phút.
- Phiên đọc ghi qua đúng bảng `sessions` cũ nên `/toi/thong-ke` nhận ngay, không cần đường dữ liệu riêng.
- Logic thuần mới: `dongHo.ts` (định dạng đồng hồ, cộng dồn thời gian chạy, dựng bản ghi phiên đọc) và `trangChu.ts` (lời chào, tâm trạng theo giờ, xếp sách đang đọc dở).
- Hai chỗ dễ sai đã chặn bằng test: đồng hồ tính theo mốc thời gian thật nên tab bị treo hay đồng hồ máy bị chỉnh lùi cũng không đếm sai, và chạy chưa tới một giây thì không ghi phiên rác.

Kiểm chứng: 64/64 test logic, `tsc --noEmit` sạch, lint sạch, build sạch với 15 route, 22/22 bước kiểm chứng đầu-cuối cho phần mới, và G3 24/24, G2 22/22, G1 21/21, trình đọc 16/16 vẫn đạt.

### G5 — Cộng đồng (xong)

- Bình luận ngay trên bảng tin: bấm số bình luận thì mở luồng dưới thẻ, viết và gửi được, lưu thẳng vào bài đăng trong máy.
- Ba mức lọc bảng tin: tất cả, chỉ người đang theo dõi, và riêng ghi chép công khai của mình.
- "Có thể bạn hợp gu": xếp người theo số sách trùng và thể loại trùng với giá sách của mình, bỏ qua người đã theo dõi, theo dõi được ngay tại chỗ.
- `/nguoi-dung/[id]`: hồ sơ người khác với số người theo dõi, dòng giới thiệu, thể loại quan tâm, ba giá sách (đang đọc, đã đọc, sách để đời) và bài đã đăng. Nút theo dõi bật tắt được. Mở hồ sơ của chính mình thì chuyển về `/toi`.
- Trang chi tiết sách thêm mục "Ai cũng đang đọc cuốn này", dẫn sang hồ sơ từng người.
- `/cong-dong/clb` và `/cong-dong/clb/[id]`: sáu câu lạc bộ mẫu, xin vào và rời được, thảo luận có sẵn vài lời của người dùng mẫu, vào nhóm rồi mới góp lời được và lời của mình lưu lại trong máy.
- Người dùng mẫu nay có giá sách riêng (`dangDoc`, `daDoc`) và câu lạc bộ có sẵn lời thảo luận, nên phần cộng đồng không còn trống trơn ở lần mở đầu tiên.
- Logic thuần mới trong `nguoiCungGu.ts`: hệ số Jaccard, gộp giá sách của một người, chấm điểm hợp gu theo sách và sở thích, tìm người đọc chung một cuốn.

Kiểm chứng: 74/74 test logic, `tsc --noEmit` sạch, lint sạch, build sạch với 18 route, 26/26 bước kiểm chứng đầu-cuối cho phần mới, và G4 22/22, G3 24/24, G2 22/22, G1 21/21, trình đọc 16/16 vẫn đạt.

### G6 — Hồ sơ và hoàn thiện (chưa làm)

Trang cá nhân gộp thống kê, chuỗi ngày đọc, sách để đời, ghi chép, số người theo dõi. Nhận xét thói quen đọc suy ra từ dữ liệu phiên đọc. Rà lại toàn bộ ở bề ngang 375px.

## Phần logic thuần cần viết và kiểm thử

Đặt trong `src/lib/`, không chạm React, kiểm thử bằng `node --test` như các file đã có trong `tests/`. Đây là phần dễ sai nhất và kiểm thử được mà không cần trình duyệt.

- `goiY.ts` (xong) — chấm điểm sách theo tâm trạng và sở thích, loại sách đã đọc, có yếu tố ngẫu nhiên ổn định theo ngày để danh sách không đứng im.
- `giaSach.ts` (xong) — đếm theo trạng thái, chuyển trạng thái, xếp sách vào giá tự tạo và chấm điểm.
- `nguoiCungGu.ts` (chưa làm) — độ tương đồng giữa hai giá sách theo hệ số Jaccard, tìm người đọc chung một cuốn.
- `nhanXetThoiQuen.ts` (chưa làm) — nhận dữ liệu phiên đọc đã gộp theo ngày, trả một câu nhận xét về thói quen.

## Rủi ro đang theo dõi

- **Khối lượng**: sáu giai đoạn, mỗi giai đoạn cỡ bằng cả MVP ban đầu. Chạy tuần tự, kiểm chứng từng giai đoạn, mỗi giai đoạn xong là xem được.
- **Dữ liệu mẫu dễ trông giả**: bảng tin ít bài và văn phong giống nhau sẽ làm tính năng trông như chưa xong. Cần đủ số lượng, mốc thời gian rải ra, giọng điệu khác nhau giữa các nhân vật.
- **Ranh giới thật và giả phải rõ**: người dùng cần biết ngay bài đăng và câu lạc bộ là dữ liệu mẫu chứ không phải người thật.
- **Đọc vắt qua nửa đêm**: thời gian đọc bị chia cho hai ngày lịch, mỗi ngày có thể dưới ngưỡng 60 giây nên không ngày nào được tính vào chuỗi. Đúng theo định nghĩa hiện tại nhưng đáng xem lại khi làm phần chuỗi ngày đọc trên hồ sơ.
- **Ngưỡng lưu trữ**: danh mục và dữ liệu mẫu đều là văn bản nên nhẹ; file sách người dùng tải lên mới là phần nặng.

## Cách kiểm chứng mỗi giai đoạn

1. `npm test` — logic thuần, không cần trình duyệt.
2. `npx tsc --noEmit`, `npm run lint`, `npm run build` — đều phải sạch.
3. Kịch bản đầu-cuối trong Chrome thật, nối tiếp các bước đã có.
4. Rà bề ngang 375px: thanh tab không che nội dung, không có thanh cuộn ngang ở bất kỳ trang nào.
5. Chạy lại đủ các bước kiểm chứng của trình đọc sau mỗi giai đoạn, vì trình đọc là phần đã hoạt động và không được phép hỏng.
