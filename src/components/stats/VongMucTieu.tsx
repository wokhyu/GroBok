"use client";

/**
 * Vòng tròn tiến độ, vẽ bằng SVG cho nhẹ.
 *
 * Nhãn và dòng phụ để bên ngoài truyền vào, nhờ vậy dùng chung được cho mục
 * tiêu đọc mỗi ngày lẫn tiến độ thử thách.
 */
export function VongMucTieu({
  tiLe,
  nhan,
  phu,
  co = 84,
}: {
  tiLe: number;
  nhan: string;
  phu: string;
  /** Đường kính vòng tròn tính bằng pixel. */
  co?: number;
}) {
  const r = co / 2 - 8;
  const chuVi = 2 * Math.PI * r;

  return (
    <div
      className="flex items-center gap-4 rounded-xl border p-4"
      style={{ borderColor: "var(--vien)" }}
    >
      <svg width={co} height={co} viewBox={`0 0 ${co} ${co}`} aria-hidden>
        <circle cx={co / 2} cy={co / 2} r={r} fill="none" stroke="var(--nen-phu)" strokeWidth="8" />
        <circle
          cx={co / 2}
          cy={co / 2}
          r={r}
          fill="none"
          stroke="var(--nhan)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={chuVi}
          strokeDashoffset={chuVi * (1 - tiLe)}
          transform={`rotate(-90 ${co / 2} ${co / 2})`}
        />
      </svg>

      <div>
        <p className="text-xs font-semibold uppercase" style={{ color: "var(--chu-mo)" }}>
          {nhan}
        </p>
        <p className="mt-1 text-xl font-bold tabular-nums">
          {Math.round(tiLe * 100)}%
        </p>
        <p className="text-xs" style={{ color: "var(--chu-mo)" }}>
          {phu}
        </p>
      </div>
    </div>
  );
}
