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
- **Backend**: tính năng trước, backend sau. Khi cắm thật thì dùng Supabase (Postgres + Auth magic link + Storage + Realtime), viết thêm một bản cài đặt `KhoDuLieu` trong `src/lib/repo/supabase.ts`. Bảng Dexie đã đặt khoá và dấu thời gian theo hình dạng Postgres để ánh xạ một-một.
- **Nhóm dùng thử**: một nhóm nội bộ nhỏ trước, chưa mở công khai.
- **Chia sẻ file trong nhóm**: hiểu là "mượn sách" — thành viên đánh dấu file EPUB/PDF của mình để nhóm dùng chung. Đợt này chỉ ở mức local: bật cờ `chiaSeNhom` và xem danh sách, chưa có đường truyền. Rủi ro bản quyền đã ghi ở mục Rủi ro; giao diện phải nhắc chỉ chia sẻ sách có quyền phát tán.

## Kiến trúc điều hướng

| Khu vực | Đường dẫn | Nội dung |
|---|---|---|
| Trang chủ | `/` | Đang đọc dở, đồng hồ đọc, tiến độ mục tiêu hôm nay, gợi ý theo tâm trạng, vài bài mới |
| Khám phá | `/kham-pha` | Tìm sách, lọc thể loại, gợi ý theo tâm trạng, bảng xếp hạng |
| Giá sách | `/gia-sach` | Ba trạng thái đọc và các giá tự tạo |
| Cộng đồng | `/cong-dong` | Bảng tin cảm nhận, trích đoạn; câu lạc bộ ở `/cong-dong/clb` |
| Cá nhân | `/toi` | Thống kê, chuỗi ngày đọc, sách để đời, ghi chép, người theo dõi |

Các đường dẫn khác: `/thu-vien` (file đã tải lên), `/thu-vien/nhom` (file chia sẻ trong nhóm), `/viet` (soạn bài đăng), `/sach/[id]`, `/gia-sach/[id]`, `/dong-ho`, `/nguoi-dung/[id]`, `/kham-pha/tac-gia/[ten]`, `/cong-dong/thach-thuc` và `/cong-dong/thach-thuc/[id]`, `/toi/ghi-chep`, `/toi/thong-ke`, `/toi/so-thich`, `/cai-dat`, và `/doc/[id]` cho trình đọc — trang này chiếm trọn màn hình, không kèm khung điều hướng.

Nút `+` ở giữa thanh tab (và đầu thanh bên trái) không phải một mục điều hướng: nó mở bảng năm hành động tạo nội dung.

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

### G6 — Hồ sơ và hoàn thiện (xong)

- `/toi` gộp thống kê, chuỗi ngày đọc, sách để đời, ghi chép gần đây, số người theo dõi.
- `nhanXetThoiQuen.ts` đọc phiên đọc đã gộp theo ngày rồi trả vài câu nhận xét: sắp đứt chuỗi, tuần này so với tuần trước, khung giờ và ngày trong tuần hay đọc, mức đạt mục tiêu. Hiện ở cả `/toi` và `/toi/thong-ke`.

### G7 — Tạo nội dung (xong)

- Nút `+` nổi giữa thanh tab và ở đầu thanh bên trái, mở bảng năm hành động: bắt đầu đọc, viết bài chia sẻ, lưu trích đoạn, tạo giá sách, viết một dòng. Ẩn cùng lúc với khung điều hướng khi đang ở `/doc/*`.
- `/viet`: chọn sách (tìm trong danh mục lẫn file đã tải lên), bốn kiểu bài, chấm sao, đính ảnh, chọn công khai hay chỉ mình, chọn đăng vào câu lạc bộ nào. Kiểu trích đoạn và một dòng lưu cả `GhiChep` lẫn `BaiDang` khi để công khai.
- Ảnh: bảng `anh` trong Dexie `version(3)`, nén qua canvas sang WebP cạnh dài ≤1600px. `ChonAnh` để chọn và xem trước, `LuoiAnh` để hiển thị.
- Thẻ bài đăng trên bảng tin và trang chủ hiện đủ ảnh và dãy sao.
- Logic thuần mới: `anh.ts` (thu nhỏ giữ tỉ lệ, chặn tệp sai kiểu hoặc quá lớn), `baiDang.ts` (kiểm tra, tạo bài, tách hashtag có dấu tiếng Việt).

### G8 — Câu lạc bộ bốn tab (xong)

- `/cong-dong/clb/[id]` chia bốn tab theo `?tab=`: Trang chủ (ảnh bìa, hashtag, giới thiệu, nội quy, sách đọc chung, thành viên), Bài đăng, Ảnh (gom từ bài đăng của nhóm), Chat.
- Chat lưu ở bảng `chatClb`, chia dòng theo ngày. Chưa vào nhóm thì cả ô đăng bài lẫn ô chat đều khoá.
- Sáu câu lạc bộ mẫu có thêm nội quy, hashtag, quản trị và ít tin nhắn mẫu.
- Logic thuần mới: `clb.ts` — lọc bài theo nhóm, gom ảnh, quyền đăng, tóm tắt nhóm.

### G9 — Thử thách đọc (xong)

- `/cong-dong/thach-thuc` và `/cong-dong/thach-thuc/[id]`: thử thách theo số cuốn hoặc số phút, có thời hạn, tham gia và rời được, vòng tiến độ và bảng xếp hạng người tham gia.
- Bảng `thachThuc` trong Dexie `version(3)`, bốn thử thách mẫu bám mốc thời gian tương đối.
- Khối "Thử thách" và "Xin gợi ý sách" (`kieu === "hoi-sach"`) trên `/cong-dong`; trang chủ nhắc thử thách đang chạy còn thiếu bao nhiêu.
- Logic thuần mới: `thachThuc.ts` — tiến độ, ngày còn lại, trạng thái, xếp hạng; biên ngày tính cả hai đầu.

### G10 — Khám phá mở rộng (xong)

- Ô tìm ở `/kham-pha` trả kết quả chia ba nhóm: sách, tác giả, thành viên. Thêm khối "Theo tác giả" và giá sách đang được xem nhiều.
- `/kham-pha/tac-gia/[ten]`: mọi cuốn của một tác giả, so khớp bằng `authorNorm`.
- Hàng "Sách để đời" kiểu story ở đầu trang chủ, ô đầu là nút thêm của chính mình.
- `HangNgang` dùng chung cho story, thử thách và câu lạc bộ.
- Logic thuần mới: `timKiem.ts` — tìm gộp ba nhóm, gom danh sách tác giả kèm số cuốn.

### G11 — Hồ sơ và phân tích sở thích (xong)

- `/toi/so-thich`: tỉ lệ thể loại, tác giả hay đọc, độ dài sách, phân bố điểm tự chấm, so tháng này với tháng trước; biểu đồ bằng `recharts`.
- `/toi` dựng lại theo bố cục hồ sơ: avatar, dải nút sang trang phân tích, chip thể loại quan tâm, vòng mục tiêu năm, lưới sách để đời có ô `+`, và bốn con số cuối trang (xếp hạng đọc, phút mỗi tháng, file đang chia sẻ, nhóm đã vào) — có ghi rõ xếp hạng tính trên thành viên mẫu.
- `/cai-dat` thêm ô đặt mục tiêu số cuốn mỗi năm (`Settings.mucTieuNam`).
- Logic thuần mới: `soThich.ts`, `hoSo.ts` (số cuốn đọc xong trong năm, xếp hạng, trung bình phút mỗi tháng — tháng nghỉ vẫn nằm trong mẫu số).

### G12 — Chia sẻ file trong nhóm (mức local)

- `/thu-vien`: mỗi cuốn có công tắc "Chia sẻ với nhóm", ghi `chiaSeNhom` và `nguoiTaiLenId` qua `kho.datChiaSeSach`.
- `/thu-vien/nhom`: file mình chia sẻ và file người khác chia sẻ, kèm hai dòng nói rõ danh sách hiện chỉ nằm trong máy này và nhắc chỉ chia sẻ sách có quyền phát tán.
- Logic thuần mới: `chiaSe.ts` — phân nhóm file theo người tải lên, cộng và mô tả dung lượng.

### G13 — Supabase (đợt sau)

Viết `src/lib/repo/supabase.ts` cài cùng interface `KhoDuLieu`, đổi một dòng export trong `src/lib/repo/index.ts`. Auth magic link, ảnh vào Storage (bảng `anh` local thành bộ đệm ngoại tuyến), chat câu lạc bộ chuyển sang Realtime.

### G14 — Kho file mở rộng được (đã chạy thật với R2)

File sách tách khỏi metadata: metadata ở Postgres của Supabase, còn nội dung file ở kho đối tượng Cloudflare R2. Lý do chọn R2 là băng thông ra không mất tiền — sách được mở đi mở lại nên tiền thật nằm ở lượt tải xuống chứ không ở dung lượng lưu. Ở mức 300 người và 320GB tải mỗi tháng, R2 tốn khoảng 0,8 đô một tháng trong khi Supabase Storage hay S3 tốn khoảng 30 đô. Mười GB đầu ở R2 và gói miễn phí của Supabase gánh được giai đoạn đầu, nên khởi điểm là 0 đồng.

Bốn luật giữ cho chi phí không phình:

- **Mặc định vẫn là cục bộ.** Sách đọc một mình nằm nguyên trong máy như hiện nay; chỉ cuốn bật chia sẻ mới lên kho chung. Đây là đòn nặng nhất, cắt phần lớn dung lượng phải trả tiền, và cũng thu hẹp luôn rủi ro bản quyền vì máy chủ chỉ giữ file đã được chia sẻ.
- **Khử trùng lặp theo chuỗi băm SHA-256 của nội dung.** Cả nhóm cùng một cuốn thì kho chỉ giữ một bản.
- **Bộ đệm.** File tải về giữ lại trong IndexedDB, dọn bản lâu không đụng tới khi vượt hạn mức; bản gốc của chính máy không bao giờ bị dọn.
- **Hạn mức.** Mỗi file tối đa 50MB, mỗi người tối đa 2GB — chặn ở cả client lẫn Postgres.

Đã dựng (chưa cần khoá R2):

- `src/lib/khoFile.ts` — băm nội dung, dựng khoá trong kho, kiểm cỡ file và hạn mức, chọn bản cần dọn khỏi bộ đệm. Kèm `tests/khoFile.test.mts`.
- `src/lib/db.ts` version 5 — hai bảng `fileKho` (nội dung, khoá là chuỗi băm) và `fileSoHuu` (ai giữ file nào); `Book.fileHash`.
- `src/lib/repo/types.ts` — interface `KhoFile`, tách khỏi `KhoDuLieu` vì hai bên sẽ nằm ở hai nơi khác nhau và không phải đổi cùng lúc.
- `src/lib/repo/fileLocal.ts` — bản cài đặt trong máy, đã chạy đủ luật khử trùng lặp, hạn mức và đếm số người giữ.
- `kho.datChiaSeSach` và `kho.xoaSach` đi qua kho file, nên hạn mức tính đúng ngay từ bây giờ; `/thu-vien/nhom` hiện thanh "Đã dùng … trên 2,0 GB", `/thu-vien` hiện câu báo lỗi khi quá cỡ hoặc hết chỗ.
- `docs/luoc-do-kho-file.sql` — lược đồ Postgres tương ứng: hai bảng trên, trigger chặn hạn mức, trigger dọn nội dung không còn ai giữ (đẩy khoá vào hàng đợi `file_cho_xoa` để tác vụ nền xoá trong R2), và chính sách RLS.

Phần cần khoá, dựng sau khi có bucket `grobok-sach` thật:

- `src/lib/kySigV4.ts` — tự ký URL theo AWS Signature Version 4 bằng `crypto.subtle`, không kéo `@aws-sdk` vào. Ký dạng tham số truy vấn với `UNSIGNED-PAYLOAD`, chỉ ký header `host`, vùng `auto`. `tests/kySigV4.test.mts` đối chiếu với vector mẫu chính thức của AWS.
- `src/app/api/kho-file/route.ts` — chỗ duy nhất đọc khoá R2. Nhận `viec` là `day` / `tai` / `xoa`, kiểm chuỗi băm phải đúng 64 ký tự hex rồi **tự dựng đường dẫn từ chuỗi băm đó**, nên người gọi không trỏ được vào khoá bất kỳ. `day` và `tai` trả về URL ký hạn 10 phút; `xoa` thì máy chủ tự gọi DELETE để khỏi phải mở CORS cho DELETE. Route trả 503 khi thiếu khoá và **503 khi chạy ở production** — đây là chốt chặn tạm, phải thay bằng kiểm phiên Supabase (G13) trước khi đưa lên mạng, vì hiện chưa có gì ngăn người lạ gọi.
- `src/lib/repo/fileR2.ts` — cài `KhoFile` trên R2: xin URL từ route, kiểm cỡ và hạn mức, băm nội dung, **thấy chuỗi băm đã có trong kho thì bỏ qua luôn lượt tải lên** (chỗ khử trùng lặp phát huy), tải lên rồi ghi bản đệm trong máy. `boSoHuu` về 0 người giữ thì nhờ route xoá khỏi R2.
- `src/lib/repo/fileChung.ts` — phần dùng chung của hai bản cài đặt; `src/lib/repo/khoFileHienTai.ts` — chọn kho theo `NEXT_PUBLIC_KHO` (`mang` hoặc `local`), để riêng file cho khỏi vòng import, kèm cờ `KHO_TREN_MANG` cho phần chữ trong giao diện nói đúng file đi đâu.
- `.env.example` — danh sách biến cần điền. Khoá R2 và `SUPABASE_SERVICE_ROLE_KEY` tuyệt đối không được mang tiền tố `NEXT_PUBLIC_`: biến có tiền tố đó bị Next nhét thẳng vào gói tải xuống trình duyệt.

Bucket giữ ở chế độ riêng tư: không bật public access, không bật tên miền `r2.dev`. File chỉ ra ngoài qua URL ký hạn ngắn do máy chủ cấp. Token API giới hạn đúng bucket `grobok-sach`, quyền Object Read & Write.

Kiểm chứng ngày 20/08/2026 (chạy thật, không phải giả lập): ký URL rồi PUT trả 200, GET trả 200 và nội dung khớp từng byte với `content-type: application/epub+zip`, DELETE trả 204, GET sau khi xoá trả 404, URL hết hạn trả 403. Chạy tiếp qua giao diện với `NEXT_PUBLIC_KHO=mang`: tải sách lên `/thu-vien` rồi bấm "Chia sẻ với nhóm" thì trình duyệt PUT thẳng lên R2 (200), HEAD từ ngoài xác nhận object có thật đúng 2429 byte; bấm "Ngừng chia sẻ" thì hai bảng trong máy sạch, `Book.fileHash` về rỗng và HEAD trả 404. Console không lỗi.

Còn lại: thay chốt chặn production bằng kiểm phiên Supabase, và tác vụ nền đọc hàng đợi `file_cho_xoa`. Khoá R2 không bao giờ được gửi xuống trình duyệt.

## Đợt D — dựng lại giao diện theo bố cục Flybook (xong)

Mục tiêu đợt này là phần nhìn, không đổi mô hình dữ liệu (trừ bảng thông báo mới ở D8). Chép bố cục, khoảng cách và hình dạng thành phần từ ảnh chụp trong `Flybook/`; không chép tên, logo, biểu tượng riêng, ảnh minh hoạ hay chuỗi chữ Hàn của họ. Mọi ảnh trang trí (thẻ câu lạc bộ, thử thách, thẻ curation) dùng nền chuyển sắc tự sinh từ `src/lib/mauNen.ts`.

### Bảng màu

Ba bảng màu trong `src/app/globals.css` và `BANG_MAU` của `src/lib/theme.ts` phải giống nhau từng giá trị. Giao diện sáng đổi sang nền trắng, nhấn xanh `#1b64f2`, viền gần như vô hình; thêm hai biến dùng chung: `--dai` (dải xám dày ngăn khối, thay cho viền thẻ) và `--chu-nhat` (chữ đặt trên nền nhấn).

Các giá trị chữ mờ và màu nhấn đã được chỉnh lại sau khi đo tương phản WCAG (xem phần kiểm chứng bên dưới): sáng `--chu-mo: #676c78`, tối `--chu-mo: #9498a0`, giấy `--chu-mo: #635742` và `--nhan: #7a4f19`. Chữ trên nền nhấn phải dùng `var(--chu-nhat)` chứ không được viết cứng `#fff` — nền nhấn của giao diện tối là màu sáng, chữ trắng đặt lên chỉ đạt 3.16.

### Chuẩn trình bày

- Khung trang: hằng `KHUNG_TRANG` trong `src/components/khung/khungTrang.ts`, dùng cho cả header lẫn thân trang.
- Ngăn khối bằng `DaiNgan` thay cho viền thẻ; thẻ dùng nền `--nen-phu` với `rounded-2xl`.
- Tiêu đề mục dùng `TieuDeMuc` (có chỗ cho liên kết phụ bên phải).
- Hàng ngang cuộn: `-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1`.
- Vùng chạm của nút và ô nhập tối thiểu 44px.

### Các giai đoạn

- **D1** — nền thiết kế: bảng màu mới, `HeaderApp`, `khungTrang.ts`, `DaiNgan`, `TieuDeMuc`, `OTimKiem`, `NutTheoDoi`, `ThanhTabNgang`, thêm prop cỡ cho `TheSach` / `Chip` / `ThanhTienDo`.
- **D2** — khung ứng dụng: header dính trên, thanh tab dưới cao hơn với nút `+` nhô lên, bộ icon đường nét, thanh bên trái và bảng "tạo nội dung" theo màu mới.
- **D3** — trang chủ: hàng "Sách để đời" kiểu thẻ chữ nhật thay cho vòng tròn, dải số liệu mảnh, bảng tin tràn viền (`TheGhiChep` có thêm kiểu `bang-tin`).
- **D4** — cộng đồng: hàng câu lạc bộ của tôi, hàng "Xin gợi ý sách", danh sách thử thách dọc, hàng "Có thể bạn hợp gu", bảng tin.
- **D5** — khám phá: ô tìm kiếm trên cùng, lưới "Lúc này đọc gì?", hàng sách đang đọc nhiều, sách mượn được trong nhóm, giá sách nổi bật, chip tác giả.
- **D6** — cá nhân: dải phân tích sở thích, hồ sơ ba cột số, sách để đời ba ô, mục tiêu năm dạng thanh ngang, bốn con số cuối trang.
- **D7** — câu lạc bộ: header riêng có tên nhóm căn giữa và nút chia sẻ, bốn tab gạch chân, trang chủ có ảnh bìa tràn viền và avatar nhóm 64 kèm vương miện, tab ảnh chuyển sang hai cột giữ tỉ lệ gốc, chat có mốc ngày căn giữa và ô nhập dính đáy, nút `+` nổi dẫn thẳng `/viet?clb=<id>`.
- **D8** — thông báo và tìm kiếm từ header: bảng `thongBao` (`db` lên `version(4)`), `src/lib/thongBao.ts` kèm test, trang `/thong-bao`, chấm đỏ trên chuông, kính lúp dẫn `/kham-pha?tim=1`.
- **D9** — rà soát: xem phần kiểm chứng bên dưới.

### Kiểm chứng đợt D (ghi lại ngày 20/08/2026)

- `npm test` 158/158, `npx tsc --noEmit`, `npm run lint`, `npm run build` đều sạch.
- Rà bề ngang 375px qua CDP trên 24 tuyến (kể cả bốn tab câu lạc bộ, trang thử thách và trang người dùng): không tuyến nào có thanh cuộn ngang, không phần tử nào tràn khỏi khung ngoài các hàng cuộn ngang cố ý. Các vùng chạm dưới 44px còn lại đều là liên kết chữ nằm giữa câu hoặc tên người trong thẻ; mỗi thẻ vẫn có một nút đủ 44px bên cạnh.
- Rà tương phản chữ/nền theo WCAG trên cả ba giao diện (sáng, tối, giấy) và bảy tuyến chính, tính cả nền trong suốt của header và thanh tab: không còn chỗ nào dưới ngưỡng. Ba chỗ hỏng tìm được đã sửa: chữ mờ quá nhạt ở cả ba bảng màu, chữ trắng viết cứng trên nền nhấn, và màu nhấn của giao diện giấy đặt trên chip `--nhan-mo`.
- Chạy lại luồng câu lạc bộ trong Chrome: vào nhóm, gửi tin nhắn, tải lại trang thì tin vẫn còn; tham gia thử thách thì nút đổi thành "Rời thử thách"; console sạch.
- Nâng vùng chạm trong `src/components/reader/ThanhTts.tsx` lên 44px — việc còn nợ từ đợt trước, nay đã xong.
- Còn nợ: G13 Supabase (kéo theo phần kiểm phiên đăng nhập của G14).

Lưu ý khi chạy lại các kịch bản kiểm chứng: `npm run build` xoá chunk của `npm run dev`, nên máy chủ dev đang chạy sẽ trả 404 cho `_next/static/chunks/main-app.js` và mọi trang chỉ hiện phần dựng sẵn (chữ "Đang mở…"). Khởi động lại dev trước khi rà bằng trình duyệt.

## Phần logic thuần cần viết và kiểm thử

Đặt trong `src/lib/`, không chạm React, kiểm thử bằng `node --test` như các file đã có trong `tests/`. Đây là phần dễ sai nhất và kiểm thử được mà không cần trình duyệt.

- `goiY.ts` (xong) — chấm điểm sách theo tâm trạng và sở thích, loại sách đã đọc, có yếu tố ngẫu nhiên ổn định theo ngày để danh sách không đứng im.
- `giaSach.ts` (xong) — đếm theo trạng thái, chuyển trạng thái, xếp sách vào giá tự tạo và chấm điểm.
- `nguoiCungGu.ts` (xong) — độ tương đồng giữa hai giá sách theo hệ số Jaccard, tìm người đọc chung một cuốn.
- `nhanXetThoiQuen.ts` (xong) — nhận dữ liệu phiên đọc đã gộp theo ngày, trả vài câu nhận xét về thói quen.
- `anh.ts`, `baiDang.ts`, `clb.ts`, `thachThuc.ts`, `timKiem.ts`, `soThich.ts`, `hoSo.ts`, `chiaSe.ts` (xong) — xem mô tả ở từng giai đoạn G7–G12.

## Rủi ro đang theo dõi

- **Khối lượng**: sáu giai đoạn, mỗi giai đoạn cỡ bằng cả MVP ban đầu. Chạy tuần tự, kiểm chứng từng giai đoạn, mỗi giai đoạn xong là xem được.
- **Dữ liệu mẫu dễ trông giả**: bảng tin ít bài và văn phong giống nhau sẽ làm tính năng trông như chưa xong. Cần đủ số lượng, mốc thời gian rải ra, giọng điệu khác nhau giữa các nhân vật.
- **Ranh giới thật và giả phải rõ**: người dùng cần biết ngay bài đăng và câu lạc bộ là dữ liệu mẫu chứ không phải người thật.
- **Đọc vắt qua nửa đêm**: thời gian đọc bị chia cho hai ngày lịch, mỗi ngày có thể dưới ngưỡng 60 giây nên không ngày nào được tính vào chuỗi. Đúng theo định nghĩa hiện tại nhưng đáng xem lại khi làm phần chuỗi ngày đọc trên hồ sơ.
- **Bản quyền khi chia sẻ file**: cho thành viên dùng chung file EPUB/PDF là chuyện khác hẳn việc mỗi người tự đọc file của mình. Đợt này giữ ở mức local nên chưa phát tán gì, nhưng khi cắm Supabase Storage phải cân nhắc lại: giới hạn trong nhóm kín, ghi nhật ký ai tải lên, và giữ dòng nhắc trong giao diện.
- **Ngưỡng lưu trữ**: danh mục và dữ liệu mẫu đều là văn bản nên nhẹ; file sách người dùng tải lên mới là phần nặng. Xem G14 để biết cách chặn: chỉ đẩy lên cuốn được chia sẻ, khử trùng lặp theo nội dung, hạn mức 2GB mỗi người.

## Trạng thái kiểm chứng G12 (ghi lại ngày 19/08/2026)

Đã xong:

- `npm test` 150/150, `npx tsc --noEmit`, `npm run lint`, `npm run build` đều sạch.
- Kịch bản đầu-cuối trong Chrome cho G10, G11, G12: tìm kiếm gom nhóm và trang tác giả, `/toi/so-thich` khớp với sách thật trên giá, bật chia sẻ một file rồi thấy nó trong `/thu-vien/nhom`.
- Rà bề ngang 375px bằng Chrome headless qua CDP trên 19 tuyến: không tuyến nào có thanh cuộn ngang (`scrollWidth == clientWidth == 375`), không nội dung nào bị thanh tab dưới hay nút `+` che. Các vùng chạm dưới 44px đã được nâng bằng `min-h-11`; riêng liên kết tiêu đề trong thẻ, tên tác giả trên bảng tin và nút "xem thêm" giữa đoạn văn cố tình giữ nhỏ để không phá nhịp thẻ, mỗi thẻ đều đã có một nút hành động đủ 44px bên cạnh.
- Trình đọc EPUB (file thử một chương): mở sách, ẩn khung điều hướng, bảng "Aa" đổi kiểu chữ / cỡ chữ / giãn dòng / nền ăn ngay vào iframe, console sạch. Đọc to chạy đủ vòng: "Nghe trang này" → tô sáng đoạn đang đọc → "Tạm dừng" → "Tiếp tục" → "Dừng" trả về trạng thái đầu.

Còn lại lúc đó, nay đã xong trong đợt D (xem phần "Kiểm chứng trình đọc" bên dưới): sách nhiều trang, nhánh PDF, đọc to trên PDF, vùng chạm trong `ThanhTts`. Chỉ còn G13 — Supabase, đợt sau.

## Kiểm chứng trình đọc (ghi lại ngày 20/08/2026)

Chạy trong Chrome headless qua CDP, tải file lên bằng `DOM.setFileInputFiles` nên đi đúng đường của người dùng thật. Hai file thử: `sach-dai.epub` (ba chương) và `tai-lieu-thu.pdf` (ba trang).

- **EPUB nhiều chương**: mở sách hiện chương 1 ở 0%; lật phải bốn lần lên 30%, sáu lần nữa sang chương 3 ở 70%; tải lại trang vẫn đúng chương 3 và 70%; lật trái một lần về chương 2 ở 65%. Thanh tiến độ trong header khớp với số phần trăm (`width: 65.2174%`).
- **Thư viện**: quay về `/thu-vien` thấy bìa cuốn đó ghi 65%.
- **Đọc to trên EPUB**: máy có 22 giọng; "Nghe" mở thanh điều khiển, "Nghe trang này" chạy và hiện câu đang đọc ("Doan van so 1 cua chuong 2."), "Tạm dừng" rồi "Dừng" trả về trạng thái đầu.
- **PDF**: trang dựng bằng canvas, header ghi "1 / 3" ở 33%; lật hai lần sang "3 / 3" ở 100%. Đọc to trên PDF cũng chạy, câu đang đọc lấy đúng từ trang hiện tại ("Trang 3 - Cuon PDF Thu Nghiem Dong so 1…").
- Console sạch trong cả hai nhánh.

Lưu ý khi đọc kết quả: số phần trăm trong header ẩn dưới bề ngang `sm`, muốn đo bằng script thì phải mở ở bề ngang máy tính hoặc đọc `style.width` của thanh tiến độ.

## Cách kiểm chứng mỗi giai đoạn

1. `npm test` — logic thuần, không cần trình duyệt.
2. `npx tsc --noEmit`, `npm run lint`, `npm run build` — đều phải sạch.
3. Kịch bản đầu-cuối trong Chrome thật, nối tiếp các bước đã có.
4. Rà bề ngang 375px: thanh tab không che nội dung, không có thanh cuộn ngang ở bất kỳ trang nào.
5. Chạy lại đủ các bước kiểm chứng của trình đọc sau mỗi giai đoạn, vì trình đọc là phần đã hoạt động và không được phép hỏng.
