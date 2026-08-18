/**
 * Kiểm tra phần tìm người hợp gu.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import {
  jaccard,
  nguoiDocChungSach,
  nguoiHopGu,
  sachCuaNguoi,
} from "../src/lib/nguoiCungGu.ts";
import type { NguoiDung } from "../src/lib/db.ts";

function nd(phan: Partial<NguoiDung> & { id: string }): NguoiDung {
  return {
    ten: phan.id,
    tenNorm: phan.id,
    gioiThieu: "",
    soThich: [],
    sachDeDoi: [],
    dangDoc: [],
    daDoc: [],
    ...phan,
  };
}

test("jaccard là phần chung chia phần hợp", () => {
  assert.equal(jaccard(["a", "b"], ["a", "b"]), 1);
  assert.equal(jaccard(["a", "b"], ["b", "c"]), 1 / 3);
  assert.equal(jaccard(["a"], ["b"]), 0);
});

test("một bên rỗng thì không tính là giống nhau", () => {
  assert.equal(jaccard([], ["a"]), 0);
  assert.equal(jaccard([], []), 0);
});

test("đọc nhiều sách không tự động thành hợp gu với tất cả", () => {
  const it = jaccard(["a", "b"], ["a", "b", "c"]);
  const nhieu = jaccard(["a", "b"], ["a", "b", ...Array.from({ length: 50 }, (_, i) => `x${i}`)]);
  assert.ok(it > nhieu);
});

test("sách của một người gộp cả đang đọc, đã đọc và sách để đời, không trùng lặp", () => {
  const n = nd({
    id: "mai",
    dangDoc: ["dm:a"],
    daDoc: ["dm:b", "dm:a"],
    sachDeDoi: ["dm:c"],
  });
  assert.deepEqual(sachCuaNguoi(n).sort(), ["dm:a", "dm:b", "dm:c"]);
});

test("người trùng nhiều sách hơn được xếp trước", () => {
  const ds = nguoiHopGu(
    { sach: ["dm:a", "dm:b"], soThich: ["tan-van"] },
    [
      nd({ id: "it-chung", daDoc: ["dm:a", "dm:z", "dm:y"] }),
      nd({ id: "nhieu-chung", daDoc: ["dm:a", "dm:b"] }),
    ],
  );
  assert.deepEqual(ds.map((x) => x.nguoi.id), ["nhieu-chung", "it-chung"]);
  assert.deepEqual(ds[0].sachChung.sort(), ["dm:a", "dm:b"]);
});

test("chung sở thích mà không chung sách vẫn được gợi ý, nhưng xếp sau", () => {
  const ds = nguoiHopGu(
    { sach: ["dm:a"], soThich: ["tan-van"] },
    [
      nd({ id: "chung-so-thich", soThich: ["tan-van"], daDoc: ["dm:z"] }),
      nd({ id: "chung-sach", daDoc: ["dm:a"] }),
    ],
  );
  assert.deepEqual(ds.map((x) => x.nguoi.id), ["chung-sach", "chung-so-thich"]);
  assert.deepEqual(ds[1].soThichChung, ["tan-van"]);
});

test("không chung gì thì không gợi ý", () => {
  const ds = nguoiHopGu({ sach: ["dm:a"], soThich: ["tan-van"] }, [
    nd({ id: "xa-la", daDoc: ["dm:z"], soThich: ["kinh-doanh"] }),
  ]);
  assert.equal(ds.length, 0);
});

test("bỏ qua chính mình và những người đã theo dõi", () => {
  const ds = nguoiHopGu(
    { sach: ["dm:a"], soThich: [] },
    [
      nd({ id: "toi", daDoc: ["dm:a"], laToi: true }),
      nd({ id: "da-theo-doi", daDoc: ["dm:a"] }),
      nd({ id: "moi", daDoc: ["dm:a"] }),
    ],
    { boQua: ["da-theo-doi"] },
  );
  assert.deepEqual(ds.map((x) => x.nguoi.id), ["moi"]);
});

test("số người gợi ý bị cắt theo yêu cầu", () => {
  const nguoi = [1, 2, 3, 4].map((i) => nd({ id: `n${i}`, daDoc: ["dm:a"] }));
  const ds = nguoiHopGu({ sach: ["dm:a"], soThich: [] }, nguoi, { soLuong: 2 });
  assert.equal(ds.length, 2);
});

test("người đọc chung một cuốn tính cả đang đọc lẫn đã đọc, trừ chính mình", () => {
  const nguoi = [
    nd({ id: "toi", dangDoc: ["dm:a"], laToi: true }),
    nd({ id: "mai", dangDoc: ["dm:a"] }),
    nd({ id: "huy", daDoc: ["dm:a"] }),
    nd({ id: "tram", daDoc: ["dm:b"] }),
  ];
  assert.deepEqual(
    nguoiDocChungSach("dm:a", nguoi).map((n) => n.id),
    ["mai", "huy"],
  );
});
