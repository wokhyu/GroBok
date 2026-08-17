/**
 * Kiểm tra phần chuẩn hoá tiếng Việt và tách câu cho TTS.
 * Node chạy thẳng file .ts bằng cách bóc kiểu, nên không cần bước biên dịch.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import { boDau, chuaKhongDau, tachCau } from "../src/lib/vietnamese.ts";

test("bỏ dấu thanh và dấu mũ", () => {
  assert.equal(boDau("Truyện Kiều"), "truyen kieu");
  assert.equal(boDau("Đường Xưa Mây Trắng"), "duong xua may trang");
  assert.equal(boDau("Nỗi Buồn Chiến Tranh"), "noi buon chien tranh");
});

test("gõ không dấu vẫn khớp tên có dấu", () => {
  assert.equal(chuaKhongDau("Truyện Kiều", "truyen"), true);
  assert.equal(chuaKhongDau("Truyện Kiều", "kieu"), true);
  assert.equal(chuaKhongDau("Truyện Kiều", "Kiều"), true);
  assert.equal(chuaKhongDau("Truyện Kiều", "hamlet"), false);
});

test("từ khoá rỗng khớp mọi cuốn sách", () => {
  assert.equal(chuaKhongDau("bất kỳ", ""), true);
});

test("tách câu theo dấu chấm, chấm hỏi, chấm than", () => {
  assert.deepEqual(tachCau("Trời mưa. Nó về muộn! Ai biết được?"), [
    "Trời mưa.",
    "Nó về muộn!",
    "Ai biết được?",
  ]);
});

test("không cắt câu ở dấu thập phân", () => {
  assert.deepEqual(tachCau("Giá là 1.5 triệu đồng. Rẻ thật."), [
    "Giá là 1.5 triệu đồng.",
    "Rẻ thật.",
  ]);
});

test("không cắt câu sau từ viết tắt", () => {
  const cau = tachCau("Nó sống ở TP. Hồ Chí Minh từ nhỏ. Sau mới ra Bắc.");
  assert.equal(cau.length, 2, `mong 2 câu, nhận ${JSON.stringify(cau)}`);
});

test("câu quá dài bị chẻ nhỏ để Chrome không cắt ngang giữa chừng", () => {
  const dai = Array.from({ length: 40 }, () => "một đoạn văn rất dài").join(", ");
  const cau = tachCau(dai + ".", 200);
  assert.ok(cau.length > 1, "câu dài phải được chẻ");
  for (const manh of cau) {
    assert.ok(manh.length <= 200, `mảnh dài ${manh.length} ký tự`);
  }
});

test("giữ nguyên dấu tiếng Việt sau khi tách câu", () => {
  assert.equal(
    tachCau("Chị ấy để ý mãi rồi mới hỏi.")[0],
    "Chị ấy để ý mãi rồi mới hỏi.",
  );
});
