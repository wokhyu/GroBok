/**
 * Kiểm tra đồng hồ đọc tập trung và vài quy tắc của trang chủ.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import {
  daXong,
  dinhDangDongHo,
  giayConLai,
  giayDaChay,
  phienTuDongHo,
  tiLeXong,
} from "../src/lib/dongHo.ts";
import { loiChao, sapXepDangDoc, tamTrangTheoGio } from "../src/lib/trangChu.ts";
import type { MucGiaSach } from "../src/lib/db.ts";

test("định dạng đồng hồ luôn có hai chữ số", () => {
  assert.equal(dinhDangDongHo(1500), "25:00");
  assert.equal(dinhDangDongHo(547), "09:07");
  assert.equal(dinhDangDongHo(0), "00:00");
});

test("hết giờ rồi thì không hiện số âm", () => {
  assert.equal(dinhDangDongHo(-30), "00:00");
});

test("tạm dừng không làm mất thời gian đã đọc", () => {
  // Đã chạy 60 giây rồi tạm dừng: không có mốc bắt đầu thì giữ nguyên.
  assert.equal(giayDaChay(60, null, 1_000_000), 60);
  // Chạy tiếp thêm 30 giây nữa thì cộng dồn chứ không đếm lại từ đầu.
  assert.equal(giayDaChay(60, 1_000_000, 1_030_000), 90);
});

test("đồng hồ máy bị chỉnh lùi cũng không trừ ngược thời gian", () => {
  assert.equal(giayDaChay(60, 1_000_000, 900_000), 60);
});

test("số giây còn lại không xuống dưới 0", () => {
  assert.equal(giayConLai(600, 100), 500);
  assert.equal(giayConLai(600, 900), 0);
});

test("đủ số giây đặt ra thì tính là xong", () => {
  assert.equal(daXong(600, 599), false);
  assert.equal(daXong(600, 600), true);
});

test("tỉ lệ hoàn thành nằm trong khoảng 0 tới 1", () => {
  assert.equal(tiLeXong(600, 0), 0);
  assert.equal(tiLeXong(600, 300), 0.5);
  assert.equal(tiLeXong(600, 900), 1);
});

test("chạy chưa tới một giây thì không ghi phiên đọc", () => {
  const phien = phienTuDongHo({
    bookId: "dm:so-do",
    batDauLuc: 1_000,
    giayDaDoc: 0.4,
    ngay: "2026-08-18",
  });
  assert.equal(phien, null);
});

test("ghi phiên đọc với số giây làm tròn", () => {
  const phien = phienTuDongHo({
    bookId: "dm:so-do",
    batDauLuc: 1_000,
    giayDaDoc: 899.6,
    ngay: "2026-08-18",
  });
  assert.deepEqual(phien, {
    bookId: "dm:so-do",
    date: "2026-08-18",
    startedAt: 1_000,
    seconds: 900,
  });
});

test("lời chào đổi theo giờ trong ngày", () => {
  assert.equal(loiChao(2), "Khuya rồi");
  assert.equal(loiChao(8), "Chào buổi sáng");
  assert.equal(loiChao(12), "Chào buổi trưa");
  assert.equal(loiChao(16), "Chào buổi chiều");
  assert.equal(loiChao(21), "Chào buổi tối");
});

test("khuya thì gợi ý tâm trạng trước khi ngủ, giữa trưa thì không", () => {
  assert.ok(tamTrangTheoGio(22).includes("truoc-khi-ngu"));
  assert.ok(tamTrangTheoGio(1).includes("truoc-khi-ngu"));
  assert.ok(!tamTrangTheoGio(12).includes("truoc-khi-ngu"));
});

test("mỗi khung giờ đều gợi ý đúng ba tâm trạng khác nhau", () => {
  for (const gio of [0, 6, 12, 19, 23]) {
    const ds = tamTrangTheoGio(gio);
    assert.equal(ds.length, 3);
    assert.equal(new Set(ds).size, 3);
  }
});

test("sách đang đọc xếp theo lần động vào gần nhất", () => {
  const muc: MucGiaSach[] = [
    { id: "dm:a", trangThai: "dang-doc", giaIds: [], capNhatLuc: 100 },
    { id: "dm:b", trangThai: "da-doc", giaIds: [], capNhatLuc: 300 },
    { id: "dm:c", trangThai: "dang-doc", giaIds: [], capNhatLuc: 200 },
  ];
  assert.deepEqual(sapXepDangDoc(muc).map((m) => m.id), ["dm:c", "dm:a"]);
});

test("danh sách đang đọc bị cắt theo số lượng yêu cầu", () => {
  const muc: MucGiaSach[] = [1, 2, 3, 4].map((n) => ({
    id: `dm:${n}`,
    trangThai: "dang-doc",
    giaIds: [],
    capNhatLuc: n,
  }));
  assert.deepEqual(sapXepDangDoc(muc, 2).map((m) => m.id), ["dm:4", "dm:3"]);
});
