import assert from "node:assert/strict";
import { test } from "node:test";
import type { Book } from "../src/lib/db.ts";
import {
  moTaDungLuong,
  phanNhomTepChiaSe,
  tongDungLuong,
} from "../src/lib/chiaSe.ts";

function sach(p: Partial<Book> & { id: string }): Book {
  return {
    title: "Sách",
    author: "Ai đó",
    titleNorm: "sach",
    authorNorm: "ai do",
    format: "epub",
    file: new Blob(["x".repeat(100)]),
    addedAt: 1,
    ...p,
  } as Book;
}

test("chỉ lấy file đã bật chia sẻ", () => {
  const nhom = phanNhomTepChiaSe(
    [sach({ id: "a", chiaSeNhom: true }), sach({ id: "b" })],
    "toi",
  );
  assert.deepEqual(nhom.cuaToi.map((s) => s.id), ["a"]);
  assert.equal(nhom.cuaNguoiKhac.length, 0);
});

test("file chưa ghi người tải lên vẫn tính là của mình", () => {
  const nhom = phanNhomTepChiaSe([sach({ id: "a", chiaSeNhom: true })], "toi");
  assert.equal(nhom.cuaToi.length, 1);
});

test("tách file của người khác", () => {
  const nhom = phanNhomTepChiaSe(
    [
      sach({ id: "a", chiaSeNhom: true, nguoiTaiLenId: "toi" }),
      sach({ id: "b", chiaSeNhom: true, nguoiTaiLenId: "lan" }),
    ],
    "toi",
  );
  assert.deepEqual(nhom.cuaToi.map((s) => s.id), ["a"]);
  assert.deepEqual(nhom.cuaNguoiKhac.map((s) => s.id), ["b"]);
});

test("cộng dung lượng", () => {
  assert.equal(tongDungLuong([sach({ id: "a" }), sach({ id: "b" })]), 200);
  assert.equal(tongDungLuong([]), 0);
});

test("mô tả dung lượng theo đơn vị gần nhất", () => {
  assert.equal(moTaDungLuong(512), "512 B");
  assert.equal(moTaDungLuong(1536), "1,5 KB");
  assert.equal(moTaDungLuong(5 * 1024 * 1024), "5,0 MB");
  assert.equal(moTaDungLuong(20 * 1024 * 1024), "20 MB");
});
