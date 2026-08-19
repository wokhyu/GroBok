import assert from "node:assert/strict";
import test from "node:test";
import type { MucGiaSach, ReadingSession, SachDanhMuc } from "../src/lib/db";
import { nhanXetSoThich, phanTichSoThich, soSanhThang } from "../src/lib/soThich.ts";

function sach(
  id: string,
  theLoai: string[],
  author: string,
  soTrang?: number,
): SachDanhMuc {
  return {
    id,
    title: id,
    author,
    titleNorm: id,
    authorNorm: author.toLowerCase(),
    moTa: "",
    tamTrang: [],
    theLoai,
    soTrang,
  };
}

function muc(id: string, diem?: number): MucGiaSach {
  return { id, trangThai: "da-doc", giaIds: [], diem, capNhatLuc: 0 };
}

function phien(date: string, seconds: number): ReadingSession {
  return { bookId: "b", date, startedAt: 0, seconds };
}

const DANH_MUC = [
  sach("a", ["van-hoc"], "Nam Cao", 200),
  sach("b", ["van-hoc", "tam-ly"], "Nam Cao", 400),
  sach("c", ["trinh-tham"], "Agatha Christie"),
];

test("chỉ tính những cuốn có trong danh mục", () => {
  const pt = phanTichSoThich(
    [muc("dm:a"), muc("dm:c"), muc("local:tep-cua-toi")],
    DANH_MUC,
    [],
    "2026-08-19",
  );
  assert.equal(pt.soCuon, 2);
});

test("một cuốn nhiều thể loại được tính vào từng thể loại", () => {
  const pt = phanTichSoThich([muc("dm:b")], DANH_MUC, [], "2026-08-19");
  assert.deepEqual(
    pt.theLoai.map((t) => [t.ma, t.soCuon, t.tiLe]),
    [
      ["tam-ly", 1, 0.5],
      ["van-hoc", 1, 0.5],
    ],
  );
});

test("tác giả nhiều cuốn xếp đầu", () => {
  const pt = phanTichSoThich(
    [muc("dm:a"), muc("dm:b"), muc("dm:c")],
    DANH_MUC,
    [],
    "2026-08-19",
  );
  assert.equal(pt.tacGia[0].ma, "Nam Cao");
  assert.equal(pt.tacGia[0].soCuon, 2);
});

test("số trang trung bình bỏ qua cuốn không ghi số trang", () => {
  const pt = phanTichSoThich(
    [muc("dm:a"), muc("dm:b"), muc("dm:c")],
    DANH_MUC,
    [],
    "2026-08-19",
  );
  assert.equal(pt.soTrangTrungBinh, 300);
});

test("điểm trung bình và phân bố sao chỉ tính cuốn đã chấm", () => {
  const pt = phanTichSoThich(
    [muc("dm:a", 5), muc("dm:b", 4), muc("dm:c")],
    DANH_MUC,
    [],
    "2026-08-19",
  );
  assert.equal(pt.diemTrungBinh, 4.5);
  assert.deepEqual(pt.phanBoDiem, [0, 0, 0, 1, 1]);
});

test("chưa chấm cuốn nào thì điểm trung bình bằng 0 chứ không phải NaN", () => {
  const pt = phanTichSoThich([muc("dm:c")], DANH_MUC, [], "2026-08-19");
  assert.equal(pt.diemTrungBinh, 0);
  assert.equal(pt.soTrangTrungBinh, 0);
});

test("so sánh hai cửa sổ 30 ngày, bỏ phiên quá cũ", () => {
  const kq = soSanhThang(
    [
      phien("2026-08-19", 600), // kỳ này
      phien("2026-07-25", 1200), // kỳ này
      phien("2026-07-01", 1800), // kỳ trước
      phien("2026-01-01", 6000), // quá cũ, bỏ
    ],
    "2026-08-19",
  );
  assert.equal(kq.thangNay, 30);
  assert.equal(kq.thangTruoc, 30);
  assert.equal(kq.chenhLech, 0);
});

test("giá sách trống thì nhận xét nói thẳng là chưa phân tích được", () => {
  const pt = phanTichSoThich([], DANH_MUC, [], "2026-08-19");
  const cau = nhanXetSoThich(pt, (ma) => ma);
  assert.equal(cau.length, 1);
  assert.match(cau[0], /chưa/);
});

test("nhận xét nêu thể loại chiếm nhiều nhất kèm phần trăm", () => {
  const pt = phanTichSoThich([muc("dm:a"), muc("dm:b")], DANH_MUC, [], "2026-08-19");
  const cau = nhanXetSoThich(pt, (ma) => (ma === "van-hoc" ? "Văn học" : ma));
  assert.match(cau[0], /Văn học chiếm 67%/);
});
