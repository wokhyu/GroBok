"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import {
  TOI,
  type BinhLuan,
  type CauLacBo,
  type NguoiDung,
} from "@/lib/db";
import { kho } from "@/lib/repo";
import { duongDanSach, taiSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";
import { moTaThoiGian } from "@/lib/thoiGian";

export default function TrangMotCauLacBo({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [clb, setClb] = useState<CauLacBo | null | undefined>(undefined);
  const [nguoi, setNguoi] = useState<Map<string, NguoiDung>>(new Map());
  const [sach, setSach] = useState<SachHienThi | undefined>(undefined);
  const [chu, setChu] = useState("");

  const napLai = useCallback(async () => {
    await napDuLieuMau();
    const [c, nd] = await Promise.all([
      kho.layMotCauLacBo(id),
      kho.layTatCaNguoiDung(),
    ]);
    setClb(c ?? null);
    setNguoi(new Map(nd.map((n) => [n.id, n])));
    setSach(c?.sachRef ? await taiSach(c.sachRef) : undefined);
  }, [id]);

  useEffect(() => {
    void napLai();
  }, [napLai]);

  const tenCua = (nguoiId: string) =>
    nguoiId === TOI
      ? (nguoi.get(TOI)?.ten ?? "Bạn")
      : (nguoi.get(nguoiId)?.ten ?? "Người đọc");

  async function doiThamGia() {
    if (!clb) return;
    const dang = clb.thanhVienIds.includes(TOI);
    await kho.datThamGiaCauLacBo(clb.id, !dang);
    setClb({
      ...clb,
      daThamGia: !dang,
      thanhVienIds: dang
        ? clb.thanhVienIds.filter((v) => v !== TOI)
        : [...clb.thanhVienIds, TOI],
    });
  }

  async function gui() {
    const noiDung = chu.trim();
    if (!noiDung || !clb) return;
    const bl: BinhLuan = {
      id: `tl-${Date.now()}`,
      tacGiaId: TOI,
      noiDung,
      createdAt: Date.now(),
    };
    await kho.themThaoLuan(clb.id, bl);
    setClb({ ...clb, thaoLuan: [...(clb.thaoLuan ?? []), bl] });
    setChu("");
  }

  if (clb === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
      </div>
    );
  }

  if (clb === null) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="mb-3">Không tìm thấy câu lạc bộ này.</p>
        <Link href="/cong-dong/clb" style={{ color: "var(--nhan)" }}>
          Về danh sách câu lạc bộ
        </Link>
      </div>
    );
  }

  const daVao = clb.thanhVienIds.includes(TOI);
  const thaoLuan = [...(clb.thaoLuan ?? [])].sort(
    (a, b) => a.createdAt - b.createdAt,
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/cong-dong/clb"
        className="mb-4 inline-block text-sm"
        style={{ color: "var(--nhan)" }}
      >
        ← Câu lạc bộ
      </Link>

      <h1 className="mb-1 text-2xl font-bold tracking-tight">{clb.ten}</h1>
      <p className="mb-4 text-sm" style={{ color: "var(--chu-mo)" }}>
        {clb.lich} · {clb.thanhVienIds.length} thành viên
      </p>

      <p className="mb-4 whitespace-pre-line">{clb.moTa}</p>

      {sach && (
        <p className="mb-4">
          Kỳ này đọc chung:{" "}
          <Link href={duongDanSach(sach)} style={{ color: "var(--nhan)" }}>
            {sach.title}
          </Link>
        </p>
      )}

      <button
        type="button"
        onClick={() => void doiThamGia()}
        className="mb-6 min-h-[44px] rounded-xl px-5 text-sm font-medium"
        style={
          daVao
            ? { border: "1px solid var(--vien)", color: "var(--chu)" }
            : { background: "var(--nhan)", color: "#fff" }
        }
      >
        {daVao ? "Rời câu lạc bộ" : "Xin vào"}
      </button>

      <section className="mb-6">
        <h2 className="mb-2 text-lg font-semibold">Thành viên</h2>
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
          {clb.thanhVienIds.map((v) => (
            <li key={v}>
              {v === TOI ? (
                <span>{tenCua(v)} (bạn)</span>
              ) : (
                <Link href={`/nguoi-dung/${v}`} style={{ color: "var(--nhan)" }}>
                  {tenCua(v)}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Thảo luận</h2>

        {thaoLuan.length === 0 ? (
          <p className="mb-3" style={{ color: "var(--chu-mo)" }}>
            Chưa ai nói gì. Bạn mở lời trước cũng được.
          </p>
        ) : (
          <ul className="mb-4 flex flex-col gap-3">
            {thaoLuan.map((t) => (
              <li
                key={t.id}
                className="rounded-xl border p-3"
                style={{
                  borderColor: "var(--vien)",
                  background: "var(--nen-noi)",
                }}
              >
                <p className="mb-1 text-sm">
                  <span className="font-medium">{tenCua(t.tacGiaId)}</span>{" "}
                  <span style={{ color: "var(--chu-mo)" }}>
                    {moTaThoiGian(t.createdAt)}
                  </span>
                </p>
                <p className="whitespace-pre-line">{t.noiDung}</p>
              </li>
            ))}
          </ul>
        )}

        {daVao ? (
          <div className="flex gap-2">
            <input
              value={chu}
              onChange={(e) => setChu(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void gui();
              }}
              aria-label="Viết vào thảo luận"
              placeholder="Nói vài câu với nhóm…"
              className="min-h-[44px] flex-1 rounded-lg border px-3 text-sm"
              style={{
                borderColor: "var(--vien)",
                background: "var(--nen-phu)",
                color: "var(--chu)",
              }}
            />
            <button
              type="button"
              onClick={() => void gui()}
              className="min-h-[44px] rounded-lg px-4 text-sm font-medium"
              style={{ background: "var(--nhan)", color: "#fff" }}
            >
              Gửi
            </button>
          </div>
        ) : (
          <p style={{ color: "var(--chu-mo)" }}>
            Xin vào câu lạc bộ rồi mới góp lời được.
          </p>
        )}
      </section>
    </div>
  );
}
