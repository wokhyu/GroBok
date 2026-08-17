"use client";

import type { Settings } from "@/lib/db";
import { DANH_SACH_THEME } from "@/lib/theme";

interface Props {
  caiDat: Settings;
  capNhat: (thayDoi: Partial<Settings>) => void;
  onDong: () => void;
}

const CO_CHU = { min: 14, max: 30, buoc: 1 };
// Dưới 1.5 là chữ Việt có dấu bắt đầu chạm nhau giữa hai hàng, nên chặn ở đó.
const GIAN_DONG = { min: 1.5, max: 2.4, buoc: 0.1 };

export function BangTypography({ caiDat, capNhat, onDong }: Props) {
  return (
    <div
      className="absolute top-full right-0 z-40 mt-2 w-72 rounded-xl border p-4 shadow-lg"
      style={{ background: "var(--nen)", borderColor: "var(--vien)" }}
      role="dialog"
      aria-label="Tuỳ chỉnh hiển thị"
    >
      <div className="mb-4">
        <p className="mb-2 text-xs font-semibold uppercase" style={{ color: "var(--chu-mo)" }}>
          Kiểu chữ
        </p>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { gia_tri: "serif", nhan: "Có chân", lop: "font-serif" },
              { gia_tri: "sans", nhan: "Không chân", lop: "font-sans" },
            ] as const
          ).map((k) => (
            <button
              key={k.gia_tri}
              type="button"
              onClick={() => capNhat({ fontFamily: k.gia_tri })}
              className={`rounded-lg border px-3 py-2 text-sm ${k.lop}`}
              style={{
                borderColor:
                  caiDat.fontFamily === k.gia_tri ? "var(--nhan)" : "var(--vien)",
                color: "var(--chu)",
              }}
            >
              {k.nhan}
            </button>
          ))}
        </div>
      </div>

      <ThanhTruot
        nhan="Cỡ chữ"
        gia_tri={caiDat.fontSize}
        hienThi={`${caiDat.fontSize}px`}
        {...CO_CHU}
        onDoi={(v) => capNhat({ fontSize: v })}
      />

      <ThanhTruot
        nhan="Giãn dòng"
        gia_tri={caiDat.lineHeight}
        hienThi={caiDat.lineHeight.toFixed(1)}
        {...GIAN_DONG}
        onDoi={(v) => capNhat({ lineHeight: Math.round(v * 10) / 10 })}
      />

      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold uppercase" style={{ color: "var(--chu-mo)" }}>
          Nền
        </p>
        <div className="grid grid-cols-3 gap-2">
          {DANH_SACH_THEME.map((t) => (
            <button
              key={t.gia_tri}
              type="button"
              onClick={() => capNhat({ theme: t.gia_tri })}
              className="rounded-lg border px-2 py-2 text-sm"
              style={{
                borderColor:
                  caiDat.theme === t.gia_tri ? "var(--nhan)" : "var(--vien)",
              }}
            >
              {t.nhan}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onDong}
        className="mt-4 w-full rounded-lg py-2 text-sm font-medium"
        style={{ background: "var(--nen-phu)" }}
      >
        Xong
      </button>
    </div>
  );
}

function ThanhTruot({
  nhan,
  gia_tri,
  hienThi,
  min,
  max,
  buoc,
  onDoi,
}: {
  nhan: string;
  gia_tri: number;
  hienThi: string;
  min: number;
  max: number;
  buoc: number;
  onDoi: (v: number) => void;
}) {
  return (
    <label className="mt-4 block">
      <span className="mb-1 flex justify-between text-xs font-semibold uppercase" style={{ color: "var(--chu-mo)" }}>
        {nhan}
        <span>{hienThi}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={buoc}
        value={gia_tri}
        onChange={(e) => onDoi(Number(e.target.value))}
        className="w-full"
        style={{ accentColor: "var(--nhan)" }}
      />
    </label>
  );
}
