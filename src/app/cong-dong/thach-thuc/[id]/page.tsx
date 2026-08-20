"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/chung/Avatar";
import { NhanTrangThai } from "@/components/chung/NhanTrangThai";
import { TheGhiChep } from "@/components/chung/TheGhiChep";
import { VongMucTieu } from "@/components/stats/VongMucTieu";
import {
  TOI,
  type BaiDang,
  type MucGiaSach,
  type NguoiDung,
  type ReadingSession,
  type ThachThuc,
} from "@/lib/db";
import { kho } from "@/lib/repo";
import { taiNhieuSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";
import { ngayDiaPhuong } from "@/lib/stats";
import {
  hashtagThachThuc,
  nhanMucTieu,
  ngayConLai,
  tienDoThachThuc,
  trangThaiThachThuc,
} from "@/lib/thachThuc";

export default function TrangMotThachThuc({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [tt, setTt] = useState<ThachThuc | null | undefined>(undefined);
  const [nguoi, setNguoi] = useState<Map<string, NguoiDung>>(new Map());
  const [phien, setPhien] = useState<ReadingSession[]>([]);
  const [muc, setMuc] = useState<MucGiaSach[]>([]);
  const [baiDang, setBaiDang] = useState<BaiDang[]>([]);
  const [sach, setSach] = useState<Map<string, SachHienThi>>(new Map());

  const napLai = useCallback(async () => {
    await napDuLieuMau();
    const [motTt, nd, p, m, bd] = await Promise.all([
      kho.layMotThachThuc(id),
      kho.layTatCaNguoiDung(),
      kho.layPhienDoc(),
      kho.layMucGiaSach(),
      kho.layBaiDang(),
    ]);
    setTt(motTt ?? null);
    setNguoi(new Map(nd.map((n) => [n.id, n])));
    setPhien(p);
    setMuc(m);
    setBaiDang(bd);
    setSach(
      await taiNhieuSach(
        bd.map((b) => b.sachRef).filter((r): r is string => Boolean(r)),
      ),
    );
  }, [id]);

  useEffect(() => {
    void napLai();
  }, [napLai]);

  const the = tt ? hashtagThachThuc(tt) : "";
  const baiCuaThachThuc = useMemo(
    () => (the ? baiDang.filter((b) => b.hashtag?.includes(the)) : []),
    [baiDang, the],
  );

  if (tt === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
      </div>
    );
  }

  if (tt === null) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="mb-3">Không tìm thấy thử thách này.</p>
        <Link href="/cong-dong/thach-thuc" style={{ color: "var(--nhan)" }}>
          Về danh sách thử thách
        </Link>
      </div>
    );
  }

  const homNay = ngayDiaPhuong();
  const trangThai = trangThaiThachThuc(tt, homNay);
  const daVao = tt.thanhVienIds.includes(TOI);
  const tienDo = tienDoThachThuc(tt, phien, muc);
  const conLai = ngayConLai(tt, homNay);
  const donVi = tt.loaiMucTieu === "so-phut" ? "phút" : "cuốn";

  async function doiThamGia() {
    await kho.datThamGiaThachThuc(id, !daVao);
    setTt((truoc) =>
      truoc
        ? {
            ...truoc,
            thanhVienIds: daVao
              ? truoc.thanhVienIds.filter((v) => v !== TOI)
              : [...truoc.thanhVienIds, TOI],
          }
        : truoc,
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/cong-dong/thach-thuc"
        className="inline-flex min-h-11 items-center text-sm"
        style={{ color: "var(--nhan)" }}
      >
        ← Thử thách đọc
      </Link>

      <div className="mt-3 mb-1 flex flex-wrap items-center gap-2">
        <NhanTrangThai trangThai={trangThai} />
        <h1 className="text-2xl font-bold tracking-tight">{tt.ten}</h1>
      </div>
      <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
        {nhanMucTieu(tt)} · {tt.batDau} → {tt.ketThuc} ·{" "}
        {tt.thanhVienIds.length} người tham gia
      </p>
      <p className="mb-4 whitespace-pre-line">{tt.moTa}</p>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void doiThamGia()}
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
        {daVao && trangThai === "dang-chay" && (
          <Link
            href={`/viet?kieu=chia-se&chu=${encodeURIComponent(`#${the} `)}`}
            className="min-h-[44px] rounded-xl border px-4 text-sm leading-[44px] font-medium"
            style={{ borderColor: "var(--vien)", color: "var(--chu)" }}
          >
            Viết bài cho thử thách
          </Link>
        )}
        <Link href="/dong-ho" className="text-sm" style={{ color: "var(--nhan)" }}>
          Mở đồng hồ đọc
        </Link>
      </div>

      {daVao ? (
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <VongMucTieu
            tiLe={tienDo.tiLe}
            nhan="Tiến độ của bạn"
            phu={`${tienDo.daDat}/${tienDo.mucTieu} ${donVi}`}
          />
          <div
            className="rounded-xl border p-4"
            style={{ borderColor: "var(--vien)" }}
          >
            <p
              className="text-xs font-semibold uppercase"
              style={{ color: "var(--chu-mo)" }}
            >
              Thời hạn
            </p>
            <p className="mt-1 text-xl font-bold tabular-nums">
              {trangThai === "da-dong" ? "Đã đóng" : `${conLai} ngày`}
            </p>
            <p className="text-xs" style={{ color: "var(--chu-mo)" }}>
              {trangThai === "sap-mo"
                ? `Bắt đầu ngày ${tt.batDau}`
                : trangThai === "dang-chay"
                  ? `Còn thiếu ${Math.max(0, tienDo.mucTieu - tienDo.daDat)} ${donVi}`
                  : `Kết thúc ngày ${tt.ketThuc}`}
            </p>
          </div>
        </div>
      ) : (
        <p
          className="mb-6 rounded-xl border p-4 text-sm"
          style={{ borderColor: "var(--vien)", color: "var(--chu-mo)" }}
        >
          Tham gia rồi thì tiến độ tính từ chính đồng hồ đọc và giá sách của
          bạn:{" "}
          {tt.loaiMucTieu === "so-phut"
            ? "cộng số phút đã đọc trong khoảng thời gian này"
            : "đếm những cuốn bạn đánh dấu đã đọc xong trong khoảng thời gian này"}
          .
        </p>
      )}

      <h2 className="mb-3 text-lg font-semibold">
        Người tham gia ({tt.thanhVienIds.length})
      </h2>
      <ul className="mb-8 flex flex-col gap-2">
        {tt.thanhVienIds.map((vid) => {
          const n = nguoi.get(vid);
          const ten = vid === TOI ? (n?.ten ?? "Bạn") : (n?.ten ?? "Người đọc");
          return (
            <li key={vid} className="flex items-center gap-3">
              <Avatar ten={ten} co={36} />
              {vid === TOI ? (
                <span className="font-medium">{ten} (bạn)</span>
              ) : (
                <Link href={`/nguoi-dung/${vid}`} className="font-medium">
                  {ten}
                </Link>
              )}
              {vid === tt.nguoiTaoId && (
                <span
                  className="rounded-lg px-2 py-1 text-xs font-medium"
                  style={{ background: "var(--nhan-mo)", color: "var(--nhan)" }}
                >
                  Người mở
                </span>
              )}
            </li>
          );
        })}
      </ul>

      <h2 className="mb-1 text-lg font-semibold">Bài gắn #{the}</h2>
      <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
        Bài nào có hashtag #{the} trong thân bài thì hiện ở đây.
      </p>
      {baiCuaThachThuc.length === 0 ? (
        <p style={{ color: "var(--chu-mo)" }}>Chưa có bài nào gắn thẻ này.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {baiCuaThachThuc.map((b) => (
            <li key={b.id}>
              <TheGhiChep
                tenTacGia={
                  b.tacGiaId === TOI
                    ? (nguoi.get(TOI)?.ten ?? "Bạn")
                    : (nguoi.get(b.tacGiaId)?.ten ?? "Người đọc")
                }
                tacGiaId={b.tacGiaId}
                kieu={b.kieu}
                noiDung={b.noiDung}
                createdAt={b.createdAt}
                thich={b.thich}
                daThich={b.daThich}
                sachNhung={b.sachRef ? sach.get(b.sachRef) : undefined}
                diem={b.diem}
                anhIds={b.anhIds}
                soBinhLuan={b.binhLuan.length}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
