import assert from "node:assert/strict";
import test from "node:test";
import {
  gomAnhCuaClb,
  gomTinTheoNgay,
  nhanNgayChat,
  quyenDang,
  tabHopLe,
  tomTatClb,
} from "../src/lib/clb.ts";
import type { BaiDang, CauLacBo, TinNhanClb } from "../src/lib/db";

function clbMau(thanhVienIds: string[] = ["toi"]): CauLacBo {
  return {
    id: "clb-1",
    ten: "Nhóm đọc",
    moTa: "",
    lich: "Tối thứ Năm",
    thanhVienIds,
    createdAt: 1_000,
  };
}

function bai(id: string, createdAt: number, anhIds?: string[]): BaiDang {
  return {
    id,
    tacGiaId: "toi",
    kieu: "chia-se",
    noiDung: "x",
    createdAt,
    thich: 0,
    binhLuan: [],
    anhIds,
  };
}

function tin(id: string, createdAt: number): TinNhanClb {
  return { id, clbId: "clb-1", tacGiaId: "toi", noiDung: "x", createdAt };
}

test("tham số tab lạ thì về trang chủ", () => {
  assert.equal(tabHopLe("chat"), "chat");
  assert.equal(tabHopLe("linh-tinh"), "trang-chu");
  assert.equal(tabHopLe(null), "trang-chu");
});

test("chưa vào nhóm thì không đăng được", () => {
  assert.equal(quyenDang(clbMau(["mai-linh"]), "toi"), false);
  assert.equal(quyenDang(clbMau(["mai-linh", "toi"]), "toi"), true);
});

test("ảnh của nhóm xếp theo bài mới nhất trước", () => {
  const ds = [
    bai("b1", 100, ["a1", "a2"]),
    bai("b2", 300, ["a3"]),
    bai("b3", 200),
  ];
  assert.deepEqual(gomAnhCuaClb(ds), ["a3", "a1", "a2"]);
});

test("nhóm không có bài lẫn tin thì lấy ngày lập nhóm làm mốc hoạt động", () => {
  const t = tomTatClb(clbMau(), [], []);
  assert.equal(t.hoatDongLuc, 1_000);
  assert.equal(t.soBai, 0);
  assert.equal(t.soTin, 0);
});

test("mốc hoạt động lấy cái mới nhất giữa bài đăng và tin nhắn", () => {
  const t = tomTatClb(clbMau(["a", "b"]), [bai("b1", 500)], [tin("t1", 900)]);
  assert.equal(t.hoatDongLuc, 900);
  assert.equal(t.soThanhVien, 2);
});

test("tin nhắn gom theo ngày, cũ nhất trước", () => {
  const ngay1 = new Date(2026, 0, 5, 9).getTime();
  const ngay1b = new Date(2026, 0, 5, 21).getTime();
  const ngay2 = new Date(2026, 0, 6, 8).getTime();

  // Cố tình đảo thứ tự đầu vào để kiểm tra hàm tự sắp lại.
  const nhom = gomTinTheoNgay([tin("t3", ngay2), tin("t2", ngay1b), tin("t1", ngay1)]);

  assert.equal(nhom.length, 2);
  assert.equal(nhom[0].ngay, "2026-01-05");
  assert.deepEqual(
    nhom[0].tin.map((t) => t.id),
    ["t1", "t2"],
  );
  assert.deepEqual(
    nhom[1].tin.map((t) => t.id),
    ["t3"],
  );
});

test("vạch ngăn ngày ghi hôm nay, hôm qua rồi mới tới ngày cụ thể", () => {
  const bayGio = new Date(2026, 7, 19, 10);
  assert.equal(nhanNgayChat("2026-08-19", bayGio), "Hôm nay");
  assert.equal(nhanNgayChat("2026-08-18", bayGio), "Hôm qua");
  assert.equal(nhanNgayChat("2026-08-01", bayGio), "01/08/2026");
});
