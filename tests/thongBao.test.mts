import test from "node:test";
import assert from "node:assert/strict";
import {
  demChuaDoc,
  gomTheoNgay,
  moTaThongBao,
} from "../src/lib/thongBao.ts";
import type { ThongBao } from "../src/lib/db.ts";

function tb(id: string, createdAt: number, daDoc = false): ThongBao {
  return { id, kieu: "thich", href: "/", daDoc, createdAt };
}

test("đếm đúng số thông báo chưa đọc", () => {
  const ds = [tb("a", 1), tb("b", 2, true), tb("c", 3)];
  assert.equal(demChuaDoc(ds), 2);
});

test("gom theo ngày, nhóm mới nhất đứng trước", () => {
  const bayGio = new Date(2026, 7, 20, 10, 0).getTime();
  const homQua = new Date(2026, 7, 19, 22, 0).getTime();
  const truoc = new Date(2026, 7, 15, 9, 0).getTime();

  const nhom = gomTheoNgay(
    [tb("a", truoc), tb("b", homQua), tb("c", bayGio - 60_000)],
    bayGio,
  );

  assert.deepEqual(
    nhom.map((n) => n.nhan),
    ["Hôm nay", "Hôm qua", "15/8/2026"],
  );
  assert.deepEqual(
    nhom.map((n) => n.muc.length),
    [1, 1, 1],
  );
});

test("nhiều thông báo cùng ngày nằm chung một nhóm, mới nhất trước", () => {
  const bayGio = new Date(2026, 7, 20, 10, 0).getTime();
  const nhom = gomTheoNgay(
    [tb("cu", bayGio - 3 * 3_600_000), tb("moi", bayGio - 60_000)],
    bayGio,
  );

  assert.equal(nhom.length, 1);
  assert.deepEqual(
    nhom[0].muc.map((t) => t.id),
    ["moi", "cu"],
  );
});

test("mỗi loại có một câu mô tả riêng", () => {
  const cac = ["thich", "binh-luan", "theo-doi", "chat-clb", "thach-thuc"] as const;
  const cau = cac.map(moTaThongBao);
  assert.equal(new Set(cau).size, cac.length);
  assert.ok(cau.every((c) => c.length > 0));
});
