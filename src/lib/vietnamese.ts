/**
 * Tiện ích xử lý tiếng Việt: chuẩn hoá bỏ dấu để tìm kiếm, và tách câu cho TTS.
 */

/** Dải dấu tổ hợp Unicode (U+0300..U+036F) sinh ra sau khi normalize NFD. */
const DAU_TO_HOP = new RegExp("[\\u0300-\\u036f]", "g");

/**
 * Bỏ toàn bộ dấu thanh và dấu mũ, đổi đ/Đ thành d, rồi hạ về chữ thường.
 * Dùng để so khớp khi người dùng gõ không dấu: "truyen kieu" khớp "Truyện Kiều".
 */
export function boDau(s: string): string {
  return s
    .normalize("NFD")
    .replace(DAU_TO_HOP, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

/**
 * Chuẩn hoá chuỗi tìm kiếm: bỏ dấu và gộp khoảng trắng thừa.
 */
export function chuanHoaTimKiem(s: string): string {
  return boDau(s).replace(/\s+/g, " ");
}

/**
 * Kiểm tra chuỗi `nguon` có chứa `tuKhoa` hay không, bỏ qua dấu và hoa/thường.
 */
export function chuaKhongDau(nguon: string, tuKhoa: string): boolean {
  const k = chuanHoaTimKiem(tuKhoa);
  if (!k) return true;
  return chuanHoaTimKiem(nguon).includes(k);
}

/** Các từ viết tắt tiếng Việt hay gặp, kết thúc bằng dấu chấm nhưng không phải hết câu. */
const VIET_TAT = [
  "tp",
  "tt",
  "ts",
  "ths",
  "gs",
  "pgs",
  "bs",
  "ks",
  "nxb",
  "vd",
  "vv",
  "tr",
  "st",
  "mr",
  "mrs",
  "ms",
  "dr",
  "no",
];

/**
 * Tách văn bản thành các câu để đưa vào hàng đợi TTS.
 *
 * Web Speech API trên Chrome hay cắt ngang những utterance dài, nên câu quá dài
 * còn được chẻ tiếp tại dấu phẩy / chấm phẩy sao cho mỗi mảnh không vượt `toiDa`.
 */
export function tachCau(vanBan: string, toiDa = 200): string[] {
  const text = vanBan.replace(/\s+/g, " ").trim();
  if (!text) return [];

  const cau: string[] = [];
  let batDau = 0;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c !== "." && c !== "!" && c !== "?" && c !== "…") continue;

    // Dấu chấm giữa hai chữ số là dấu thập phân hoặc phân cách nghìn, không phải hết câu.
    if (c === "." && /\d/.test(text[i - 1] ?? "") && /\d/.test(text[i + 1] ?? "")) {
      continue;
    }

    // Dấu chấm ngay sau một từ viết tắt quen thuộc thì bỏ qua.
    if (c === ".") {
      const truoc = text.slice(batDau, i).split(/[\s(]/).pop() ?? "";
      if (VIET_TAT.includes(boDau(truoc))) continue;
    }

    // Nuốt luôn các dấu kết thúc liền nhau, ví dụ "?!" hoặc "...".
    let ket = i;
    while (ket + 1 < text.length && /[.!?…"'”’)\]]/.test(text[ket + 1])) ket++;

    const manh = text.slice(batDau, ket + 1).trim();
    if (manh) cau.push(manh);
    batDau = ket + 1;
    i = ket;
  }

  const conLai = text.slice(batDau).trim();
  if (conLai) cau.push(conLai);

  return cau.flatMap((c) => cheNhoNeuDai(c, toiDa));
}

/** Chẻ một câu quá dài tại dấu phẩy / chấm phẩy, cuối cùng mới cắt theo từ. */
function cheNhoNeuDai(cau: string, toiDa: number): string[] {
  if (cau.length <= toiDa) return [cau];

  const manh: string[] = [];
  let hienTai = "";

  for (const phan of cau.split(/(?<=[,;:—–])\s+/)) {
    if (!hienTai) {
      hienTai = phan;
    } else if (hienTai.length + phan.length + 1 <= toiDa) {
      hienTai += " " + phan;
    } else {
      manh.push(hienTai);
      hienTai = phan;
    }
  }
  if (hienTai) manh.push(hienTai);

  return manh.flatMap((m) => (m.length <= toiDa ? [m] : catTheoTu(m, toiDa)));
}

/** Phương án cuối: cắt theo ranh giới từ khi câu không có dấu ngắt nào. */
function catTheoTu(s: string, toiDa: number): string[] {
  const ket: string[] = [];
  let hienTai = "";

  for (const tu of s.split(" ")) {
    if (!hienTai) {
      hienTai = tu;
    } else if (hienTai.length + tu.length + 1 <= toiDa) {
      hienTai += " " + tu;
    } else {
      ket.push(hienTai);
      hienTai = tu;
    }
  }
  if (hienTai) ket.push(hienTai);

  return ket;
}
