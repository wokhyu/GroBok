"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { Chip } from "@/components/chung/Chip";
import { TheGhiChep } from "@/components/chung/TheGhiChep";
import { LUOI_SACH, TheSach } from "@/components/chung/TheSach";
import { tenTheLoai } from "@/data/theLoai";
import { TOI, type BaiDang, type NguoiDung } from "@/lib/db";
import { sachCuaNguoi } from "@/lib/nguoiCungGu";
import { kho } from "@/lib/repo";
import { duongDanSach, taiNhieuSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";

export default function TrangNguoiDung({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [nguoi, setNguoi] = useState<NguoiDung | null | undefined>(undefined);
  const [bai, setBai] = useState<BaiDang[]>([]);
  const [sach, setSach] = useState<Map<string, SachHienThi>>(new Map());
  const [theoDoi, setTheoDoi] = useState(false);
  const [soNguoiTheoDoi, setSoNguoiTheoDoi] = useState(0);

  const napLai = useCallback(async () => {
    await napDuLieuMau();
    const [nd, bd, dangTheoDoi, nguoiTheoDoi] = await Promise.all([
      kho.layNguoiDung(id),
      kho.layBaiDangCuaNguoi(id),
      kho.layDangTheoDoi(TOI),
      kho.layNguoiTheoDoi(id),
    ]);

    setNguoi(nd ?? null);
    setBai(bd.sort((a, b) => b.createdAt - a.createdAt));
    setTheoDoi(dangTheoDoi.includes(id));
    setSoNguoiTheoDoi(nguoiTheoDoi.length);
    setSach(
      await taiNhieuSach([
        ...(nd ? sachCuaNguoi(nd) : []),
        ...bd.map((b) => b.sachRef).filter((r): r is string => Boolean(r)),
      ]),
    );
  }, [id]);

  useEffect(() => {
    void napLai();
  }, [napLai]);

  async function doiTheoDoi() {
    await kho.datTheoDoi(TOI, id, !theoDoi);
    setSoNguoiTheoDoi((n) => Math.max(0, n + (theoDoi ? -1 : 1)));
    setTheoDoi(!theoDoi);
  }

  if (nguoi === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
      </div>
    );
  }

  if (nguoi === null) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="mb-3">Không tìm thấy người đọc này.</p>
        <Link href="/cong-dong" style={{ color: "var(--nhan)" }}>
          Về bảng tin
        </Link>
      </div>
    );
  }

  // Hồ sơ của chính mình đã có trang riêng đầy đủ hơn, không dựng lại ở đây.
  if (nguoi.laToi) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="mb-3">Đây là bạn.</p>
        <Link href="/toi" style={{ color: "var(--nhan)" }}>
          Mở hồ sơ của bạn
        </Link>
      </div>
    );
  }

  const khoi = [
    { nhan: "Đang đọc", refs: nguoi.dangDoc ?? [] },
    { nhan: "Đã đọc", refs: nguoi.daDoc ?? [] },
    { nhan: "Sách để đời", refs: nguoi.sachDeDoi ?? [] },
  ].filter((k) => k.refs.length > 0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/cong-dong"
        className="mb-4 inline-flex min-h-11 items-center text-sm"
        style={{ color: "var(--nhan)" }}
      >
        ← Bảng tin
      </Link>

      <h1 className="mb-1 text-2xl font-bold tracking-tight">{nguoi.ten}</h1>
      <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
        {soNguoiTheoDoi} người theo dõi · nhân vật mẫu do ứng dụng tự tạo
      </p>

      {nguoi.gioiThieu && <p className="mb-4">{nguoi.gioiThieu}</p>}

      {nguoi.soThich.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {nguoi.soThich.map((t) => (
            <Chip key={t} nhan={tenTheLoai(t)} />
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => void doiTheoDoi()}
        aria-pressed={theoDoi}
        className="mb-8 min-h-[44px] rounded-xl px-5 text-sm font-medium"
        style={
          theoDoi
            ? { border: "1px solid var(--vien)", color: "var(--chu)" }
            : { background: "var(--nhan)", color: "var(--chu-nhat)" }
        }
      >
        {theoDoi ? "Đang theo dõi" : "Theo dõi"}
      </button>

      {khoi.map((k) => (
        <section key={k.nhan} className="mb-8">
          <h2 className="mb-3 text-lg font-semibold">{k.nhan}</h2>
          <ul className={LUOI_SACH}>
            {k.refs.map((ref) => {
              const s = sach.get(ref);
              if (!s) return null;
              return (
                <li key={ref}>
                  <TheSach
                    href={duongDanSach(s)}
                    title={s.title}
                    author={s.author}
                    cover={s.cover}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <section>
        <h2 className="mb-3 text-lg font-semibold">Bài đã đăng</h2>
        {bai.length === 0 ? (
          <p style={{ color: "var(--chu-mo)" }}>Người này chưa đăng gì.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {bai.map((b) => {
              const s = b.sachRef ? sach.get(b.sachRef) : undefined;
              return (
                <li key={b.id}>
                  <TheGhiChep
                    tenTacGia={nguoi.ten}
                    kieu={b.kieu}
                    noiDung={b.noiDung}
                    createdAt={b.createdAt}
                    thich={b.thich}
                    daThich={b.daThich}
                    tenSach={s?.title}
                    hrefSach={s ? duongDanSach(s) : undefined}
                    soBinhLuan={b.binhLuan.length}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
