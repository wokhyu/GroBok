"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Chip } from "@/components/chung/Chip";
import { TheGhiChep } from "@/components/chung/TheGhiChep";
import type { GhiChep, KieuGhiChep } from "@/lib/db";
import { demTheoKieu, KIEU_GHI_CHEP, locGhiChep } from "@/lib/ghiChep";
import { kho } from "@/lib/repo";
import { duongDanSach, taiNhieuSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";

type LocKin = "tat-ca" | "rieng-tu" | "cong-khai";

export default function TrangGhiChep() {
  const [ds, setDs] = useState<GhiChep[]>([]);
  const [sach, setSach] = useState<Map<string, SachHienThi>>(new Map());
  const [kieu, setKieu] = useState<KieuGhiChep | null>(null);
  const [kin, setKin] = useState<LocKin>("tat-ca");
  const [theoSach, setTheoSach] = useState<string>("");
  const [dangNap, setDangNap] = useState(true);

  const napLai = useCallback(async () => {
    // Ghi chép trỏ tới sách trong danh mục dựng sẵn, nên phải đợi dữ liệu mẫu
    // nạp xong mới đọc, nếu không tên sách sẽ trống ở lần mở app đầu tiên.
    await napDuLieuMau();
    const gc = await kho.layGhiChep();
    setDs(gc);
    setSach(await taiNhieuSach(gc.map((g) => g.sachRef)));
    setDangNap(false);
  }, []);

  useEffect(() => {
    void napLai();
  }, [napLai]);

  const dem = useMemo(() => demTheoKieu(ds), [ds]);

  const dsSach = useMemo(() => {
    const refs = Array.from(new Set(ds.map((g) => g.sachRef)));
    return refs
      .map((r) => sach.get(r))
      .filter((s): s is SachHienThi => Boolean(s))
      .sort((a, b) => a.title.localeCompare(b.title, "vi"));
  }, [ds, sach]);

  const dangHien = useMemo(
    () =>
      locGhiChep(ds, {
        kieu: kieu ?? undefined,
        sachRef: theoSach || undefined,
        riengTu: kin === "tat-ca" ? undefined : kin === "rieng-tu",
      }),
    [ds, kieu, kin, theoSach],
  );

  async function doiRiengTu(g: GhiChep) {
    await kho.suaGhiChep(g.id, { riengTu: !g.riengTu });
    setDs((truoc) =>
      truoc.map((x) => (x.id === g.id ? { ...x, riengTu: !x.riengTu } : x)),
    );
  }

  async function xoa(g: GhiChep) {
    const chac = window.confirm("Xoá ghi chép này? Không hoàn tác được.");
    if (!chac) return;
    await kho.xoaGhiChep(g.id);
    setDs((truoc) => truoc.filter((x) => x.id !== g.id));
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/toi"
        className="inline-flex min-h-11 items-center text-sm"
        style={{ color: "var(--chu-mo)" }}
      >
        ← Cá nhân
      </Link>

      <h1 className="mt-2 mb-1 text-2xl font-bold tracking-tight">
        Ghi chép của tôi
      </h1>
      <p className="mb-6" style={{ color: "var(--chu-mo)" }}>
        {ds.length} ghi chép · {dem["trich-doan"]} trích đoạn ·{" "}
        {dem["cam-nhan"]} cảm nhận · {dem["mot-dong"]} một dòng
      </p>

      <div className="mb-3 flex flex-wrap gap-2">
        <Chip
          nhan="Tất cả kiểu"
          chon={kieu === null}
          onClick={() => setKieu(null)}
        />
        {KIEU_GHI_CHEP.map((k) => (
          <Chip
            key={k.ma}
            nhan={`${k.bieuTuong} ${k.nhan}`}
            chon={kieu === k.ma}
            onClick={() => setKieu(kieu === k.ma ? null : k.ma)}
          />
        ))}
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {(
          [
            ["tat-ca", "Cả hai"],
            ["rieng-tu", "🔒 Chỉ mình tôi"],
            ["cong-khai", "🌏 Công khai"],
          ] as [LocKin, string][]
        ).map(([ma, nhan]) => (
          <Chip
            key={ma}
            nhan={nhan}
            chon={kin === ma}
            onClick={() => setKin(ma)}
          />
        ))}
      </div>

      {dsSach.length > 0 && (
        <select
          value={theoSach}
          onChange={(e) => setTheoSach(e.target.value)}
          aria-label="Lọc theo sách"
          className="mb-6 w-full rounded-lg border px-3 py-2 text-sm"
          style={{
            borderColor: "var(--vien)",
            background: "var(--nen-phu)",
            color: "var(--chu)",
          }}
        >
          <option value="">Mọi cuốn sách</option>
          {dsSach.map((s) => (
            <option key={s.ref} value={s.ref}>
              {s.title}
            </option>
          ))}
        </select>
      )}

      {dangNap ? (
        <p style={{ color: "var(--chu-mo)" }}>Đang mở ghi chép…</p>
      ) : dangHien.length === 0 ? (
        <p style={{ color: "var(--chu-mo)" }}>
          {ds.length === 0 ? (
            <>
              Bạn chưa ghi gì.{" "}
              <Link href="/kham-pha" style={{ color: "var(--nhan)" }}>
                Mở một cuốn sách
              </Link>{" "}
              rồi viết trích đoạn hoặc cảm nhận ở cuối trang.
            </>
          ) : (
            "Không có ghi chép nào khớp bộ lọc này."
          )}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {dangHien.map((g) => {
            const s = sach.get(g.sachRef);
            return (
              <li key={g.id}>
                <TheGhiChep
                  tenTacGia="Bạn"
                  kieu={g.kieu}
                  noiDung={g.noiDung}
                  createdAt={g.createdAt}
                  thich={g.thich}
                  tenSach={s?.title}
                  hrefSach={s ? duongDanSach(s) : undefined}
                  phuChu={[
                    g.trang ? `trang ${g.trang}` : null,
                    g.riengTu ? "🔒 chỉ mình tôi" : "🌏 công khai",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  hanhDong={
                    <>
                      <button type="button" onClick={() => void doiRiengTu(g)}>
                        {g.riengTu ? "Chuyển sang công khai" : "Chuyển về riêng tư"}
                      </button>
                      <button type="button" onClick={() => void xoa(g)}>
                        Xoá
                      </button>
                    </>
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
