/**
 * Kiểm tra cách tính streak và tổng hợp thời gian đọc theo ngày.
 * Mọi phép tính đều dùng ngày cố định để không phụ thuộc lúc chạy test.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import {
  congNgay,
  dayNgayGanNhat,
  dinhDangThoiLuong,
  streakDaiNhat,
  tinhStreak,
} from "../src/lib/stats.ts";

const HOM_NAY = "2026-08-17";
/** Hai phút, vượt ngưỡng 60 giây để ngày đó được tính là đã đọc. */
const DU_NGUONG = 120;

test("ba ngày liên tiếp tính đến hôm nay", () => {
  const theoNgay = new Map([
    [HOM_NAY, DU_NGUONG],
    [congNgay(HOM_NAY, -1), DU_NGUONG],
    [congNgay(HOM_NAY, -2), DU_NGUONG],
  ]);
  assert.equal(tinhStreak(theoNgay, HOM_NAY), 3);
});

test("hôm nay chưa đọc thì đếm từ hôm qua, streak không đứt oan", () => {
  const theoNgay = new Map([
    [congNgay(HOM_NAY, -1), DU_NGUONG],
    [congNgay(HOM_NAY, -2), DU_NGUONG],
  ]);
  assert.equal(tinhStreak(theoNgay, HOM_NAY), 2);
});

test("nghỉ hai ngày thì streak về 0", () => {
  const theoNgay = new Map([[congNgay(HOM_NAY, -3), DU_NGUONG]]);
  assert.equal(tinhStreak(theoNgay, HOM_NAY), 0);
});

test("đọc dưới một phút không được tính là một ngày đọc", () => {
  const theoNgay = new Map([[HOM_NAY, 30]]);
  assert.equal(tinhStreak(theoNgay, HOM_NAY), 0);
});

test("streak dài nhất tìm được cả ở quãng đã qua", () => {
  const theoNgay = new Map([
    ["2026-08-01", DU_NGUONG],
    ["2026-08-02", DU_NGUONG],
    ["2026-08-03", DU_NGUONG],
    ["2026-08-04", DU_NGUONG],
    ["2026-08-10", DU_NGUONG],
    [HOM_NAY, DU_NGUONG],
  ]);
  assert.equal(streakDaiNhat(theoNgay), 4);
});

test("dãy ngày gần nhất luôn đủ số ô, ngày trống bằng 0", () => {
  const theoNgay = new Map([[HOM_NAY, 600]]);
  const day = dayNgayGanNhat(theoNgay, 7, HOM_NAY);
  assert.equal(day.length, 7);
  assert.equal(day[6].date, HOM_NAY);
  assert.equal(day[6].phut, 10);
  assert.equal(day[0].phut, 0);
});

test("định dạng thời lượng theo giây, phút, giờ", () => {
  assert.equal(dinhDangThoiLuong(45), "45 giây");
  assert.equal(dinhDangThoiLuong(720), "12 phút");
  assert.equal(dinhDangThoiLuong(3900), "1 giờ 5 phút");
  assert.equal(dinhDangThoiLuong(7200), "2 giờ");
});
