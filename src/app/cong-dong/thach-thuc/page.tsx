"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { NhanTrangThai } from "@/components/chung/NhanTrangThai";
import { ThanhTienDo } from "@/components/chung/ThanhTienDo";
import { TOI, type MucGiaSach, type ReadingSession, type ThachThuc } from "@/lib/db";
import { kho } from "@/lib/repo";
import { napDuLieuMau } from "@/lib/seed";
import { ngayDiaPhuong } from "@/lib/stats";
import {
  nhanMucTieu,
  ngayConLai,
  ngayGon,
  sapThachThuc,
  tienDoThachThuc,
  trangThaiThachThuc,
} from "@/lib/thachThuc";

export default function TrangThachThuc() {
  const [ds, setDs] = useState<ThachThuc[] | null>(null);
  const [phien, setPhien] = useState<ReadingSession[]>([]);
  const [muc, setMuc] = useState<MucGiaSach[]>([]);

  const napLai = useCallback(async () => {
    await napDuLieuMau();
    const [tt, p, m] = await Promise.all([
      kho.layThachThuc(),
      kho.layPhienDoc(),
      kho.layMucGiaSach(),
    ]);
    setDs(tt);
    setPhien(p);
    setMuc(m);
  }, []);

  useEffect(() => {
    void napLai();
  }, [napLai]);

  const homNay = ngayDiaPhuong();
  const daSap = useMemo(
    () => sapThachThuc(ds ?? [], homNay),
    [ds, homNay],
  );

  async function doiThamGia(tt: ThachThuc) {
    const dang = tt.thanhVienIds.includes(TOI);
    await kho.datThamGiaThachThuc(tt.id, !dang);
    setDs((truoc) =>
      (truoc ?? []).map((x) =>
        x.id === tt.id
          ? {
              ...x,
              thanhVienIds: dang
                ? x.thanhVienIds.filter((v) => v !== TOI)
                : [...x.thanhVienIds, TOI],
            }
          : x,
      ),
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight">Thử thách đọc</h1>
        <Link
          href="/cong-dong"
          className="inline-flex min-h-11 items-center"
          style={{ color: "var(--nhan)" }}
        >
          Bảng tin
        </Link>
      </div>
      <p className="mb-6 text-sm" style={{ color: "var(--chu-mo)" }}>
        Thử thách và người tham gia ở đây là dữ liệu mẫu. Tiến độ của bạn lấy từ
        chính đồng hồ đọc và giá sách trong máy này.
      </p>

      {ds === null ? (
        <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
      ) : daSap.length === 0 ? (
        <p style={{ color: "var(--chu-mo)" }}>Chưa có thử thách nào.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {daSap.map((tt) => (
            <li key={tt.id}>
              <TheThachThuc
                tt={tt}
                homNay={homNay}
                phien={phien}
                muc={muc}
                onDoiThamGia={() => void doiThamGia(tt)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TheThachThuc({
  tt,
  homNay,
  phien,
  muc,
  onDoiThamGia,
}: {
  tt: ThachThuc;
  homNay: string;
  phien: ReadingSession[];
  muc: MucGiaSach[];
  onDoiThamGia: () => void;
}) {
  const trangThai = trangThaiThachThuc(tt, homNay);
  const daVao = tt.thanhVienIds.includes(TOI);
  const tienDo = tienDoThachThuc(tt, phien, muc);
  const conLai = ngayConLai(tt, homNay);

  return (
    <article
      className="rounded-xl border p-4"
      style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
    >
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <NhanTrangThai trangThai={trangThai} />
        <h2 className="text-lg font-semibold">
          <Link href={`/cong-dong/thach-thuc/${tt.id}`}>{tt.ten}</Link>
        </h2>
      </div>
      <p className="mb-2 text-sm" style={{ color: "var(--chu-mo)" }}>
        {nhanMucTieu(tt)} · {tt.thanhVienIds.length} người tham gia ·{" "}
        {trangThai === "da-dong"
          ? "đã kết thúc"
          : trangThai === "sap-mo"
            ? `mở ngày ${ngayGon(tt.batDau)}`
            : `còn ${conLai} ngày`}
      </p>
      <p className="mb-3 line-clamp-2">{tt.moTa}</p>

      {daVao && trangThai !== "sap-mo" && (
        <ThanhTienDo
          tiLe={tienDo.tiLe}
          nhan={`${tienDo.daDat}/${tienDo.mucTieu} ${
            tt.loaiMucTieu === "so-phut" ? "phút" : "cuốn"
          }`}
          xong={tienDo.xong}
        />
      )}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onDoiThamGia}
          disabled={trangThai === "da-dong" && !daVao}
          className="min-h-[44px] rounded-xl px-4 text-sm font-medium disabled:opacity-50"
          style={
            daVao
              ? { border: "1px solid var(--vien)", color: "var(--chu)" }
              : { background: "var(--nhan)", color: "var(--chu-nhat)" }
          }
        >
          {daVao ? "Rời thử thách" : "Tham gia"}
        </button>
        <Link
          href={`/cong-dong/thach-thuc/${tt.id}`}
          className="inline-flex min-h-11 items-center text-sm"
          style={{ color: "var(--nhan)" }}
        >
          Xem chi tiết
        </Link>
      </div>
    </article>
  );
}
