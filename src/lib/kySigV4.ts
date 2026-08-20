/**
 * Ký URL kiểu AWS Signature Version 4 để trình duyệt nói chuyện thẳng với kho
 * đối tượng trong một khoảng thời gian ngắn.
 *
 * Tự viết thay vì kéo SDK về: cả thuật toán gói gọn trong một hàm thuần, còn
 * `@aws-sdk/client-s3` nặng hơn toàn bộ phần còn lại của app cộng lại. Chỉ dùng
 * ở phía máy chủ — khoá bí mật không bao giờ được gửi xuống trình duyệt.
 */

const THUAT_TOAN = "AWS4-HMAC-SHA256";

/** Mã hoá theo RFC 3986: `encodeURIComponent` bỏ sót năm ký tự dưới đây. */
function maHoa(s: string): string {
  return encodeURIComponent(s).replace(
    /[!'()*]/g,
    (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase(),
  );
}

/** Từng đoạn đường dẫn mã hoá riêng, dấu gạch chéo giữ nguyên. */
function maHoaDuongDan(duongDan: string): string {
  return duongDan.split("/").map(maHoa).join("/");
}

function hex(bo: ArrayBuffer): string {
  return Array.from(new Uint8Array(bo))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function bam(chuoi: string): Promise<string> {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(chuoi)));
}

async function hmac(
  khoa: Uint8Array<ArrayBuffer>,
  du: string,
): Promise<Uint8Array<ArrayBuffer>> {
  const k = await crypto.subtle.importKey(
    "raw",
    khoa,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const ky = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(du));
  return new Uint8Array(ky);
}

/** `2013-05-24T00:00:00Z` → `20130524T000000Z`. */
function mocThoiGian(luc: number): { day: string; ngay: string } {
  const iso = new Date(luc).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return { day: iso, ngay: iso.slice(0, 8) };
}

export interface ThamSoKy {
  phuongThuc: "GET" | "PUT" | "DELETE" | "HEAD";
  /** Ví dụ `<account_id>.r2.cloudflarestorage.com`. */
  host: string;
  /** Bắt đầu bằng `/`, đã gồm tên bucket. Chưa mã hoá. */
  duongDan: string;
  accessKeyId: string;
  secretAccessKey: string;
  /** URL sống được bao lâu, tính bằng giây. Tối đa 604800 theo chuẩn. */
  hanGiay: number;
  /** Mốc ký, mili giây. Truyền vào để kiểm thử tất định. */
  luc?: number;
  /** R2 dùng `auto`. */
  vung?: string;
  dichVu?: string;
}

/**
 * Trả về URL đã ký, dùng được ngay bằng `fetch` mà không cần thêm header nào.
 *
 * Nội dung không nằm trong chữ ký (`UNSIGNED-PAYLOAD`) nên cùng một URL ký cho
 * PUT sẽ nhận bất kỳ file nào — chính vì thế hạn phải ngắn và URL chỉ được cấp
 * sau khi máy chủ đã kiểm người gọi là ai.
 */
export async function kyUrl(t: ThamSoKy): Promise<string> {
  const vung = t.vung ?? "auto";
  const dichVu = t.dichVu ?? "s3";
  const { day, ngay } = mocThoiGian(t.luc ?? Date.now());
  const pham = `${ngay}/${vung}/${dichVu}/aws4_request`;

  // Chuẩn đòi tham số sắp theo thứ tự chữ cái; bốn chữ X-Amz- dưới đây tình cờ
  // đã đúng thứ tự đó, nhưng vẫn sắp lại cho chắc.
  const thamSo: [string, string][] = [
    ["X-Amz-Algorithm", THUAT_TOAN],
    ["X-Amz-Credential", `${t.accessKeyId}/${pham}`],
    ["X-Amz-Date", day],
    ["X-Amz-Expires", String(t.hanGiay)],
    ["X-Amz-SignedHeaders", "host"],
  ];
  const chuoiThamSo = thamSo
    .map(([k, v]) => [maHoa(k), maHoa(v)] as [string, string])
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");

  const yeuCauChuan = [
    t.phuongThuc,
    maHoaDuongDan(t.duongDan),
    chuoiThamSo,
    `host:${t.host}\n`,
    "host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const chuoiKy = [THUAT_TOAN, day, pham, await bam(yeuCauChuan)].join("\n");

  let khoa = new TextEncoder().encode(`AWS4${t.secretAccessKey}`);
  for (const phan of [ngay, vung, dichVu, "aws4_request"]) {
    khoa = await hmac(khoa, phan);
  }
  const chuKy = hex((await hmac(khoa, chuoiKy)).buffer);

  return `https://${t.host}${maHoaDuongDan(t.duongDan)}?${chuoiThamSo}&X-Amz-Signature=${chuKy}`;
}
