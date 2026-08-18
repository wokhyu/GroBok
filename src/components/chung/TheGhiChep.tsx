"use client";

import Link from "next/link";
import { nhanKieu, type KieuBaiDang } from "@/lib/ghiChep";
import { moTaThoiGian } from "@/lib/thoiGian";

/**
 * Một thẻ cảm nhận: dùng cho bảng tin cộng đồng, trang chi tiết sách và trang
 * ghi chép cá nhân — cả ba đều hiện cùng một thứ nên không tách ra ba kiểu.
 */
export function TheGhiChep({
  tenTacGia,
  tacGiaId,
  kieu,
  noiDung,
  createdAt,
  thich,
  daThich,
  tenSach,
  hrefSach,
  onThich,
  soBinhLuan,
  onBinhLuan,
  phuChu,
  hanhDong,
  duoi,
}: {
  tenTacGia: string;
  /** Bỏ trống khi là ghi chép của chính người dùng, khi đó tên không thành liên kết. */
  tacGiaId?: string;
  kieu: KieuBaiDang;
  noiDung: string;
  createdAt: number;
  thich: number;
  daThich?: boolean;
  tenSach?: string;
  hrefSach?: string;
  onThich?: () => void;
  soBinhLuan?: number;
  /** Có thì phần đếm bình luận thành nút mở luồng bình luận. */
  onBinhLuan?: () => void;
  /** Chữ nhỏ thêm vào cuối dòng đầu, ví dụ "Trang 42" hay "Chỉ mình tôi". */
  phuChu?: string;
  /** Nút riêng của từng nơi dùng: đổi mức riêng tư, xoá ghi chép… */
  hanhDong?: React.ReactNode;
  /** Khối gắn thêm dưới chân thẻ, ví dụ luồng bình luận đang mở. */
  duoi?: React.ReactNode;
}) {
  const laTrichDoan = kieu === "trich-doan";

  return (
    <article
      className="rounded-xl border p-4"
      style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
    >
      <header className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        {tacGiaId ? (
          <Link href={`/nguoi-dung/${tacGiaId}`} className="font-semibold">
            {tenTacGia}
          </Link>
        ) : (
          <span className="font-semibold">{tenTacGia}</span>
        )}
        <span style={{ color: "var(--chu-mo)" }}>
          {nhanKieu(kieu)} · {moTaThoiGian(createdAt)}
          {phuChu ? ` · ${phuChu}` : ""}
        </span>
      </header>

      {tenSach && (
        <p className="mb-2 text-sm">
          {hrefSach ? (
            <Link href={hrefSach} style={{ color: "var(--nhan)" }}>
              {tenSach}
            </Link>
          ) : (
            <span style={{ color: "var(--nhan)" }}>{tenSach}</span>
          )}
        </p>
      )}

      {/* Trích đoạn là chữ của tác giả sách, không phải của người đăng, nên vẽ
          khác hẳn phần cảm nhận để không lẫn hai giọng vào nhau. */}
      {laTrichDoan ? (
        <blockquote
          className="border-l-2 pl-3 font-serif italic"
          style={{ borderColor: "var(--nhan)" }}
        >
          {noiDung}
        </blockquote>
      ) : (
        <p className="whitespace-pre-line">{noiDung}</p>
      )}

      <footer
        className="mt-3 flex items-center gap-4 text-sm"
        style={{ color: "var(--chu-mo)" }}
      >
        <button
          type="button"
          onClick={onThich}
          disabled={!onThich}
          aria-pressed={daThich}
          className="min-h-[32px]"
          style={{ color: daThich ? "var(--nhan)" : "var(--chu-mo)" }}
        >
          {daThich ? "♥" : "♡"} {thich}
        </button>
        {soBinhLuan !== undefined &&
          (onBinhLuan ? (
            <button type="button" onClick={onBinhLuan} className="min-h-[32px]">
              💬 {soBinhLuan}
            </button>
          ) : (
            <span>💬 {soBinhLuan}</span>
          ))}
        {hanhDong && <span className="ml-auto flex gap-3">{hanhDong}</span>}
      </footer>

      {duoi}
    </article>
  );
}
