"use client";

import { useState } from "react";
import type { GhiChep, KieuGhiChep, SachRef } from "@/lib/db";
import {
  DAI_TOI_DA_MOT_DONG,
  kiemTraGhiChep,
  KIEU_GHI_CHEP,
  taoGhiChep,
} from "@/lib/ghiChep";

/**
 * Ô viết ghi chép cho một cuốn sách.
 *
 * Công tắc riêng tư để ngay cạnh nút gửi chứ không giấu trong menu: mặc định là
 * riêng tư, người dùng phải chủ động bật công khai thì bài mới ra bảng tin.
 */
export function FormGhiChep({
  sachRef,
  onLuu,
}: {
  sachRef: SachRef;
  onLuu: (gc: GhiChep) => Promise<void> | void;
}) {
  const [kieu, setKieu] = useState<KieuGhiChep>("cam-nhan");
  const [noiDung, setNoiDung] = useState("");
  const [trang, setTrang] = useState("");
  const [riengTu, setRiengTu] = useState(true);
  const [loi, setLoi] = useState<string | null>(null);
  const [dangLuu, setDangLuu] = useState(false);

  const dangChon = KIEU_GHI_CHEP.find((k) => k.ma === kieu);

  async function gui(e: React.FormEvent) {
    e.preventDefault();
    const sai = kiemTraGhiChep(kieu, noiDung);
    if (sai) {
      setLoi(sai);
      return;
    }

    setDangLuu(true);
    await onLuu(
      taoGhiChep({
        id: crypto.randomUUID(),
        sachRef,
        kieu,
        noiDung,
        trang: Number(trang) || undefined,
        riengTu,
        bayGio: Date.now(),
      }),
    );
    setNoiDung("");
    setTrang("");
    setLoi(null);
    setDangLuu(false);
  }

  return (
    <form
      onSubmit={gui}
      className="rounded-xl border p-4"
      style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
    >
      <div className="mb-3 flex flex-wrap gap-2">
        {KIEU_GHI_CHEP.map((k) => (
          <button
            key={k.ma}
            type="button"
            onClick={() => {
              setKieu(k.ma);
              setLoi(null);
            }}
            aria-pressed={kieu === k.ma}
            className="min-h-[44px] rounded-xl border px-3 text-sm font-medium"
            style={{
              borderColor: kieu === k.ma ? "var(--nhan)" : "var(--vien)",
              background: kieu === k.ma ? "var(--nhan-mo)" : "transparent",
            }}
          >
            {k.bieuTuong} {k.nhan}
          </button>
        ))}
      </div>

      <textarea
        value={noiDung}
        onChange={(e) => {
          setNoiDung(e.target.value);
          if (loi) setLoi(null);
        }}
        rows={kieu === "mot-dong" ? 2 : 5}
        placeholder={dangChon?.moTa}
        aria-label="Nội dung ghi chép"
        className="w-full resize-y rounded-lg border px-3 py-2 text-sm outline-none"
        style={{
          borderColor: "var(--vien)",
          background: "var(--nen-phu)",
          color: "var(--chu)",
        }}
      />

      {kieu === "mot-dong" && (
        <p className="mt-1 text-xs tabular-nums" style={{ color: "var(--chu-mo)" }}>
          {noiDung.trim().length}/{DAI_TOI_DA_MOT_DONG}
        </p>
      )}

      {kieu === "trich-doan" && (
        <label className="mt-2 flex items-center gap-2 text-sm">
          <span style={{ color: "var(--chu-mo)" }}>Trang</span>
          <input
            type="number"
            min={1}
            value={trang}
            onChange={(e) => setTrang(e.target.value)}
            className="w-20 rounded-lg border px-2 py-1 text-sm outline-none"
            style={{
              borderColor: "var(--vien)",
              background: "var(--nen-phu)",
              color: "var(--chu)",
            }}
          />
        </label>
      )}

      {loi && (
        <p className="mt-2 text-sm" style={{ color: "#b91c1c" }}>
          {loi}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setRiengTu((r) => !r)}
          aria-pressed={!riengTu}
          className="min-h-[44px] rounded-xl border px-3 text-sm"
          style={{
            borderColor: riengTu ? "var(--vien)" : "var(--nhan)",
            background: riengTu ? "transparent" : "var(--nhan-mo)",
          }}
        >
          {riengTu ? "🔒 Chỉ mình tôi" : "🌏 Công khai"}
        </button>

        <button
          type="submit"
          disabled={dangLuu}
          className="min-h-[44px] rounded-xl px-4 text-sm font-medium"
          style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
        >
          {dangLuu ? "Đang lưu…" : "Lưu ghi chép"}
        </button>
      </div>

      <p className="mt-2 text-xs" style={{ color: "var(--chu-mo)" }}>
        {riengTu
          ? "Ghi chép riêng tư chỉ nằm trong máy bạn, không hiện ở bảng tin."
          : "Ghi chép công khai sẽ hiện trong bảng tin cộng đồng."}
      </p>
    </form>
  );
}
