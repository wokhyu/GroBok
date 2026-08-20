import assert from "node:assert/strict";
import { test } from "node:test";
import {
  bamFile,
  bamNoiDung,
  chonXoaBotDem,
  CO_FILE_TOI_DA,
  duongDanKho,
  HAN_MUC_MOI_NGUOI,
  kiemTraCoFile,
  kiemTraHanMuc,
  tiLeHanMuc,
  type MucDem,
} from "../src/lib/khoFile.ts";

const MB = 1024 * 1024;

test("băm đúng vector SHA-256 chuẩn", async () => {
  const bam = await bamNoiDung(new TextEncoder().encode("abc"));
  assert.equal(
    bam,
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
});

test("cùng nội dung ra cùng khoá, khác nội dung ra khoá khác", async () => {
  const a = await bamFile(new Blob(["Truyện Kiều"]));
  const b = await bamFile(new Blob(["Truyện Kiều"]));
  const c = await bamFile(new Blob(["Truyện Kiều "]));
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.equal(a.length, 64);
});

test("đường dẫn kho tách hai ký tự đầu thành thư mục", () => {
  assert.equal(
    duongDanKho("ab12cd34", "epub"),
    "sach/ab/ab12cd34.epub",
  );
  assert.equal(duongDanKho("ff00", "pdf"), "sach/ff/ff00.pdf");
});

test("chặn file rỗng và file quá cỡ", () => {
  assert.match(kiemTraCoFile(0) ?? "", /rỗng/);
  assert.equal(kiemTraCoFile(5 * MB), null);
  assert.equal(kiemTraCoFile(CO_FILE_TOI_DA), null);
  assert.match(kiemTraCoFile(CO_FILE_TOI_DA + 1) ?? "", /quá mức/);
});

test("hạn mức tính cả phần đang dùng", () => {
  assert.equal(kiemTraHanMuc(10 * MB, 0), null);
  assert.equal(kiemTraHanMuc(10 * MB, HAN_MUC_MOI_NGUOI - 10 * MB), null);
  const loi = kiemTraHanMuc(10 * MB, HAN_MUC_MOI_NGUOI - 10 * MB + 1);
  assert.match(loi ?? "", /Hết chỗ/);
});

test("tỉ lệ hạn mức kẹp trong 0..1", () => {
  assert.equal(tiLeHanMuc(0), 0);
  assert.equal(tiLeHanMuc(HAN_MUC_MOI_NGUOI / 4), 0.25);
  assert.equal(tiLeHanMuc(HAN_MUC_MOI_NGUOI * 3), 1);
});

function dem(p: Partial<MucDem> & { hash: string }): MucDem {
  return { soByte: 10 * MB, dungLuc: 1, ...p };
}

test("dưới hạn mức thì không dọn gì", () => {
  const xoa = chonXoaBotDem([dem({ hash: "a" }), dem({ hash: "b" })], 100 * MB);
  assert.deepEqual(xoa, []);
});

test("dọn bản lâu không đụng tới trước, vừa đủ tụt xuống hạn mức", () => {
  const xoa = chonXoaBotDem(
    [
      dem({ hash: "cu-nhat", dungLuc: 1 }),
      dem({ hash: "vua", dungLuc: 5 }),
      dem({ hash: "moi", dungLuc: 9 }),
    ],
    25 * MB,
  );
  assert.deepEqual(xoa, ["cu-nhat"]);
});

test("không bao giờ dọn bản gốc của máy này", () => {
  const xoa = chonXoaBotDem(
    [
      dem({ hash: "goc-cu", dungLuc: 1, goc: true }),
      dem({ hash: "tai-ve", dungLuc: 8 }),
    ],
    5 * MB,
  );
  assert.deepEqual(xoa, ["tai-ve"]);
});

test("toàn bản gốc thì đành vượt hạn mức chứ không xoá", () => {
  const xoa = chonXoaBotDem(
    [dem({ hash: "a", goc: true }), dem({ hash: "b", goc: true })],
    5 * MB,
  );
  assert.deepEqual(xoa, []);
});
