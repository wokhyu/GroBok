"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Chip } from "@/components/chung/Chip";
import { TheGhiChep } from "@/components/chung/TheGhiChep";
import { TOI, type BaiDang, type GhiChep, type NguoiDung } from "@/lib/db";
import { tronBangTin } from "@/lib/ghiChep";
import { kho } from "@/lib/repo";
import { duongDanSach, taiNhieuSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";

type Loc = "tat-ca" | "cua-toi";

export default function TrangCongDong() {
  const [baiDang, setBaiDang] = useState<BaiDang[]>([]);
  const [ghiChep, setGhiChep] = useState<GhiChep[]>([]);
  const [nguoi, setNguoi] = useState<Map<string, NguoiDung>>(new Map());
  const [sach, setSach] = useState<Map<string, SachHienThi>>(new Map());
  const [loc, setLoc] = useState<Loc>("tat-ca");
  const [dangNap, setDangNap] = useState(true);

  const napLai = useCallback(async () => {
    // Bảng tin đọc cả bài đăng mẫu lẫn ghi chép của người dùng, nên phải đợi
    // dữ liệu mẫu nạp xong mới đọc, nếu không lần mở đầu tiên sẽ trống.
    await napDuLieuMau();
    const [bd, gc, nd] = await Promise.all([
      kho.layBaiDang(),
      kho.layGhiChep(),
      kho.layTatCaNguoiDung(),
    ]);
    setBaiDang(bd);
    setGhiChep(gc);
    setNguoi(new Map(nd.map((n) => [n.id, n])));
    setSach(
      await taiNhieuSach([
        ...bd.map((b) => b.sachRef).filter((r): r is string => Boolean(r)),
        ...gc.map((g) => g.sachRef),
      ]),
    );
    setDangNap(false);
  }, []);

  useEffect(() => {
    void napLai();
  }, [napLai]);

  const bangTin = useMemo(
    () =>
      tronBangTin(loc === "cua-toi" ? [] : baiDang, ghiChep).filter(
        (m) => loc !== "cua-toi" || m.nguon === "ghi-chep",
      ),
    [baiDang, ghiChep, loc],
  );

  const tenToi = nguoi.get(TOI)?.ten ?? "Bạn";

  async function doiThich(id: string) {
    await kho.doiThichBaiDang(id);
    setBaiDang((truoc) =>
      truoc.map((b) =>
        b.id === id
          ? {
              ...b,
              daThich: !b.daThich,
              thich: Math.max(0, b.thich + (b.daThich ? -1 : 1)),
            }
          : b,
      ),
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-1 text-2xl font-bold tracking-tight">Cộng đồng</h1>
      <p className="mb-4 text-sm" style={{ color: "var(--chu-mo)" }}>
        Người dùng và bài đăng ở đây là dữ liệu mẫu do ứng dụng tự tạo, không
        phải người thật. Ghi chép bạn để ở chế độ công khai sẽ nằm chung dòng
        thời gian này.
      </p>

      <div className="mb-6 flex flex-wrap gap-2">
        <Chip
          nhan="Tất cả"
          chon={loc === "tat-ca"}
          onClick={() => setLoc("tat-ca")}
        />
        <Chip
          nhan="Ghi chép công khai của bạn"
          chon={loc === "cua-toi"}
          onClick={() => setLoc("cua-toi")}
        />
      </div>

      {dangNap ? (
        <p style={{ color: "var(--chu-mo)" }}>Đang mở bảng tin…</p>
      ) : bangTin.length === 0 ? (
        <p style={{ color: "var(--chu-mo)" }}>
          Bạn chưa có ghi chép công khai nào.{" "}
          <Link href="/toi/ghi-chep" style={{ color: "var(--nhan)" }}>
            Mở ghi chép của bạn
          </Link>{" "}
          rồi chuyển một ghi chép sang công khai.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {bangTin.map((m) => {
            const s = m.sachRef ? sach.get(m.sachRef) : undefined;
            return (
              <li key={`${m.nguon}-${m.id}`}>
                <TheGhiChep
                  tenTacGia={
                    m.tacGiaId
                      ? (nguoi.get(m.tacGiaId)?.ten ?? "Người đọc")
                      : tenToi
                  }
                  tacGiaId={m.tacGiaId}
                  kieu={m.kieu}
                  noiDung={m.noiDung}
                  createdAt={m.createdAt}
                  thich={m.thich}
                  daThich={m.daThich}
                  tenSach={s?.title}
                  hrefSach={s ? duongDanSach(s) : undefined}
                  phuChu={m.nguon === "ghi-chep" ? "ghi chép của bạn" : undefined}
                  soBinhLuan={m.nguon === "bai-dang" ? m.soBinhLuan : undefined}
                  onThich={
                    m.nguon === "bai-dang" ? () => void doiThich(m.id) : undefined
                  }
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
