"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Chip } from "@/components/chung/Chip";
import { LUOI_SACH, TheSach } from "@/components/chung/TheSach";
import { TAM_TRANG, THE_LOAI } from "@/data/theLoai";
import type { SachDanhMuc } from "@/lib/db";
import { bangXepHang, goiYSach } from "@/lib/goiY";
import { kho } from "@/lib/repo";
import { napDuLieuMau } from "@/lib/seed";
import { ngayDiaPhuong } from "@/lib/stats";
import { useSettings } from "@/hooks/useSettings";

export default function TrangKhamPha() {
  const { caiDat } = useSettings();
  const [danhMuc, setDanhMuc] = useState<SachDanhMuc[]>([]);
  const [daDoc, setDaDoc] = useState<string[]>([]);
  const [tuKhoa, setTuKhoa] = useState("");
  const [theLoai, setTheLoai] = useState<string | null>(null);
  /** null nghĩa là không lọc gì, đang xem các khối gợi ý. */
  const [ketQua, setKetQua] = useState<SachDanhMuc[] | null>(null);

  useEffect(() => {
    let huy = false;
    // Lần đầu mở app, dữ liệu mẫu đang được nạp song song với lần render này.
    // Không chờ nạp xong thì danh mục đọc ra rỗng và trang đứng im ở đó.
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

  useEffect(() => {
    if (!tuKhoa.trim() && !theLoai) {
      setKetQua(null);
      return;
    }

    // Người dùng gõ nhanh hơn IndexedDB trả lời, nên đánh số từng lượt tìm và
    // chỉ nhận kết quả của lượt mới nhất; nếu không, kết quả cũ về sau sẽ đè lên.
    let conHieuLuc = true;
    kho.timSachDanhMuc(tuKhoa, theLoai ?? undefined).then((ds) => {
      if (conHieuLuc) setKetQua(ds);
    });
    return () => {
      conHieuLuc = false;
    };
  }, [tuKhoa, theLoai]);

  const goiY = useMemo(
    () =>
      goiYSach(
        danhMuc,
        { soThich: caiDat.interests, daDoc, ngay: ngayDiaPhuong() },
        10,
      ),
    [danhMuc, caiDat.interests, daDoc],
  );

  const xepHang = useMemo(() => bangXepHang(danhMuc, 10), [danhMuc]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Khám phá</h1>

      <input
        type="search"
        value={tuKhoa}
        onChange={(e) => setTuKhoa(e.target.value)}
        placeholder="Tìm sách hoặc tác giả — gõ không dấu cũng được"
        className="mb-4 w-full rounded-lg border px-3 py-2 text-sm outline-none"
        style={{
          borderColor: "var(--vien)",
          background: "var(--nen-phu)",
          color: "var(--chu)",
        }}
      />

      <div className="-mx-4 mb-8 overflow-x-auto px-4">
        <div className="flex gap-2 pb-1">
          {THE_LOAI.map((t) => (
            <Chip
              key={t.ma}
              nhan={`${t.bieuTuong} ${t.nhan}`}
              chon={theLoai === t.ma}
              onClick={() => setTheLoai(theLoai === t.ma ? null : t.ma)}
            />
          ))}
        </div>
      </div>

      {ketQua ? (
        <section>
          <h2 className="mb-3 text-lg font-semibold">
            {ketQua.length} kết quả
            {theLoai && ` trong ${THE_LOAI.find((t) => t.ma === theLoai)?.nhan}`}
          </h2>
          {ketQua.length === 0 ? (
            <p style={{ color: "var(--chu-mo)" }}>
              Không có cuốn nào khớp. Thử bỏ bớt bộ lọc hoặc gõ tên tác giả.
            </p>
          ) : (
            <LuoiDanhMuc sach={ketQua} />
          )}
        </section>
      ) : (
        <>
          <section className="mb-10">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-lg font-semibold">Gợi ý cho bạn</h2>
              <Link
                href="/cai-dat"
                className="text-sm"
                style={{ color: "var(--chu-mo)" }}
              >
                {caiDat.interests.length
                  ? "Đổi sở thích"
                  : "Chọn thể loại quan tâm"}
              </Link>
            </div>
            <LuoiDanhMuc sach={goiY} />
          </section>

          <section className="mb-10">
            <h2 className="mb-1 text-lg font-semibold">Đang thấy thế nào?</h2>
            <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
              Chọn một tâm trạng, GroBok tìm sách hợp lúc này.
            </p>
            <div className="flex flex-wrap gap-2">
              {TAM_TRANG.map((t) => (
                <Link key={t.ma} href={`/kham-pha/tam-trang?m=${t.ma}`}>
                  <Chip nhan={`${t.bieuTuong} ${t.nhan}`} />
                </Link>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold">Nhiều người đọc</h2>
            <LuoiDanhMuc sach={xepHang} />
          </section>
        </>
      )}
    </div>
  );
}

function LuoiDanhMuc({ sach }: { sach: SachDanhMuc[] }) {
  return (
    <ul className={LUOI_SACH}>
      {sach.map((s) => (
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
  );
}
