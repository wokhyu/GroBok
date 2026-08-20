"use client";

import { nhanTrangThai, type TrangThaiThachThuc } from "@/lib/thachThuc";

/** Chip trạng thái của một thử thách: đang chạy, sắp mở hay đã đóng. */
export function NhanTrangThai({ trangThai }: { trangThai: TrangThaiThachThuc }) {
  const mau =
    trangThai === "dang-chay"
      ? { background: "var(--nhan)", color: "var(--chu-nhat)" }
      : trangThai === "sap-mo"
        ? { background: "var(--nhan-mo)", color: "var(--nhan)" }
        : { background: "var(--nen-phu)", color: "var(--chu-mo)" };

  return (
    <span className="rounded-lg px-2 py-1 text-xs font-semibold" style={mau}>
      {nhanTrangThai(trangThai)}
    </span>
  );
}
