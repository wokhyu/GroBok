"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSettings } from "@/hooks/useSettings";
import type { ReadingSession } from "@/lib/db";
import { kho } from "@/lib/repo";
import {
  dayNgayGanNhat,
  dinhDangThoiLuong,
  gopTheoNgay,
  ngayDiaPhuong,
  streakDaiNhat,
  tinhStreak,
} from "@/lib/stats";

type KhoangXem = 7 | 30;

export default function TrangThongKe() {
  const [phien, setPhien] = useState<ReadingSession[] | null>(null);
  const [khoang, setKhoang] = useState<KhoangXem>(7);
  const { caiDat } = useSettings();

  useEffect(() => {
    let huy = false;
    kho.layPhienDoc().then((ds) => {
      if (!huy) setPhien(ds);
    });
    return () => {
      huy = true;
    };
  }, []);

  const soLieu = useMemo(() => {
    if (!phien) return null;

    const theoNgay = gopTheoNgay(phien);
    const homNay = ngayDiaPhuong();
    const giayHomNay = theoNgay.get(homNay) ?? 0;
    const tongGiay = phien.reduce((t, p) => t + p.seconds, 0);

    return {
      streak: tinhStreak(theoNgay, homNay),
      streakDai: streakDaiNhat(theoNgay),
      giayHomNay,
      tongGiay,
      soNgayDoc: Array.from(theoNgay.values()).filter((g) => g >= 60).length,
      cot: dayNgayGanNhat(theoNgay, khoang, homNay),
    };
  }, [phien, khoang]);

  if (!soLieu) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <p style={{ color: "var(--chu-mo)" }}>Đang tính…</p>
      </div>
    );
  }

  const mucTieuGiay = caiDat.dailyGoalMinutes * 60;
  const tiLeMucTieu = mucTieuGiay
    ? Math.min(1, soLieu.giayHomNay / mucTieuGiay)
    : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Thống kê</h1>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <VongMucTieu
          tiLe={tiLeMucTieu}
          giayHomNay={soLieu.giayHomNay}
          mucTieuPhut={caiDat.dailyGoalMinutes}
        />
        <O nhan="Chuỗi ngày đọc" gia_tri={`${soLieu.streak} ngày`} phu={`Dài nhất: ${soLieu.streakDai} ngày`} />
        <O nhan="Tổng thời gian" gia_tri={dinhDangThoiLuong(soLieu.tongGiay)} phu={`${soLieu.soNgayDoc} ngày đã đọc`} />
        <O nhan="Hôm nay" gia_tri={dinhDangThoiLuong(soLieu.giayHomNay)} phu={`Mục tiêu ${caiDat.dailyGoalMinutes} phút`} />
      </div>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Thời gian đọc mỗi ngày</h2>
        <div className="flex gap-1">
          {([7, 30] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKhoang(k)}
              className="rounded-lg px-3 py-1.5 text-sm"
              style={{
                background: khoang === k ? "var(--nen-phu)" : "transparent",
                color: khoang === k ? "var(--chu)" : "var(--chu-mo)",
              }}
            >
              {k} ngày
            </button>
          ))}
        </div>
      </div>

      <div
        className="h-64 rounded-xl border p-4"
        style={{ borderColor: "var(--vien)" }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={soLieu.cot} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <CartesianGrid vertical={false} stroke="var(--vien)" />
            <XAxis
              dataKey="nhan"
              tick={{ fontSize: 11, fill: "var(--chu-mo)" }}
              tickLine={false}
              axisLine={false}
              interval={khoang === 30 ? 4 : 0}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "var(--chu-mo)" }}
              tickLine={false}
              axisLine={false}
              width={40}
            />
            <Tooltip
              cursor={{ fill: "var(--nen-phu)" }}
              contentStyle={{
                background: "var(--nen)",
                border: "1px solid var(--vien)",
                borderRadius: 8,
                fontSize: 13,
                color: "var(--chu)",
              }}
              formatter={(v) => [`${Number(v)} phút`, "Đã đọc"]}
              labelFormatter={(l) => `Ngày ${String(l)}`}
            />
            <Bar dataKey="phut" fill="var(--nhan)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {soLieu.tongGiay === 0 && (
        <p className="mt-6 text-sm" style={{ color: "var(--chu-mo)" }}>
          Chưa có số liệu nào. Mở một cuốn sách và đọc vài phút, số liệu sẽ hiện ở
          đây. Thời gian chỉ được tính khi tab đang mở và bạn còn tương tác.
        </p>
      )}
    </div>
  );
}

function O({ nhan, gia_tri, phu }: { nhan: string; gia_tri: string; phu?: string }) {
  return (
    <div
      className="rounded-xl border p-4"
      style={{ borderColor: "var(--vien)" }}
    >
      <p className="text-xs font-semibold uppercase" style={{ color: "var(--chu-mo)" }}>
        {nhan}
      </p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{gia_tri}</p>
      {phu && (
        <p className="mt-1 text-xs" style={{ color: "var(--chu-mo)" }}>
          {phu}
        </p>
      )}
    </div>
  );
}

/** Vòng tròn tiến độ mục tiêu hôm nay, vẽ bằng SVG cho nhẹ. */
function VongMucTieu({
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
