import { NextResponse } from "next/server";
import { duongDanKho } from "@/lib/khoFile";
import { kyUrl } from "@/lib/kySigV4";

/**
 * Cấp URL ký hạn ngắn để trình duyệt nói chuyện thẳng với R2.
 *
 * Khoá R2 chỉ tồn tại ở đây. Trình duyệt không bao giờ thấy khoá, chỉ thấy một
 * URL sống đúng mười phút cho đúng một khoá đối tượng.
 */

const HAN_GIAY = 600;

/** Xoá thì máy chủ tự gọi R2 luôn, khỏi phải mở thêm CORS cho DELETE. */
type Viec = "day" | "tai" | "xoa";

interface CauHinh {
  host: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
}

function docCauHinh(): CauHinh | null {
  const acc = process.env.R2_ACCOUNT_ID;
  const bucket = process.env.R2_BUCKET;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  if (!acc || !bucket || !accessKeyId || !secretAccessKey) return null;
  return {
    host: `${acc}.r2.cloudflarestorage.com`,
    bucket,
    accessKeyId,
    secretAccessKey,
  };
}

/**
 * Chưa có đăng nhập nên chưa biết người gọi là ai.
 *
 * Mở tuyến này ra Internet lúc này là mở kho cho bất kỳ ai biết đường dẫn, nên
 * bản dựng production bị chặn thẳng. Bỏ chặn khi G13 xong: lúc đó đọc phiên
 * Supabase từ cookie, lấy id người dùng, rồi mới ký.
 */
function chuaDuocPhep(): boolean {
  return process.env.NODE_ENV === "production";
}

const HOP_LE = /^[0-9a-f]{64}$/;

export async function POST(req: Request) {
  if (chuaDuocPhep()) {
    return NextResponse.json(
      { loi: "Kho trên mạng chưa gắn đăng nhập nên chưa mở ngoài môi trường dev." },
      { status: 503 },
    );
  }

  const cauHinh = docCauHinh();
  if (!cauHinh) {
    return NextResponse.json(
      { loi: "Thiếu khoá R2 trong .env.local." },
      { status: 503 },
    );
  }

  let than: { viec?: Viec; hash?: string; dinhDang?: "epub" | "pdf" };
  try {
    than = await req.json();
  } catch {
    return NextResponse.json({ loi: "Thân yêu cầu không phải JSON." }, { status: 400 });
  }

  const { viec, hash, dinhDang } = than;
  if (!hash || !HOP_LE.test(hash)) {
    return NextResponse.json({ loi: "Chuỗi băm không hợp lệ." }, { status: 400 });
  }
  if (dinhDang !== "epub" && dinhDang !== "pdf") {
    return NextResponse.json({ loi: "Định dạng không nhận." }, { status: 400 });
  }

  // Đường dẫn dựng từ chính chuỗi băm chứ không lấy từ thân yêu cầu, nên người
  // gọi không thể tự trỏ sang khoá khác trong bucket.
  const duongDan = `/${cauHinh.bucket}/${duongDanKho(hash, dinhDang)}`;
  const chung = {
    host: cauHinh.host,
    duongDan,
    accessKeyId: cauHinh.accessKeyId,
    secretAccessKey: cauHinh.secretAccessKey,
    hanGiay: HAN_GIAY,
  };

  if (viec === "day" || viec === "tai") {
    const url = await kyUrl({ ...chung, phuongThuc: viec === "day" ? "PUT" : "GET" });
    return NextResponse.json({ url, duongDan, hanGiay: HAN_GIAY });
  }

  if (viec === "xoa") {
    const url = await kyUrl({ ...chung, phuongThuc: "DELETE" });
    const r = await fetch(url, { method: "DELETE" });
    // R2 trả 204 khi xoá được và cả khi khoá vốn không tồn tại.
    if (!r.ok && r.status !== 404) {
      return NextResponse.json(
        { loi: `R2 trả ${r.status} khi xoá.` },
        { status: 502 },
      );
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ loi: "Việc không nhận." }, { status: 400 });
}
