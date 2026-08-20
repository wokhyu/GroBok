import assert from "node:assert/strict";
import test from "node:test";
import { chuyenSac, sacDo } from "../src/lib/mauNen.ts";

test("cùng một tên luôn ra cùng một dải màu", () => {
  assert.equal(chuyenSac("Đọc chậm mỗi tối"), chuyenSac("Đọc chậm mỗi tối"));
});

test("hai tên khác nhau ra sắc độ khác nhau", () => {
  assert.notEqual(sacDo("Câu lạc bộ văn học"), sacDo("Thử thách 30 ngày"));
});

test("sắc độ luôn nằm trong 0..359", () => {
  for (const s of ["", "a", "Nhóm đọc sáng", "🙂", "z".repeat(200)]) {
    const h = sacDo(s);
    assert.ok(h >= 0 && h < 360, `sắc độ ngoài khoảng: ${h}`);
  }
});

test("kiểu nhạt và kiểu đậm khác nhau nhưng cùng là linear-gradient", () => {
  const dam = chuyenSac("Nhóm A", "dam");
  const nhat = chuyenSac("Nhóm A", "nhat");
  assert.ok(dam.startsWith("linear-gradient("));
  assert.ok(nhat.startsWith("linear-gradient("));
  assert.notEqual(dam, nhat);
});
