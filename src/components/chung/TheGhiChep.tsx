"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/chung/Avatar";
import { LuoiAnh } from "@/components/chung/LuoiAnh";
import { TheSachNhung } from "@/components/chung/TheSachNhung";
import { catNoiDung } from "@/lib/baiDang";
import { nhanKieu, type KieuBaiDang } from "@/lib/ghiChep";
import type { SachHienThi } from "@/lib/sachRef";
import { moTaThoiGian } from "@/lib/thoiGian";

/**
 * Một thẻ bài trên bảng tin: dùng cho cộng đồng, trang chi tiết sách, câu lạc bộ
 * và trang ghi chép cá nhân — cả bốn đều hiện cùng một thứ nên không tách kiểu.
 *
 * Bố cục theo lối mạng xã hội: ảnh đại diện bên trái, tên và mốc thời gian ở
 * đầu, thân bài, rồi tới ảnh, thẻ sách và hàng thích/bình luận dưới chân.
 */
export function TheGhiChep({
  tenTacGia,
  tacGiaId,
  anhTacGia,
  kieu,
  noiDung,
  createdAt,
  thich,
  daThich,
  tenSach,
  hrefSach,
  sachNhung,
  diem,
  anhIds,
  onThich,
  soBinhLuan,
  onBinhLuan,
  phuChu,
  hanhDong,
  gocPhai,
  duoi,
  kieuThe = "the",
}: {
  tenTacGia: string;
  /** Bỏ trống khi là ghi chép của chính người dùng, khi đó tên không thành liên kết. */
  tacGiaId?: string;
  anhTacGia?: Blob;
  kieu: KieuBaiDang;
  noiDung: string;
  createdAt: number;
  thich: number;
  daThich?: boolean;
  /** Cách nhắc sách gọn nhất, chỉ một dòng chữ. Dùng khi chưa tải được cả cuốn. */
  tenSach?: string;
  hrefSach?: string;
  /** Có thì vẽ thẻ sách đầy đủ (bìa, tác giả, sao) thay cho dòng `tenSach`. */
  sachNhung?: SachHienThi;
  /** Chấm sao kèm bài, 1..5. Chỉ hiện khi có `sachNhung`. */
  diem?: number;
  anhIds?: string[];
  onThich?: () => void;
  soBinhLuan?: number;
  /** Có thì phần đếm bình luận thành nút mở luồng bình luận. */
  onBinhLuan?: () => void;
  /** Chữ nhỏ thêm vào cuối dòng đầu, ví dụ "Trang 42" hay "Chỉ mình tôi". */
  phuChu?: string;
  /** Nút riêng của từng nơi dùng: đổi mức riêng tư, xoá ghi chép… */
  hanhDong?: React.ReactNode;
  /** Khối nằm sát mép phải hàng đầu, thường là nút theo dõi. */
  gocPhai?: React.ReactNode;
  /** Khối gắn thêm dưới chân thẻ, ví dụ luồng bình luận đang mở. */
  duoi?: React.ReactNode;
  /**
   * "the" là thẻ có nền và bo góc, dùng trong danh sách ghi chép và trang cá
   * nhân. "bang-tin" tràn hết bề ngang, không viền — các bài ngăn nhau bằng dải
   * xám, đúng lối bảng tin trên điện thoại.
   */
  kieuThe?: "the" | "bang-tin";
}) {
  const [moRong, setMoRong] = useState(false);
  const laTrichDoan = kieu === "trich-doan";
  const bangTin = kieuThe === "bang-tin";

  // Trích đoạn thường ngắn và là chữ đáng đọc trọn vẹn, nên không cắt.
  const cat = laTrichDoan || moRong ? null : catNoiDung(noiDung);
  const chuHien = cat?.chu ?? noiDung;

  return (
    <article
      className={bangTin ? "py-4" : "rounded-2xl p-4"}
      style={bangTin ? undefined : { background: "var(--nen-phu)" }}
    >
      <header className="mb-3 flex items-start gap-3">
        {tacGiaId ? (
          <Link href={`/nguoi-dung/${tacGiaId}`} className="shrink-0">
            <Avatar ten={tenTacGia} anh={anhTacGia} />
          </Link>
        ) : (
          <Avatar ten={tenTacGia} anh={anhTacGia} />
        )}

        <div className="min-w-0 flex-1">
          {tacGiaId ? (
            <Link
              href={`/nguoi-dung/${tacGiaId}`}
              className="block truncate font-semibold"
            >
              {tenTacGia}
            </Link>
          ) : (
            <span className="block truncate font-semibold">{tenTacGia}</span>
          )}
          <p className="truncate text-xs" style={{ color: "var(--chu-mo)" }}>
            {nhanKieu(kieu)} · {moTaThoiGian(createdAt)}
            {phuChu ? ` · ${phuChu}` : ""}
          </p>
        </div>

        {gocPhai && <div className="shrink-0">{gocPhai}</div>}
      </header>

      {!sachNhung && tenSach && (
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
        <p className="whitespace-pre-line">
          {chuHien}
          {cat?.conNua && (
            <>
              {"… "}
              <button
                type="button"
                onClick={() => setMoRong(true)}
                style={{ color: "var(--chu-mo)" }}
              >
                xem thêm
              </button>
            </>
          )}
        </p>
      )}

      {anhIds && anhIds.length > 0 && (
        <LuoiAnh anhIds={anhIds} tranVien={bangTin} />
      )}

      {sachNhung && <TheSachNhung sach={sachNhung} diem={diem} />}

      <footer
        className="mt-2 flex items-center gap-4 text-[13px]"
        style={{ color: "var(--chu-mo)" }}
      >
        <button
          type="button"
          onClick={onThich}
          disabled={!onThich}
          aria-pressed={daThich}
          className="-mx-2 min-h-11 px-2"
          style={{ color: daThich ? "var(--nhan)" : "var(--chu-mo)" }}
        >
          {daThich ? "♥" : "♡"} {thich}
        </button>
        {soBinhLuan !== undefined &&
          (onBinhLuan ? (
            <button type="button" onClick={onBinhLuan} className="-mx-2 min-h-11 px-2">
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
