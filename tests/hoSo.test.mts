import assert from "node:assert/strict";
import test from "node:test";
import type { MucGiaSach, NguoiDung, ReadingSession } from "../src/lib/db";
import {
  soCuonDaDocTrongNam,
  trungBinhPhutMoiThang,
  xepHangDoc,
} from "../src/lib/hoSo.ts";

function muc(
  id: string,
  trangThai: MucGiaSach["trangThai"],
  capNhatLuc: number,
  ketThucLuc?: number,
): MucGiaSach {
  return { id, trangThai, giaIds: [], capNhatLuc, ketThucLuc };
}

function nguoi(id: string, soCuon: number, laToi = false): NguoiDung {
  return {
    id,
    ten: id,
    tenNorm: id,
    gioiThieu: "",
    soThich: [],
    sachDeDoi: [],
    daDoc: Array.from({ length: soCuon }, (_, i) => `dm:${id}-${i}`),
    laToi,
  };
}

function phien(date: string, seconds: number): ReadingSession {
  return { bookId: "b", date, startedAt: 0, seconds };
}

const NAM_NAY = new Date(2026, 5, 1).getTime();
const NAM_TRUOC = new Date(2025, 5, 1).getTime();

test("chỉ đếm cuốn đã đọc xong trong đúng năm đó", () => {
  const ds = [
    muc("dm:a", "da-doc", NAM_NAY),
    muc("dm:b", "da-doc", NAM_TRUOC),
    muc("dm:c", "dang-doc", NAM_NAY),
  ];
  assert.equal(soCuonDaDocTrongNam(ds, 2026), 1);
  assert.equal(soCuonDaDocTrongNam(ds, 2025), 1);
});

test("mốc kết thúc được ưu tiên hơn mốc cập nhật", () => {
  // Đọc xong năm ngoái, năm nay mới sửa lại điểm chấm.
  const ds = [muc("dm:a", "da-doc", NAM_NAY, NAM_TRUOC)];
  assert.equal(soCuonDaDocTrongNam(ds, 2026), 0);
  assert.equal(soCuonDaDocTrongNam(ds, 2025), 1);
});

test("xếp hạng đếm số người đọc nhiều hơn mình", () => {
  const ds = [nguoi("a", 10), nguoi("b", 5), nguoi("c", 1), nguoi("toi", 0, true)];
  assert.deepEqual(xepHangDoc(ds, 6), { hang: 2, tong: 4 });
  assert.deepEqual(xepHangDoc(ds, 99), { hang: 1, tong: 4 });
  assert.deepEqual(xepHangDoc(ds, 0), { hang: 4, tong: 4 });
});

test("bằng điểm thì xếp trên, không bị đẩy xuống", () => {
  assert.equal(xepHangDoc([nguoi("a", 5)], 5).hang, 1);
});

test("trung bình mỗi tháng chia cho cả tháng không đọc gì", () => {
  const ds = [phien("2026-01-10", 3600), phien("2026-03-10", 3600)];
  // 120 phút trải trên ba tháng 01, 02, 03.
  assert.equal(trungBinhPhutMoiThang(ds, "2026-03-31"), 40);
});

test("chưa có phiên nào thì trung bình bằng 0", () => {
  assert.equal(trungBinhPhutMoiThang([], "2026-03-31"), 0);
});

test("đọc trong đúng một tháng thì trung bình bằng chính tháng đó", () => {
  assert.equal(
    trungBinhPhutMoiThang([phien("2026-03-01", 1800)], "2026-03-31"),
    30,
  );
});
