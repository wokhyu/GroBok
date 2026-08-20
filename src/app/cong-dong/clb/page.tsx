"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { TOI, type CauLacBo } from "@/lib/db";
import { kho } from "@/lib/repo";
import { taiNhieuSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";

export default function TrangCauLacBo() {
  const [clb, setClb] = useState<CauLacBo[] | null>(null);
  const [sach, setSach] = useState<Map<string, SachHienThi>>(new Map());

  const napLai = useCallback(async () => {
    await napDuLieuMau();
    const ds = await kho.layCauLacBo();
    setClb(ds);
    setSach(
      await taiNhieuSach(
        ds.map((c) => c.sachRef).filter((r): r is string => Boolean(r)),
      ),
    );
  }, []);

  useEffect(() => {
    void napLai();
  }, [napLai]);

  async function doiThamGia(c: CauLacBo) {
    const dang = c.thanhVienIds.includes(TOI);
    await kho.datThamGiaCauLacBo(c.id, !dang);
    setClb((truoc) =>
      (truoc ?? []).map((x) =>
        x.id === c.id
          ? {
              ...x,
              daThamGia: !dang,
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
        <h1 className="text-2xl font-bold tracking-tight">
          Câu lạc bộ đọc sách
        </h1>
        <Link
          href="/cong-dong"
          className="inline-flex min-h-11 items-center"
          style={{ color: "var(--nhan)" }}
        >
          Bảng tin
        </Link>
      </div>
      <p className="mb-6 text-sm" style={{ color: "var(--chu-mo)" }}>
        Câu lạc bộ, thành viên và lời thảo luận ở đây đều là dữ liệu mẫu do ứng
        dụng tự tạo. Bạn tham gia thì chỉ ghi lại trong máy bạn.
      </p>

      {clb === null ? (
        <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {clb.map((c) => {
            const s = c.sachRef ? sach.get(c.sachRef) : undefined;
            const daVao = c.thanhVienIds.includes(TOI);

            return (
              <li key={c.id}>
                <article
                  className="rounded-xl border p-4"
                  style={{
                    borderColor: "var(--vien)",
                    background: "var(--nen-noi)",
                  }}
                >
                  <h2 className="text-lg font-semibold">
                    <Link href={`/cong-dong/clb/${c.id}`}>{c.ten}</Link>
                  </h2>
                  <p
                    className="mb-2 text-sm"
                    style={{ color: "var(--chu-mo)" }}
                  >
                    {c.lich} · {c.thanhVienIds.length} thành viên
                    {s ? ` · đang đọc ${s.title}` : ""}
                  </p>
                  <p className="mb-3 line-clamp-3">{c.moTa}</p>

                  {c.hashtag && c.hashtag.length > 0 && (
                    <ul className="mb-3 flex flex-wrap gap-2">
                      {c.hashtag.map((h) => (
                        <li
                          key={h}
                          className="rounded-lg px-2 py-1 text-xs font-medium"
                          style={{
                            background: "var(--nhan-mo)",
                            color: "var(--nhan)",
                          }}
                        >
                          #{h}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void doiThamGia(c)}
                      className="min-h-[44px] rounded-xl px-4 text-sm font-medium"
                      style={
                        daVao
                          ? {
                              border: "1px solid var(--vien)",
                              color: "var(--chu)",
                            }
                          : { background: "var(--nhan)", color: "var(--chu-nhat)" }
                      }
                    >
                      {daVao ? "Rời câu lạc bộ" : "Xin vào"}
                    </button>
                    <Link
                      href={`/cong-dong/clb/${c.id}`}
                      className="inline-flex min-h-11 items-center text-sm"
                      style={{ color: "var(--nhan)" }}
                    >
                      Vào nhóm
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
