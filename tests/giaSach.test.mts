/**
 * Kiểm tra quy tắc giá sách: đổi trạng thái, mốc thời gian, và gắn/gỡ giá tự tạo.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import {
  chuyenTrangThai,
  datDiem,
  datGia,
  demTheoTrangThai,
  locTheoGia,
} from "../src/lib/giaSach.ts";

const REF = "dm:so-do";
const T1 = 1_000_000;
const T2 = 2_000_000;

test("thêm mới ở trạng thái muốn đọc thì chưa có mốc bắt đầu", () => {
  const m = chuyenTrangThai(undefined, REF, "muon-doc", T1);
  assert.equal(m.trangThai, "muon-doc");
  assert.equal(m.batDauLuc, undefined);
  assert.equal(m.ketThucLuc, undefined);
});

test("chuyển sang đang đọc thì ghi mốc bắt đầu", () => {
  const m = chuyenTrangThai(undefined, REF, "dang-doc", T1);
  assert.equal(m.batDauLuc, T1);
});

test("mốc bắt đầu giữ nguyên khi đọc xong", () => {
  const dangDoc = chuyenTrangThai(undefined, REF, "dang-doc", T1);
  const xong = chuyenTrangThai(dangDoc, REF, "da-doc", T2);
  assert.equal(xong.batDauLuc, T1);
  assert.equal(xong.ketThucLuc, T2);
});

test("gỡ cờ đã đọc thì xoá luôn ngày đọc xong", () => {
  const xong = chuyenTrangThai(undefined, REF, "da-doc", T1);
  const docLai = chuyenTrangThai(xong, REF, "dang-doc", T2);
  assert.equal(docLai.ketThucLuc, undefined);
  assert.equal(docLai.batDauLuc, T1);
});

test("đổi trạng thái không làm mất giá tự tạo và điểm đã chấm", () => {
  const cu = { ...chuyenTrangThai(undefined, REF, "dang-doc", T1), giaIds: ["g1"], diem: 4 };
  const moi = chuyenTrangThai(cu, REF, "da-doc", T2);
  assert.deepEqual(moi.giaIds, ["g1"]);
  assert.equal(moi.diem, 4);
});

test("gắn cùng một giá hai lần không sinh trùng", () => {
  const mot = datGia(undefined, REF, "g1", true, T1);
  const hai = datGia(mot, REF, "g1", true, T2);
  assert.deepEqual(hai.giaIds, ["g1"]);
});

test("cuốn chưa có trong giá sách được thêm ở trạng thái muốn đọc", () => {
  assert.equal(datGia(undefined, REF, "g1", true, T1).trangThai, "muon-doc");
});

test("gỡ giá không đụng tới trạng thái đọc", () => {
  const cu = datGia(chuyenTrangThai(undefined, REF, "da-doc", T1), REF, "g1", true, T1);
  const sau = datGia(cu, REF, "g1", false, T2);
  assert.deepEqual(sau.giaIds, []);
  assert.equal(sau.trangThai, "da-doc");
});

test("chấm lại đúng số điểm cũ nghĩa là bỏ chấm", () => {
  const mot = datDiem(undefined, REF, 4, T1);
  assert.equal(mot.diem, 4);
  assert.equal(datDiem(mot, REF, 4, T2).diem, undefined);
  assert.equal(datDiem(mot, REF, 5, T2).diem, 5);
});

test("đếm theo trạng thái trả đủ ba khoá kể cả khi giá sách rỗng", () => {
  assert.deepEqual(demTheoTrangThai([]), {
    "muon-doc": 0,
    "dang-doc": 0,
    "da-doc": 0,
  });
});

test("đếm và lọc theo giá", () => {
  const ds = [
    { ...chuyenTrangThai(undefined, "dm:a", "dang-doc", T1), giaIds: ["g1"] },
    { ...chuyenTrangThai(undefined, "dm:b", "dang-doc", T1), giaIds: [] },
    { ...chuyenTrangThai(undefined, "dm:c", "da-doc", T1), giaIds: ["g1", "g2"] },
  ];
  assert.deepEqual(demTheoTrangThai(ds), {
    "muon-doc": 0,
    "dang-doc": 2,
    "da-doc": 1,
  });
  assert.deepEqual(
    locTheoGia(ds, "g1").map((m) => m.id),
    ["dm:a", "dm:c"],
  );
});
