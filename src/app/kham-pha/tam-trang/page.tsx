"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Chip } from "@/components/chung/Chip";
import { LUOI_SACH, TheSach } from "@/components/chung/TheSach";
import { TAM_TRANG, tenTamTrang } from "@/data/theLoai";
import { useSettings } from "@/hooks/useSettings";
import type { SachDanhMuc } from "@/lib/db";
import { goiYSach } from "@/lib/goiY";
import { kho } from "@/lib/repo";
import { napDuLieuMau } from "@/lib/seed";
import { ngayDiaPhuong } from "@/lib/stats";

export default function TrangTamTrang() {
  // `useSearchParams` buộc phần đọc query phải nằm trong ranh giới Suspense,
  // nếu không Next sẽ không dựng trước được trang này lúc build.
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-8">
          <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
        </div>
      }
    >
      <NoiDung />
    </Suspense>
  );
}

function NoiDung() {
  const thamSo = useSearchParams();
  const { caiDat } = useSettings();
  const [tamTrang, setTamTrang] = useState<string | null>(thamSo.get("m"));
  const [danhMuc, setDanhMuc] = useState<SachDanhMuc[]>([]);
  const [daDoc, setDaDoc] = useState<string[]>([]);

  useEffect(() => {
    let huy = false;
    // Lần đầu mở app, dữ liệu mẫu còn đang nạp; đọc trước lúc đó sẽ ra rỗng.
    napDuLieuMau()
      .then(() => Promise.all([kho.layDanhMuc(), kho.layMucGiaSach()]))
      .then(([ds, muc]) => {
        if (huy) return;
        setDanhMuc(ds);
        setDaDoc(
          muc
            .filter((m) => m.trangThai === "da-doc")
            .map((m) => m.id.replace(/^dm:/, "")),
        );
      });
    return () => {
      huy = true;
    };
  }, []);

  const goiY = useMemo(() => {
    if (!tamTrang) return [];
    return goiYSach(
      danhMuc,
      {
        tamTrang,
        soThich: caiDat.interests,
        daDoc,
        ngay: ngayDiaPhuong(),
      },
      12,
    );
  }, [danhMuc, tamTrang, caiDat.interests, daDoc]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold tracking-tight">
        Đọc gì lúc này?
      </h1>
      <p className="mb-5" style={{ color: "var(--chu-mo)" }}>
        Chọn tâm trạng đang có. Danh sách được xáo lại mỗi ngày nên hôm sau quay
        lại sẽ thấy những cuốn khác.
      </p>

      <div className="mb-8 flex flex-wrap gap-2">
        {TAM_TRANG.map((t) => (
          <Chip
            key={t.ma}
            nhan={`${t.bieuTuong} ${t.nhan}`}
            chon={tamTrang === t.ma}
            onClick={() => setTamTrang(tamTrang === t.ma ? null : t.ma)}
          />
        ))}
      </div>

      {!tamTrang ? (
        <p style={{ color: "var(--chu-mo)" }}>
          Chưa chọn tâm trạng nào.
        </p>
      ) : goiY.length === 0 ? (
        <p style={{ color: "var(--chu-mo)" }}>
          Chưa có cuốn nào hợp mục này trong danh mục.
        </p>
      ) : (
        <>
          <h2 className="mb-3 text-lg font-semibold">
            Hợp với “{tenTamTrang(tamTrang)}”
          </h2>
          <ul className={LUOI_SACH}>
            {goiY.map((s) => (
              <li key={s.id}>
                <TheSach
                  href={`/sach/${s.id}`}
                  title={s.title}
                  author={s.author}
                  phu={`${s.author} · ${(s.diemTb ?? 0).toFixed(1)}★`}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
