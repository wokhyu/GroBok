"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/chung/Avatar";
import { HeaderApp } from "@/components/khung/HeaderApp";
import { KHUNG_TRANG } from "@/components/khung/khungTrang";
import { kho } from "@/lib/repo";
import { napDuLieuMau } from "@/lib/seed";
import { moTaThoiGian } from "@/lib/thoiGian";
import {
  bieuTuongThongBao,
  gomTheoNgay,
  moTaThongBao,
  type NhomThongBao,
} from "@/lib/thongBao";
import { baoThongBaoDoi } from "@/hooks/useThongBao";
import type { NguoiDung, ThongBao } from "@/lib/db";

/**
 * Màn hình thông báo.
 *
 * Bấm vào một dòng thì đánh dấu đã đọc rồi mới chuyển trang — nếu chuyển trước,
 * component bị gỡ giữa chừng và lệnh ghi có thể không kịp chạy.
 */
export default function TrangThongBao() {
  const router = useRouter();
  const [nhom, setNhom] = useState<NhomThongBao[]>([]);
  const [nguoi, setNguoi] = useState<Map<string, NguoiDung>>(new Map());
  const [dangNap, setDangNap] = useState(true);

  useEffect(() => {
    void (async () => {
      await napDuLieuMau();
      const [ds, moiNguoi] = await Promise.all([
        kho.layThongBao(),
        kho.layTatCaNguoiDung(),
      ]);
      setNhom(gomTheoNgay(ds));
      setNguoi(new Map(moiNguoi.map((n) => [n.id, n])));
      setDangNap(false);
    })();
  }, []);

  async function mo(tb: ThongBao) {
    if (!tb.daDoc) {
      await kho.danhDauDaDoc(tb.id);
      baoThongBaoDoi();
    }
    router.push(tb.href);
  }

  async function docHet() {
    await kho.danhDauDaDoc();
    baoThongBaoDoi();
    setNhom(gomTheoNgay(await kho.layThongBao()));
  }

  const conChuaDoc = nhom.some((n) => n.muc.some((t) => !t.daDoc));

  return (
    <>
      <HeaderApp
        tieuDe="Thông báo"
        quayLai="/"
        macDinh={false}
        hanhDong={
          conChuaDoc ? (
            <button
              type="button"
              onClick={() => void docHet()}
              className="min-h-11 px-2 text-[13px] font-medium"
              style={{ color: "var(--nhan)" }}
            >
              Đọc hết
            </button>
          ) : undefined
        }
      />

      <div className={`${KHUNG_TRANG} py-2`}>
        <p className="mb-3 text-[13px]" style={{ color: "var(--chu-mo)" }}>
          Thông báo dưới đây dựng từ dữ liệu mẫu của ứng dụng.
        </p>

        {dangNap ? (
          <p style={{ color: "var(--chu-mo)" }}>Đang mở thông báo…</p>
        ) : nhom.length === 0 ? (
          <p style={{ color: "var(--chu-mo)" }}>Chưa có thông báo nào.</p>
        ) : (
          nhom.map((n) => (
            <section key={n.ngay} className="mb-4">
              <h2
                className="mb-1 text-[13px] font-semibold"
                style={{ color: "var(--chu-mo)" }}
              >
                {n.nhan}
              </h2>
              <ul className="flex flex-col">
                {n.muc.map((t) => {
                  const nd = t.tuNguoiId ? nguoi.get(t.tuNguoiId) : undefined;
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => void mo(t)}
                        className="-mx-2 flex w-[calc(100%+1rem)] items-start gap-3 rounded-2xl p-2 text-left"
                        style={{
                          background: t.daDoc
                            ? "transparent"
                            : "var(--nhan-mo)",
                        }}
                      >
                        <span className="relative shrink-0">
                          <Avatar ten={nd?.ten ?? "GroBok"} co={44} />
                          <span
                            className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full text-[11px]"
                            style={{
                              background: "var(--nen)",
                              boxShadow: "0 0 0 1px var(--vien)",
                            }}
                            aria-hidden
                          >
                            {bieuTuongThongBao(t.kieu)}
                          </span>
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block text-[15px] leading-snug">
                            <b className="font-semibold">
                              {nd?.ten ?? "GroBok"}
                            </b>{" "}
                            {moTaThongBao(t.kieu)}
                          </span>
                          {t.noiDung && (
                            <span
                              className="mt-0.5 line-clamp-2 block text-[13px]"
                              style={{ color: "var(--chu-mo)" }}
                            >
                              {t.noiDung}
                            </span>
                          )}
                          <span
                            className="mt-0.5 block text-[12px]"
                            style={{ color: "var(--chu-mo)" }}
                          >
                            {moTaThoiGian(t.createdAt)}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>
    </>
  );
}
