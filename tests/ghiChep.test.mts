/**
 * Kiểm tra quy tắc ghi chép: dựng bản ghi, kiểm tra nội dung, lọc, và trộn bảng tin.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import {
  DAI_TOI_DA_MOT_DONG,
  demTheoKieu,
  kiemTraGhiChep,
  locGhiChep,
  nhanKieu,
  taoGhiChep,
  tronBangTin,
} from "../src/lib/ghiChep.ts";
import type { BaiDang, GhiChep } from "../src/lib/db.ts";

const REF = "dm:so-do";
const REF_KHAC = "dm:truyen-kieu";
const T = 1_700_000_000_000;

function gc(phan: Partial<GhiChep> = {}): GhiChep {
  return {
    id: "g",
    sachRef: REF,
    kieu: "cam-nhan",
    noiDung: "chữ",
    riengTu: false,
    createdAt: T,
    thich: 0,
    ...phan,
  };
}

test("nội dung rỗng hoặc chỉ có khoảng trắng đều bị chặn", () => {
  assert.equal(kiemTraGhiChep("cam-nhan", ""), "Chưa có chữ nào.");
  assert.equal(kiemTraGhiChep("cam-nhan", "   \n "), "Chưa có chữ nào.");
});

test("một dòng cảm nhận dài quá thì báo lỗi, kiểu khác thì không", () => {
  const dai = "a".repeat(DAI_TOI_DA_MOT_DONG + 1);
  assert.match(kiemTraGhiChep("mot-dong", dai) ?? "", /tối đa/);
  assert.equal(kiemTraGhiChep("cam-nhan", dai), null);
  assert.equal(kiemTraGhiChep("mot-dong", "a".repeat(DAI_TOI_DA_MOT_DONG)), null);
});

test("tạo ghi chép thì cắt khoảng trắng thừa và bắt đầu từ 0 lượt thích", () => {
  const g = taoGhiChep({
    id: "g1",
    sachRef: REF,
    kieu: "cam-nhan",
    noiDung: "  đọc xong thấy nhẹ người  ",
    riengTu: true,
    bayGio: T,
  });
  assert.equal(g.noiDung, "đọc xong thấy nhẹ người");
  assert.equal(g.riengTu, true);
  assert.equal(g.thich, 0);
  assert.equal(g.createdAt, T);
});

test("số trang chỉ giữ lại cho trích đoạn", () => {
  const trich = taoGhiChep({
    id: "g1",
    sachRef: REF,
    kieu: "trich-doan",
    noiDung: "câu hay",
    trang: 42,
    riengTu: false,
    bayGio: T,
  });
  const camNhan = taoGhiChep({
    id: "g2",
    sachRef: REF,
    kieu: "cam-nhan",
    noiDung: "hay",
    trang: 42,
    riengTu: false,
    bayGio: T,
  });
  assert.equal(trich.trang, 42);
  assert.equal(camNhan.trang, undefined);
});

test("lọc theo sách, theo kiểu và theo mức riêng tư", () => {
  const ds = [
    gc({ id: "a", sachRef: REF, kieu: "cam-nhan", riengTu: false }),
    gc({ id: "b", sachRef: REF, kieu: "trich-doan", riengTu: true }),
    gc({ id: "c", sachRef: REF_KHAC, kieu: "cam-nhan", riengTu: false }),
  ];

  assert.deepEqual(locGhiChep(ds, { sachRef: REF }).map((g) => g.id), ["a", "b"]);
  assert.deepEqual(locGhiChep(ds, { kieu: "cam-nhan" }).map((g) => g.id), ["a", "c"]);
  assert.deepEqual(locGhiChep(ds, { riengTu: true }).map((g) => g.id), ["b"]);
  assert.equal(locGhiChep(ds).length, 3);
});

test("lọc xong thì mới nhất đứng trước", () => {
  const ds = [
    gc({ id: "cu", createdAt: T }),
    gc({ id: "moi", createdAt: T + 1000 }),
  ];
  assert.deepEqual(locGhiChep(ds).map((g) => g.id), ["moi", "cu"]);
});

test("đếm theo kiểu trả đủ ba kiểu kể cả khi bằng 0", () => {
  const dem = demTheoKieu([gc({ kieu: "mot-dong" }), gc({ kieu: "mot-dong" })]);
  assert.deepEqual(dem, { "trich-doan": 0, "cam-nhan": 0, "mot-dong": 2 });
});

test("bảng tin loại hết ghi chép riêng tư", () => {
  const muc = tronBangTin(
    [],
    [gc({ id: "kin", riengTu: true }), gc({ id: "mo", riengTu: false })],
  );
  assert.deepEqual(muc.map((m) => m.id), ["mo"]);
});

test("bảng tin xếp bài đăng và ghi chép chung một dòng thời gian", () => {
  const bai: BaiDang = {
    id: "b1",
    tacGiaId: "u1",
    kieu: "chia-se",
    noiDung: "vừa đọc xong",
    createdAt: T + 500,
    thich: 3,
    binhLuan: [{ id: "c1", tacGiaId: "u2", noiDung: "hay", createdAt: T }],
  };
  const muc = tronBangTin([bai], [gc({ id: "g1", createdAt: T + 900 })]);

  assert.deepEqual(muc.map((m) => m.id), ["g1", "b1"]);
  assert.equal(muc[0].nguon, "ghi-chep");
  // Ghi chép của mình không có tác giả, giao diện dựa vào đó để khỏi trỏ link.
  assert.equal(muc[0].tacGiaId, undefined);
  assert.equal(muc[1].soBinhLuan, 1);
  assert.equal(muc[1].tacGiaId, "u1");
});

test("bảng tin cắt đúng số mục khi có giới hạn", () => {
  const ds = [1, 2, 3, 4].map((n) => gc({ id: `g${n}`, createdAt: T + n }));
  assert.deepEqual(tronBangTin([], ds, 2).map((m) => m.id), ["g4", "g3"]);
});

test("tên hiển thị của kiểu", () => {
  assert.equal(nhanKieu("trich-doan"), "Trích đoạn");
  assert.equal(nhanKieu("chia-se"), "Chia sẻ");
});
