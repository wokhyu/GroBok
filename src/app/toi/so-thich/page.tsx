"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { THE_LOAI } from "@/data/theLoai";
import type { MucGiaSach, ReadingSession, SachDanhMuc } from "@/lib/db";
import { kho } from "@/lib/repo";
import { napDuLieuMau } from "@/lib/seed";
import { nhanXetSoThich, phanTichSoThich } from "@/lib/soThich";

/** Màu cho hình tròn thể loại; xoay vòng khi thể loại nhiều hơn số màu. */
const MAU = ["#7c5cff", "#3aa3a0", "#e08a3c", "#c2557a", "#4d80d6", "#6f9a3f"];

export default function TrangSoThich() {
  const [muc, setMuc] = useState<MucGiaSach[] | null>(null);
  const [danhMuc, setDanhMuc] = useState<SachDanhMuc[]>([]);
  const [phien, setPhien] = useState<ReadingSession[]>([]);

  useEffect(() => {
    let huy = false;
    napDuLieuMau()
      .then(() =>
        Promise.all([kho.layMucGiaSach(), kho.layDanhMuc(), kho.layPhienDoc()]),
      )
      .then(([m, dm, ph]) => {
        if (huy) return;
        setMuc(m);
        setDanhMuc(dm);
        setPhien(ph);
      });
    return () => {
      huy = true;
    };
  }, []);

  const pt = useMemo(
    () => phanTichSoThich(muc ?? [], danhMuc, phien),
    [muc, danhMuc, phien],
  );

  const tenTheLoai = (ma: string) =>
    THE_LOAI.find((t) => t.ma === ma)?.nhan ?? ma;

  const cauNhanXet = useMemo(
    () => nhanXetSoThich(pt, tenTheLoai),
    [pt],
  );

  const duLieuTron = useMemo(
    () =>
      pt.theLoai.slice(0, 6).map((t) => ({
        ten: tenTheLoai(t.ma),
        soCuon: t.soCuon,
      })),
    [pt.theLoai],
  );

  const duLieuCot = useMemo(
    () => pt.tacGia.slice(0, 6).map((t) => ({ ten: t.ma, soCuon: t.soCuon })),
    [pt.tacGia],
  );

  const tongSao = pt.phanBoDiem.reduce((t, n) => t + n, 0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/toi"
        className="inline-flex min-h-11 items-center text-sm"
        style={{ color: "var(--nhan)" }}
      >
        ← Hồ sơ
      </Link>
      <h1 className="mt-3 mb-1 text-2xl font-bold tracking-tight">
        Phân tích thống kê sở thích
      </h1>
      <p className="mb-6 text-sm" style={{ color: "var(--chu-mo)" }}>
        Tính trên {pt.soCuon} cuốn trong danh mục đang nằm trên giá sách của
        bạn. File bạn tự tải lên không có thể loại nên không vào được biểu đồ.
      </p>

      {muc === null ? (
        <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
      ) : (
        <>
          <section
            className="mb-8 rounded-xl border p-4"
            style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
          >
            <h2 className="mb-2 font-semibold">Đọc qua thì thấy</h2>
            <ul className="flex list-disc flex-col gap-1 pl-5">
              {cauNhanXet.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>

          {duLieuTron.length > 0 && (
            <section className="mb-8">
              <h2 className="mb-3 text-lg font-semibold">Thể loại</h2>
              <div
                className="h-64 rounded-xl border p-2"
                style={{ borderColor: "var(--vien)" }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={duLieuTron}
                      dataKey="soCuon"
                      nameKey="ten"
                      innerRadius="45%"
                      outerRadius="75%"
                      strokeWidth={0}
                    >
                      {duLieuTron.map((d, i) => (
                        <Cell key={d.ten} fill={MAU[i % MAU.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "var(--nen)",
                        border: "1px solid var(--vien)",
                        borderRadius: 8,
                        fontSize: 13,
                        color: "var(--chu)",
                      }}
                      formatter={(v, n) => [`${Number(v)} cuốn`, String(n)]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-3 flex flex-wrap gap-3">
                {duLieuTron.map((d, i) => (
                  <li key={d.ten} className="flex items-center gap-2 text-sm">
                    <span
                      className="inline-block h-3 w-3 rounded-full"
                      style={{ background: MAU[i % MAU.length] }}
                    />
                    {d.ten}
                    <span style={{ color: "var(--chu-mo)" }}>{d.soCuon}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {duLieuCot.length > 0 && (
            <section className="mb-8">
              <h2 className="mb-3 text-lg font-semibold">Tác giả hay đọc</h2>
              <div
                className="h-64 rounded-xl border p-4"
                style={{ borderColor: "var(--vien)" }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={duLieuCot}
                    layout="vertical"
                    margin={{ top: 4, right: 8, bottom: 0, left: 8 }}
                  >
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: "var(--chu-mo)" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="ten"
                      width={110}
                      tick={{ fontSize: 11, fill: "var(--chu-mo)" }}
                      tickLine={false}
                      axisLine={false}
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
                      formatter={(v) => [`${Number(v)} cuốn`, "Trên giá"]}
                    />
                    <Bar dataKey="soCuon" fill="var(--nhan)" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          <section className="mb-8 grid gap-4 sm:grid-cols-3">
            <O nhan="Số cuốn phân tích" giaTri={`${pt.soCuon}`} />
            <O
              nhan="Độ dài trung bình"
              giaTri={pt.soTrangTrungBinh ? `${pt.soTrangTrungBinh} trang` : "—"}
            />
            <O
              nhan="Bạn tự chấm"
              giaTri={pt.diemTrungBinh ? `${pt.diemTrungBinh}★` : "—"}
              phu={tongSao ? `${tongSao} cuốn đã chấm` : "chưa chấm cuốn nào"}
            />
          </section>

          {tongSao > 0 && (
            <section className="mb-8">
              <h2 className="mb-3 text-lg font-semibold">Bạn chấm mấy sao</h2>
              <ul className="flex flex-col gap-2">
                {[5, 4, 3, 2, 1].map((sao) => {
                  const n = pt.phanBoDiem[sao - 1];
                  return (
                    <li key={sao} className="flex items-center gap-3">
                      <span className="w-10 text-sm tabular-nums">{sao}★</span>
                      <span
                        className="h-2 flex-1 overflow-hidden rounded-full"
                        style={{ background: "var(--nen-phu)" }}
                      >
                        <span
                          className="block h-full rounded-full"
                          style={{
                            width: `${(n / tongSao) * 100}%`,
                            background: "var(--nhan)",
                          }}
                        />
                      </span>
                      <span
                        className="w-8 text-right text-sm tabular-nums"
                        style={{ color: "var(--chu-mo)" }}
                      >
                        {n}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section>
            <h2 className="mb-3 text-lg font-semibold">Ba mươi ngày qua</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <O nhan="Kỳ này" giaTri={`${pt.phutTheoThang.thangNay} phút`} />
              <O
                nhan="Kỳ trước"
                giaTri={`${pt.phutTheoThang.thangTruoc} phút`}
                phu={
                  pt.phutTheoThang.chenhLech >= 0
                    ? `Kỳ này hơn ${pt.phutTheoThang.chenhLech} phút`
                    : `Kỳ này kém ${-pt.phutTheoThang.chenhLech} phút`
                }
              />
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function O({
  nhan,
  giaTri,
  phu,
}: {
  nhan: string;
  giaTri: string;
  phu?: string;
}) {
  return (
    <div className="rounded-xl border p-4" style={{ borderColor: "var(--vien)" }}>
      <p
        className="text-xs font-semibold uppercase"
        style={{ color: "var(--chu-mo)" }}
      >
        {nhan}
      </p>
      <p className="mt-1 text-xl font-bold tabular-nums">{giaTri}</p>
      {phu && (
        <p className="text-xs" style={{ color: "var(--chu-mo)" }}>
          {phu}
        </p>
      )}
    </div>
  );
}
