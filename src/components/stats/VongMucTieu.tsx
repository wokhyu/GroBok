"use client";

import { dinhDangThoiLuong } from "@/lib/stats";

/** Vòng tròn tiến độ mục tiêu hôm nay, vẽ bằng SVG cho nhẹ. */
export function VongMucTieu({
  tiLe,
  giayHomNay,
  mucTieuPhut,
}: {
  tiLe: number;
  giayHomNay: number;
  mucTieuPhut: number;
}) {
  const r = 34;
  const chuVi = 2 * Math.PI * r;

  return (
    <div
      className="flex items-center gap-4 rounded-xl border p-4"
      style={{ borderColor: "var(--vien)" }}
    >
      <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden>
        <circle cx="42" cy="42" r={r} fill="none" stroke="var(--nen-phu)" strokeWidth="8" />
        <circle
          cx="42"
          cy="42"
          r={r}
          fill="none"
          stroke="var(--nhan)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={chuVi}
          strokeDashoffset={chuVi * (1 - tiLe)}
          transform="rotate(-90 42 42)"
        />
      </svg>

      <div>
        <p className="text-xs font-semibold uppercase" style={{ color: "var(--chu-mo)" }}>
          Mục tiêu hôm nay
        </p>
        <p className="mt-1 text-xl font-bold tabular-nums">
          {Math.round(tiLe * 100)}%
        </p>
        <p className="text-xs" style={{ color: "var(--chu-mo)" }}>
          {dinhDangThoiLuong(giayHomNay)} / {mucTieuPhut} phút
        </p>
      </div>
    </div>
  );
}
