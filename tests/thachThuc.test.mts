import assert from "node:assert/strict";
import test from "node:test";
import type { MucGiaSach, ReadingSession, ThachThuc } from "../src/lib/db";
import {
  hashtagThachThuc,
  ngayConLai,
  ngayGon,
  sapThachThuc,
  tienDoThachThuc,
  trangThaiThachThuc,
  trongKhoang,
} from "../src/lib/thachThuc.ts";

function tt(phan: Partial<ThachThuc> = {}): ThachThuc {
  return {
    id: "tt-1",
    ten: "Tháng Tám đọc đều",
    moTa: "",
    loaiMucTieu: "so-cuon",
    mucTieu: 3,
    batDau: "2026-08-01",
    ketThuc: "2026-08-31",
    nguoiTaoId: "toi",
    thanhVienIds: ["toi"],
    createdAt: 0,
    ...phan,
  };
}

function phien(date: string, seconds: number): ReadingSession {
  return { bookId: "b", date, startedAt: 0, seconds };
}

function daDoc(ketThucLuc?: number): MucGiaSach {
  return {
    id: `dm:${Math.random()}`,
    trangThai: "da-doc",
    giaIds: [],
    ketThucLuc,
    capNhatLuc: 0,
  };
}

test("khoảng ngày tính cả hai đầu", () => {
  assert.equal(trongKhoang("2026-08-01", tt()), true);
  assert.equal(trongKhoang("2026-08-31", tt()), true);
  assert.equal(trongKhoang("2026-07-31", tt()), false);
  assert.equal(trongKhoang("2026-09-01", tt()), false);
});

test("trạng thái đổi theo ngày hôm nay", () => {
  assert.equal(trangThaiThachThuc(tt(), "2026-07-20"), "sap-mo");
  assert.equal(trangThaiThachThuc(tt(), "2026-08-19"), "dang-chay");
  assert.equal(trangThaiThachThuc(tt(), "2026-09-02"), "da-dong");
});

test("ngày còn lại tính cả hôm nay, đã đóng thì bằng 0", () => {
  assert.equal(ngayConLai(tt(), "2026-08-31"), 1);
  assert.equal(ngayConLai(tt(), "2026-08-30"), 2);
  assert.equal(ngayConLai(tt(), "2026-09-01"), 0);
  // Chưa mở thì đếm trọn số ngày của thử thách.
  assert.equal(ngayConLai(tt(), "2026-07-01"), 31);
});

test("mục tiêu số phút cộng phiên đọc trong khoảng, bỏ phiên ngoài khoảng", () => {
  const t = tt({ loaiMucTieu: "so-phut", mucTieu: 100 });
  const kq = tienDoThachThuc(
    t,
    [phien("2026-07-31", 3600), phien("2026-08-02", 1800), phien("2026-08-03", 900)],
    [],
  );
  assert.equal(kq.daDat, 45);
  assert.equal(kq.xong, false);
});

test("mục tiêu số cuốn chỉ tính cuốn đọc xong trong khoảng", () => {
  const trongHan = new Date(2026, 7, 10, 12).getTime();
  const ngoaiHan = new Date(2026, 6, 10, 12).getTime();
  const kq = tienDoThachThuc(tt({ mucTieu: 2 }), [], [
    daDoc(trongHan),
    daDoc(ngoaiHan),
    // Cuốn đã đọc nhưng không ghi ngày xong thì không có căn cứ để tính.
    daDoc(undefined),
  ]);
  assert.equal(kq.daDat, 1);
  assert.equal(kq.tiLe, 0.5);
});

test("vượt mục tiêu thì tỉ lệ dừng ở 1", () => {
  const t = tt({ loaiMucTieu: "so-phut", mucTieu: 10 });
  const kq = tienDoThachThuc(t, [phien("2026-08-05", 3600)], []);
  assert.equal(kq.daDat, 60);
  assert.equal(kq.tiLe, 1);
  assert.equal(kq.xong, true);
});

test("thử thách chưa mở thì tiến độ bằng 0", () => {
  const t = tt({ loaiMucTieu: "so-phut", mucTieu: 60, batDau: "2026-09-01", ketThuc: "2026-09-30" });
  assert.equal(tienDoThachThuc(t, [phien("2026-08-20", 6000)], []).daDat, 0);
});

test("danh sách xếp đang chạy trước, rồi sắp mở, rồi đã đóng", () => {
  const ds = [
    tt({ id: "dong", batDau: "2026-06-01", ketThuc: "2026-06-30" }),
    tt({ id: "sap", batDau: "2026-09-01", ketThuc: "2026-09-30" }),
    tt({ id: "chay", batDau: "2026-08-01", ketThuc: "2026-08-31" }),
  ];
  assert.deepEqual(
    sapThachThuc(ds, "2026-08-19").map((t) => t.id),
    ["chay", "sap", "dong"],
  );
});

test("hashtag của thử thách bỏ tiền tố id", () => {
  assert.equal(hashtagThachThuc(tt({ id: "tt-thang-nay-ba-cuon" })), "thang-nay-ba-cuon");
  // Id không có tiền tố thì giữ nguyên, không cắt nhầm ký tự đầu.
  assert.equal(hashtagThachThuc(tt({ id: "doc-cung-nhau" })), "doc-cung-nhau");
});

test("ngày rút gọn còn ngày và tháng", () => {
  assert.equal(ngayGon("2026-08-01"), "01/08");
});
