/**
 * Kiểm tra phần nhận xét thói quen đọc.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import {
  khungGioHayDoc,
  ngayTrongTuanHayDoc,
  nhanXetThoiQuen,
  soSanhHaiTuan,
  tenKhungGio,
  tongTrongKhoang,
} from "../src/lib/nhanXetThoiQuen.ts";
import type { ReadingSession } from "../src/lib/db.ts";

/** Phiên đọc bắt đầu lúc `gio` giờ ngày `ngay`. */
function phien(ngay: string, gio: number, giay: number): ReadingSession {
  const [y, m, d] = ngay.split("-").map(Number);
  return {
    bookId: "s1",
    date: ngay,
    startedAt: new Date(y, m - 1, d, gio, 0, 0).getTime(),
    seconds: giay,
  };
}

test("tổng trong khoảng chỉ cộng đúng số ngày yêu cầu", () => {
  const theoNgay = new Map([
    ["2026-08-18", 600],
    ["2026-08-17", 300],
    ["2026-08-10", 999],
  ]);
  assert.equal(tongTrongKhoang(theoNgay, "2026-08-18", 2), 900);
  assert.equal(tongTrongKhoang(theoNgay, "2026-08-18", 7), 900);
  assert.equal(tongTrongKhoang(theoNgay, "2026-08-18", 9), 1899);
});

test("so sánh hai tuần tính đúng phần trăm", () => {
  const theoNgay = new Map([
    ["2026-08-18", 600],
    ["2026-08-16", 600],
    ["2026-08-09", 600],
  ]);
  const kq = soSanhHaiTuan(theoNgay, "2026-08-18");
  assert.equal(kq.tuanNay, 1200);
  assert.equal(kq.tuanTruoc, 600);
  assert.equal(kq.phanTram, 100);
});

test("tuần trước không đọc gì thì không chia cho 0", () => {
  const kq = soSanhHaiTuan(new Map([["2026-08-18", 600]]), "2026-08-18");
  assert.equal(kq.tuanTruoc, 0);
  assert.equal(kq.phanTram, null);
});

test("khung giờ khuya vắt qua nửa đêm", () => {
  assert.equal(tenKhungGio(23), "khuya");
  assert.equal(tenKhungGio(2), "khuya");
  assert.equal(tenKhungGio(6), "sáng sớm");
  assert.equal(tenKhungGio(20), "buổi tối");
});

test("khung giờ hay đọc xét theo tổng thời gian, không theo số phiên", () => {
  const ds = [
    phien("2026-08-18", 7, 120),
    phien("2026-08-17", 7, 120),
    phien("2026-08-16", 21, 3000),
  ];
  assert.equal(khungGioHayDoc(ds), "buổi tối");
  assert.equal(khungGioHayDoc([]), null);
});

test("ngày trong tuần hay đọc trả về tên thứ", () => {
  // 2026-08-17 là thứ hai.
  const theoNgay = new Map([
    ["2026-08-17", 3000],
    ["2026-08-18", 100],
  ]);
  assert.equal(ngayTrongTuanHayDoc(theoNgay), "thứ hai");
  assert.equal(ngayTrongTuanHayDoc(new Map()), null);
});

test("chưa có phiên nào thì chỉ có một câu mời đọc", () => {
  const kq = nhanXetThoiQuen({
    theoNgay: new Map(),
    phien: [],
    mucTieuPhut: 20,
    homNay: "2026-08-18",
  });
  assert.equal(kq.length, 1);
  assert.equal(kq[0].ma, "chua-doc");
});

test("chuỗi đang treo thì nhắc số thời gian còn thiếu của hôm nay", () => {
  const theoNgay = new Map([
    ["2026-08-17", 900],
    ["2026-08-16", 900],
  ]);
  const kq = nhanXetThoiQuen({
    theoNgay,
    phien: [phien("2026-08-17", 21, 900)],
    mucTieuPhut: 20,
    homNay: "2026-08-18",
  });
  const nhac = kq.find((n) => n.ma === "sap-dut-chuoi");
  assert.ok(nhac, "phải có câu nhắc chuỗi sắp đứt");
  assert.match(nhac.chu, /Chuỗi 2 ngày/);
});

test("hôm nay đã đọc nhưng chưa đủ mục tiêu thì nhắc phần còn thiếu", () => {
  const kq = nhanXetThoiQuen({
    theoNgay: new Map([["2026-08-18", 600]]),
    phien: [phien("2026-08-18", 9, 600)],
    mucTieuPhut: 20,
    homNay: "2026-08-18",
  });
  const nhac = kq.find((n) => n.ma === "muc-tieu");
  assert.ok(nhac, "phải có câu nhắc mục tiêu");
  assert.match(nhac.chu, /10 phút nữa/);
});

test("đủ mục tiêu rồi thì không nhắc mục tiêu lẫn chuỗi", () => {
  const kq = nhanXetThoiQuen({
    theoNgay: new Map([["2026-08-18", 1800]]),
    phien: [phien("2026-08-18", 9, 1800)],
    mucTieuPhut: 20,
    homNay: "2026-08-18",
  });
  assert.equal(
    kq.some((n) => n.ma === "muc-tieu" || n.ma === "sap-dut-chuoi"),
    false,
  );
  assert.ok(kq.length > 0);
});
