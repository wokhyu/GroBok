/**
 * next/font tự host font và đặt tên family ngẫu nhiên (ví dụ `__Literata_a1b2c3`),
 * khai báo @font-face nằm trong stylesheet của trang cha. Nội dung EPUB lại sống
 * trong iframe riêng nên không thấy các khai báo đó, và chữ sẽ rơi về font mặc
 * định của trình duyệt.
 *
 * Hai hàm dưới đây gom @font-face của trang cha lại để tiêm vào iframe, và đọc
 * tên family thật từ biến CSS.
 */

/** Gom toàn bộ quy tắc @font-face đang có trong trang cha. */
export function gomCssFontFace(): string {
  if (typeof document === "undefined") return "";

  const phan: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      // Stylesheet khác origin thì không đọc được, bỏ qua.
      continue;
    }
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSFontFaceRule) phan.push(rule.cssText);
    }
  }
  return phan.join("\n");
}

/** Đọc giá trị thật của một biến CSS font trên trang cha. */
export function layFamily(bien: string, duPhong: string): string {
  if (typeof document === "undefined") return duPhong;
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(bien)
    .trim();
  return v ? `${v}, ${duPhong}` : duPhong;
}

export const DU_PHONG_SERIF =
  '"Times New Roman", Georgia, "Noto Serif", serif';
export const DU_PHONG_SANS =
  '"Segoe UI", Roboto, "Noto Sans", Arial, sans-serif';
