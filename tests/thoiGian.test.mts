/** Kiểm tra cách diễn đạt mốc thời gian trên bảng tin. */
import { test } from "node:test";
import assert from "node:assert/strict";

import { moTaThoiGian } from "../src/lib/thoiGian.ts";

const BAY_GIO = new Date("2026-08-18T12:00:00").getTime();
const PHUT = 60_000;

test("dưới một phút gọi là vừa xong", () => {
  assert.equal(moTaThoiGian(BAY_GIO - 30_000, BAY_GIO), "vừa xong");
});

test("mốc ở tương lai vẫn đọc được, không ra số âm", () => {
  assert.equal(moTaThoiGian(BAY_GIO + 5 * PHUT, BAY_GIO), "vừa xong");
});

test("phút, giờ và ngày", () => {
  assert.equal(moTaThoiGian(BAY_GIO - 12 * PHUT, BAY_GIO), "12 phút trước");
  assert.equal(moTaThoiGian(BAY_GIO - 180 * PHUT, BAY_GIO), "3 giờ trước");
  assert.equal(moTaThoiGian(BAY_GIO - 3 * 1440 * PHUT, BAY_GIO), "3 ngày trước");
});

test("quá một tuần thì hiện ngày tháng cụ thể", () => {
  assert.equal(moTaThoiGian(BAY_GIO - 30 * 1440 * PHUT, BAY_GIO), "19/7/2026");
});
