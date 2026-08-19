/**
 * Kiểm tra phần tính toán của ảnh đính kèm: thu nhỏ, kiểm tra tệp, lưới.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import {
  CANH_TOI_DA,
  DUNG_LUONG_TOI_DA,
  SO_ANH_TOI_DA,
  conNhanThem,
  kichThuocMoi,
  kiemTraTepAnh,
  soCotLuoi,
} from "../src/lib/anh.ts";

test("ảnh nhỏ hơn ngưỡng thì giữ nguyên kích thước", () => {
  assert.deepEqual(kichThuocMoi(800, 600), { rong: 800, cao: 600 });
  assert.deepEqual(kichThuocMoi(CANH_TOI_DA, 900), {
    rong: CANH_TOI_DA,
    cao: 900,
  });
});

test("ảnh ngang quá khổ thu về đúng cạnh dài, giữ tỉ lệ", () => {
  const kq = kichThuocMoi(4000, 3000);
  assert.equal(kq.rong, CANH_TOI_DA);
  assert.equal(kq.cao, 1200);
});

test("ảnh dọc quá khổ lấy chiều cao làm cạnh dài", () => {
  const kq = kichThuocMoi(3000, 4000);
  assert.equal(kq.cao, CANH_TOI_DA);
  assert.equal(kq.rong, 1200);
});

test("ảnh rất dẹt không bị thu về 0 pixel", () => {
  const kq = kichThuocMoi(9000, 3);
  assert.equal(kq.rong, CANH_TOI_DA);
  assert.ok(kq.cao >= 1);
});

test("kích thước không hợp lệ trả về 0", () => {
  assert.deepEqual(kichThuocMoi(0, 500), { rong: 0, cao: 0 });
  assert.deepEqual(kichThuocMoi(-10, 500), { rong: 0, cao: 0 });
});

test("chỉ nhận đúng các định dạng ảnh", () => {
  assert.equal(kiemTraTepAnh("image/jpeg", 1000), null);
  assert.equal(kiemTraTepAnh("image/webp", 1000), null);
  assert.ok(kiemTraTepAnh("application/pdf", 1000));
  assert.ok(kiemTraTepAnh("application/epub+zip", 1000));
});

test("ảnh nặng quá ngưỡng bị chặn", () => {
  assert.equal(kiemTraTepAnh("image/png", DUNG_LUONG_TOI_DA), null);
  assert.ok(kiemTraTepAnh("image/png", DUNG_LUONG_TOI_DA + 1));
});

test("số ảnh còn nhận thêm không âm", () => {
  assert.equal(conNhanThem(0), SO_ANH_TOI_DA);
  assert.equal(conNhanThem(SO_ANH_TOI_DA), 0);
  assert.equal(conNhanThem(SO_ANH_TOI_DA + 3), 0);
});

test("số cột lưới ảnh theo số lượng", () => {
  assert.equal(soCotLuoi(1), 1);
  assert.equal(soCotLuoi(2), 2);
  assert.equal(soCotLuoi(3), 3);
  assert.equal(soCotLuoi(4), 2);
  assert.equal(soCotLuoi(5), 3);
});
