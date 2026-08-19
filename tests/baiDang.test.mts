/**
 * Kiểm tra quy tắc bài đăng: hashtag, kiểm tra nội dung, dựng bản ghi, cắt chữ.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import {
  KIEU_VIET_BAI,
  canGanSach,
  catNoiDung,
  kiemTraBaiDang,
  laKieuGhiChep,
  tachHashtag,
  taoBaiDang,
} from "../src/lib/baiDang.ts";
import { DAI_TOI_DA_MOT_DONG } from "../src/lib/ghiChep.ts";

const REF = "dm:so-do";
const T = 1_700_000_000_000;

test("tách được hashtag có dấu tiếng Việt", () => {
  assert.deepEqual(
    tachHashtag("Đọc xong #sáchhay và #văn_học_việt hôm nay."),
    ["sáchhay", "văn_học_việt"],
  );
});

test("hashtag trùng nhau chỉ giữ một lần, không phân biệt hoa thường", () => {
  assert.deepEqual(tachHashtag("#Đọc #đọc #ĐỌC"), ["Đọc"]);
});

test("không có hashtag thì trả mảng rỗng", () => {
  assert.deepEqual(tachHashtag("Một buổi chiều yên tĩnh."), []);
});

test("kiểu cần sách mà không chọn sách thì báo lỗi", () => {
  assert.ok(kiemTraBaiDang("trich-doan", "Một câu hay."));
  assert.equal(kiemTraBaiDang("trich-doan", "Một câu hay.", REF), null);
  assert.equal(kiemTraBaiDang("chia-se", "Hôm nay đọc được nhiều."), null);
  assert.equal(kiemTraBaiDang("hoi-sach", "Nên đọc gì khi buồn?"), null);
});

test("nội dung trống luôn bị chặn", () => {
  assert.ok(kiemTraBaiDang("chia-se", "   "));
});

test("một dòng quá giới hạn ký tự bị chặn", () => {
  const vua = "a".repeat(DAI_TOI_DA_MOT_DONG);
  const qua = "a".repeat(DAI_TOI_DA_MOT_DONG + 1);
  assert.equal(kiemTraBaiDang("mot-dong", vua, REF), null);
  assert.ok(kiemTraBaiDang("mot-dong", qua, REF));
});

test("bảng kiểu bài khớp với hai hàm tra cứu", () => {
  assert.equal(KIEU_VIET_BAI.length, 5);
  assert.equal(canGanSach("cam-nhan"), true);
  assert.equal(canGanSach("chia-se"), false);
  assert.equal(laKieuGhiChep("mot-dong"), true);
  assert.equal(laKieuGhiChep("hoi-sach"), false);
});

test("dựng bài đăng cắt khoảng trắng thừa và gắn hashtag", () => {
  const bai = taoBaiDang({
    id: "b1",
    tacGiaId: "toi",
    sachRef: REF,
    kieu: "cam-nhan",
    noiDung: "  Đọc lại lần hai vẫn thấm #sốđỏ  ",
    bayGio: T,
  });
  assert.equal(bai.noiDung, "Đọc lại lần hai vẫn thấm #sốđỏ");
  assert.deepEqual(bai.hashtag, ["sốđỏ"]);
  assert.equal(bai.thich, 0);
  assert.deepEqual(bai.binhLuan, []);
  assert.equal(bai.createdAt, T);
});

test("chấm sao chỉ giữ khi có sách và nằm trong 1..5", () => {
  const coSach = taoBaiDang({
    id: "b2",
    tacGiaId: "toi",
    sachRef: REF,
    kieu: "cam-nhan",
    noiDung: "Hay",
    diem: 4,
    bayGio: T,
  });
  assert.equal(coSach.diem, 4);

  const khongSach = taoBaiDang({
    id: "b3",
    tacGiaId: "toi",
    kieu: "chia-se",
    noiDung: "Hay",
    diem: 4,
    bayGio: T,
  });
  assert.equal(khongSach.diem, undefined);

  const ngoaiThang = taoBaiDang({
    id: "b4",
    tacGiaId: "toi",
    sachRef: REF,
    kieu: "cam-nhan",
    noiDung: "Hay",
    diem: 9,
    bayGio: T,
  });
  assert.equal(ngoaiThang.diem, undefined);
});

test("mảng ảnh rỗng không được lưu thành mảng rỗng", () => {
  const bai = taoBaiDang({
    id: "b5",
    tacGiaId: "toi",
    kieu: "chia-se",
    noiDung: "Hay",
    anhIds: [],
    bayGio: T,
  });
  assert.equal(bai.anhIds, undefined);
});

test("cắt nội dung ngắn thì giữ nguyên", () => {
  assert.deepEqual(catNoiDung("Ngắn thôi", 280), {
    chu: "Ngắn thôi",
    conNua: false,
  });
});

test("cắt nội dung dài thì cắt ở ranh giới từ và báo còn nữa", () => {
  const chu = "một hai ba bốn năm sáu bảy tám chín mười";
  const kq = catNoiDung(chu, 20);
  assert.equal(kq.conNua, true);
  assert.ok(kq.chu.length <= 20);
  assert.ok(!kq.chu.endsWith(" "));
  assert.ok(chu.startsWith(kq.chu));
});
