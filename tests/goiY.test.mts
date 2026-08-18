/**
 * Kiểm tra bộ chấm điểm gợi ý. Mọi phép tính dùng ngày cố định để kết quả không
 * phụ thuộc lúc chạy test.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import { bangXepHang, chamDiemSach, goiYSach } from "../src/lib/goiY.ts";

const NGAY = "2026-08-18";

function sach(
  id: string,
  theLoai: string[],
  tamTrang: string[],
  diemTb = 4,
  luotDanhGia = 100,
) {
  return {
    id,
    title: id,
    author: "Không rõ",
    titleNorm: id,
    authorNorm: "khong ro",
    moTa: "",
    theLoai,
    tamTrang,
    diemTb,
    luotDanhGia,
  };
}

test("khớp tâm trạng ăn đứt khớp một thể loại quan tâm", () => {
  const boiCanh = { tamTrang: "buon", soThich: ["khoa-hoc"] };
  const hopTamTrang = chamDiemSach(sach("a", [], ["buon"]), boiCanh);
  const hopTheLoai = chamDiemSach(sach("b", ["khoa-hoc"], []), boiCanh);
  assert.ok(hopTamTrang > hopTheLoai);
});

test("khớp nhiều thể loại quan tâm thì điểm cộng dồn", () => {
  const boiCanh = { soThich: ["khoa-hoc", "lich-su"] };
  const mot = chamDiemSach(sach("a", ["khoa-hoc"], []), boiCanh);
  const hai = chamDiemSach(sach("b", ["khoa-hoc", "lich-su"], []), boiCanh);
  assert.ok(hai > mot);
});

test("không khớp gì vẫn có điểm không âm", () => {
  assert.ok(chamDiemSach(sach("a", [], []), { tamTrang: "buon" }) >= 0);
});

test("sách đã đọc bị loại khỏi gợi ý", () => {
  const danhMuc = [sach("a", [], ["buon"]), sach("b", [], ["buon"])];
  const kq = goiYSach(danhMuc, { tamTrang: "buon", daDoc: ["a"] });
  assert.deepEqual(
    kq.map((s) => s.id),
    ["b"],
  );
});

test("cắt đúng số lượng yêu cầu", () => {
  const danhMuc = Array.from({ length: 30 }, (_, i) => sach(`s${i}`, [], ["buon"]));
  assert.equal(goiYSach(danhMuc, { tamTrang: "buon" }, 5).length, 5);
});

test("cùng ngày thì thứ tự không đổi giữa hai lần gọi", () => {
  const danhMuc = Array.from({ length: 20 }, (_, i) => sach(`s${i}`, [], ["buon"]));
  const lan1 = goiYSach(danhMuc, { tamTrang: "buon", ngay: NGAY }).map((s) => s.id);
  const lan2 = goiYSach(danhMuc, { tamTrang: "buon", ngay: NGAY }).map((s) => s.id);
  assert.deepEqual(lan1, lan2);
});

test("sang ngày khác thì danh sách được xáo lại", () => {
  const danhMuc = Array.from({ length: 20 }, (_, i) => sach(`s${i}`, [], ["buon"]));
  const homNay = goiYSach(danhMuc, { tamTrang: "buon", ngay: NGAY }).map((s) => s.id);
  const homSau = goiYSach(danhMuc, { tamTrang: "buon", ngay: "2026-08-19" }).map(
    (s) => s.id,
  );
  assert.notDeepEqual(homNay, homSau);
});

test("xáo trộn hằng ngày không lật được cuốn khớp tâm trạng xuống dưới", () => {
  const danhMuc = [
    sach("hop", [], ["buon"], 3.5, 10),
    ...Array.from({ length: 20 }, (_, i) => sach(`khac${i}`, [], [], 4.9, 9999)),
  ];
  const kq = goiYSach(danhMuc, { tamTrang: "buon", ngay: NGAY });
  assert.equal(kq[0].id, "hop");
});

test("bảng xếp hạng đi theo lượt đánh giá", () => {
  const danhMuc = [
    sach("it", [], [], 5, 10),
    sach("nhieu", [], [], 3.2, 5000),
    sach("vua", [], [], 4.4, 900),
  ];
  assert.deepEqual(
    bangXepHang(danhMuc).map((s) => s.id),
    ["nhieu", "vua", "it"],
  );
});
