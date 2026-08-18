# GroBok

Ứng dụng đọc sách chạy trong trình duyệt, làm cho người Việt. Bạn tự tải file EPUB hoặc PDF của mình lên, đọc ngay tại chỗ với chữ được trình bày hợp với tiếng Việt, nghe sách bằng giọng đọc tiếng Việt, và theo dõi thói quen đọc qua thống kê và chuỗi ngày đọc.

Toàn bộ sách và dữ liệu đọc nằm trong máy bạn (IndexedDB). Không cần đăng nhập, không có server, không có gì được gửi đi đâu cả.

## Tính năng

- **Thư viện** — kéo thả file EPUB/PDF vào là xong. Tên sách, tác giả và ảnh bìa được đọc thẳng từ metadata trong file.
- **Tìm kiếm không dấu** — gõ `truyen kieu` vẫn ra *Truyện Kiều*.
- **Trình đọc EPUB** — lật trang bằng phím mũi tên hoặc bấm hai mép trang. Vị trí đang đọc được lưu lại, mở lại sách là về đúng chỗ cũ.
- **Trình đọc PDF** — render theo trang, tự vừa khung.
- **Typography tiếng Việt** — font Be Vietnam Pro và Literata có sẵn bộ ký tự tiếng Việt, giãn dòng mặc định 1.8 để dấu thanh chồng trên dấu mũ (ế, ộ, ữ) không dính vào dòng trên. Chỉnh được cỡ chữ, giãn dòng, font và ba tông nền: sáng, tối, giấy cũ.
- **Nghe sách** — đọc to bằng giọng tiếng Việt của trình duyệt, tự lật trang khi đọc hết trang, câu đang đọc được tô sáng.
- **Thống kê và chuỗi ngày đọc** — chỉ tính thời gian đọc thật: tab phải đang hiển thị và phải có tương tác trong vòng một phút gần nhất, nên mở tab rồi bỏ đi ăn cơm sẽ không được cộng giờ.

## Chạy thử

```bash
npm install
npm run dev
```

Mở http://localhost:3000, vào mục **Giá sách → Sách đã tải lên** rồi kéo một file EPUB vào là đọc được ngay.

Lần đầu mở, ứng dụng nạp sẵn một danh mục sách tiếng Việt cùng dữ liệu cộng đồng mẫu. Toàn bộ người dùng, bài đăng và câu lạc bộ trong phần cộng đồng là dữ liệu do ứng dụng tự tạo, không phải người thật.

Các lệnh khác:

```bash
npm test        # kiểm tra phần logic thuần (chuẩn hoá tiếng Việt, tách câu, streak, gợi ý, giá sách, ghi chép, đồng hồ đọc, người hợp gu)
npm run lint
npm run build
```

## Cấu trúc

```
src/
  app/                    # /, /dong-ho, /kham-pha, /sach/[id], /gia-sach, /cong-dong, /cong-dong/clb, /nguoi-dung/[id], /toi, /thu-vien, /doc/[id], /cai-dat…
  components/
    chung/                # BiaSach, TheSach, Chip, TheGhiChep, FormGhiChep — dùng lại ở nhiều trang
    khung/                # thanh tab dưới đáy (điện thoại) và thanh bên trái (máy tính)
    library/              # lưới sách, ô tìm kiếm, khung tải file lên
    reader/               # TrinhDocEpub, TrinhDocPdf, bảng typography, thanh nghe sách
    stats/                # vòng streak, biểu đồ ngày
  data/                   # danh mục sách và dữ liệu cộng đồng mẫu, tự soạn
  lib/
    db.ts                 # lược đồ Dexie
    repo/                 # lớp truy cập dữ liệu (xem phần dưới)
    seed.ts               # nạp dữ liệu mẫu lần đầu mở app
    sachRef.ts            # gom sách tải lên và sách trong danh mục về một hình dạng
    goiY.ts               # chấm điểm gợi ý theo tâm trạng và sở thích, bảng xếp hạng
    giaSach.ts            # trạng thái đọc, đếm theo trạng thái, xếp sách vào giá
    ghiChep.ts            # quy tắc ghi chép và hàm trộn bảng tin
    dongHo.ts             # đếm ngược, cộng dồn thời gian chạy, dựng bản ghi phiên đọc
    trangChu.ts           # lời chào theo giờ, tâm trạng gợi ý, sách đang đọc dở
    nguoiCungGu.ts        # độ trùng giá sách, gợi ý người hợp gu, người đọc chung một cuốn
    thoiGian.ts           # mô tả mốc thời gian kiểu "3 giờ trước"
    vietnamese.ts         # boDau(), chuanHoaTimKiem(), tachCau()
    tts.ts                # điều khiển speechSynthesis
    stats.ts              # gộp phiên đọc theo ngày, tính streak
  hooks/
tests/                    # chạy bằng node --test
```

## Vài chỗ đáng lưu ý trong code

**Mọi truy cập dữ liệu đi qua một interface.** `lib/repo/types.ts` khai báo `KhoDuLieu`, `lib/repo/local.ts` là bản dùng Dexie, `lib/repo/index.ts` chọn bản đang dùng. Muốn thêm backend sau này thì viết thêm một file implement cùng interface rồi đổi một dòng export — phần giao diện không phải sửa gì.

**Ngày được tính theo giờ địa phương, không theo UTC.** Việt Nam ở UTC+7 nên nếu dùng `toISOString()` thì mọi lần đọc trước 7 giờ sáng sẽ bị tính sang ngày hôm trước và làm đứt streak oan.

**Văn bản đưa cho TTS được tách thành từng câu ngắn.** Chrome cắt ngang utterance dài quá khoảng 15 giây, nên `tachCau()` chẻ đoạn thành các câu dưới 200 ký tự rồi nối tiếp nhau qua `onend`. Hàm này bỏ qua dấu chấm trong số thập phân (`1.5`) và trong từ viết tắt (`TP.`). Ngoài ra `speechSynthesis` của Chrome còn tự dừng khi hàng đợi chạy lâu, nên có một nhịp `pause`/`resume` mỗi 10 giây để giữ cho nó chạy tiếp.

**Danh sách giọng đọc nạp bất đồng bộ.** `getVoices()` trả mảng rỗng ở lần gọi đầu, phải đợi sự kiện `voiceschanged`. Máy không có giọng `vi-VN` thì ứng dụng báo rõ thay vì im lặng không phát.

**epub.js phải nạp phía client.** Thư viện này chạm vào `window` ngay khi import nên component bọc nó được nạp động với `ssr: false`, và effect có cờ huỷ cùng `rendition.destroy()` để StrictMode gọi effect hai lần ở chế độ dev không tạo ra hai bản render chồng nhau.

**Font phải được tiêm vào iframe.** epub.js dựng nội dung sách trong iframe riêng, CSS bên ngoài không với tới được, nên các quy tắc `@font-face` do `next/font` sinh ra được lấy từ tài liệu cha rồi chèn vào tài liệu trong iframe.

**Worker của pdf.js là file tĩnh.** `npm run copy-pdf-worker` chép nó từ `node_modules` sang `public/`, và lệnh này đã được gắn sẵn vào `dev` và `build`.

## Giới hạn hiện tại

- Chỉ chạy trên một máy: dữ liệu nằm trong IndexedDB của trình duyệt, chưa đồng bộ giữa các thiết bị.
- PDF bản scan không có lớp văn bản nên không nghe được và không tìm trong sách được; ứng dụng phát hiện và ẩn nút nghe kèm giải thích.
- Chất lượng giọng đọc phụ thuộc hoàn toàn vào giọng tiếng Việt mà hệ điều hành và trình duyệt cung cấp.
