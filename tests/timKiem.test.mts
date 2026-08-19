import assert from "node:assert/strict";
import test from "node:test";
import type { NguoiDung, SachDanhMuc } from "../src/lib/db";
import { gomTheoTacGia, sachCuaTacGia, timTatCa } from "../src/lib/timKiem.ts";

function sach(
  id: string,
  title: string,
  author: string,
  authorNorm: string,
): SachDanhMuc {
  return {
    id,
    title,
    author,
    titleNorm: title.toLowerCase(),
    authorNorm,
    moTa: "",
    tamTrang: [],
    theLoai: [],
  };
}

function nguoi(id: string, ten: string, laToi = false): NguoiDung {
  return {
    id,
    ten,
    tenNorm: ten.toLowerCase(),
    gioiThieu: "",
    soThich: [],
    sachDeDoi: [],
    dangDoc: [],
    daDoc: [],
    laToi,
  };
}

const DANH_MUC = [
  sach("s1", "Cánh đồng bất tận", "Nguyễn Ngọc Tư", "nguyen ngoc tu"),
  sach("s2", "Ngồi khóc trên cây", "Nguyễn Nhật Ánh", "nguyen nhat anh"),
  sach("s3", "Cho tôi xin một vé đi tuổi thơ", "Nguyễn Nhật Ánh", "nguyen nhat anh"),
  sach("s4", "Sống mòn", "Nam Cao", "nam cao"),
];

const NGUOI = [nguoi("mai-linh", "Mai Linh"), nguoi("toi", "Bạn", true)];

const THE_LOAI = [
  { ma: "van-hoc", nhan: "Văn học" },
  { ma: "trinh-tham", nhan: "Trinh thám" },
];

test("gom tác giả kèm số cuốn, nhiều cuốn xếp trước", () => {
  const ds = gomTheoTacGia(DANH_MUC);
  assert.deepEqual(
    ds.map((t) => [t.ten, t.soCuon]),
    [
      ["Nguyễn Nhật Ánh", 2],
      ["Nam Cao", 1],
      ["Nguyễn Ngọc Tư", 1],
    ],
  );
});

test("sách của một tác giả lấy theo tên bỏ dấu", () => {
  assert.deepEqual(
    sachCuaTacGia(DANH_MUC, "Nguyễn Nhật Ánh").map((s) => s.id),
    ["s2", "s3"],
  );
  assert.deepEqual(
    sachCuaTacGia(DANH_MUC, "nguyen nhat anh").map((s) => s.id),
    ["s2", "s3"],
  );
});

test("từ khoá rỗng không trả kết quả nào", () => {
  const kq = timTatCa("  ", { sach: DANH_MUC, nguoi: NGUOI, theLoai: THE_LOAI });
  assert.equal(kq.tong, 0);
});

test("gõ không dấu vẫn ra sách và tác giả", () => {
  const kq = timTatCa("nguyen nhat anh", {
    sach: DANH_MUC,
    nguoi: NGUOI,
    theLoai: THE_LOAI,
  });
  assert.deepEqual(
    kq.sach.map((s) => s.id),
    ["s2", "s3"],
  );
  assert.deepEqual(
    kq.tacGia.map((t) => t.ten),
    ["Nguyễn Nhật Ánh"],
  );
});

test("sách khớp ở tên xếp trước sách chỉ khớp ở tên tác giả", () => {
  const ds = [
    sach("a", "Nam Cao toàn tập", "Nhiều tác giả", "nhieu tac gia"),
    sach("b", "Sống mòn", "Nam Cao", "nam cao"),
  ];
  const kq = timTatCa("nam cao", { sach: ds, nguoi: [], theLoai: [] });
  assert.deepEqual(
    kq.sach.map((s) => s.id),
    ["a", "b"],
  );
});

test("tìm được thành viên nhưng bỏ qua bản ghi của chính mình", () => {
  const kq = timTatCa("bạn", { sach: [], nguoi: NGUOI, theLoai: [] });
  assert.equal(kq.nguoi.length, 0);
  assert.deepEqual(
    timTatCa("mai", { sach: [], nguoi: NGUOI, theLoai: [] }).nguoi.map((n) => n.id),
    ["mai-linh"],
  );
});

test("thể loại khớp cả nhãn có dấu lẫn mã", () => {
  const kq = timTatCa("trinh", { sach: [], nguoi: [], theLoai: THE_LOAI });
  assert.deepEqual(
    kq.theLoai.map((t) => t.ma),
    ["trinh-tham"],
  );
});
