"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { BiaSach } from "@/components/chung/BiaSach";
import { Chip } from "@/components/chung/Chip";
import { FormGhiChep } from "@/components/chung/FormGhiChep";
import { TheGhiChep } from "@/components/chung/TheGhiChep";
import { tenTamTrang, tenTheLoai } from "@/data/theLoai";
import {
  TOI,
  type BaiDang,
  type GhiChep,
  type GiaSach,
  type MucGiaSach,
  type NguoiDung,
  type SachDanhMuc,
  type TrangThaiDoc,
} from "@/lib/db";
import { locGhiChep } from "@/lib/ghiChep";
import { datDiem, datGia, TRANG_THAI } from "@/lib/giaSach";
import { nguoiDocChungSach } from "@/lib/nguoiCungGu";
import { kho } from "@/lib/repo";
import { refDanhMuc } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";

export default function TrangChiTietSach({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const ref = refDanhMuc(id);

  const [sach, setSach] = useState<SachDanhMuc | null | undefined>(undefined);
  const [muc, setMuc] = useState<MucGiaSach | undefined>(undefined);
  const [gia, setGia] = useState<GiaSach[]>([]);
  const [baiDang, setBaiDang] = useState<BaiDang[]>([]);
  const [nguoi, setNguoi] = useState<Map<string, NguoiDung>>(new Map());
  const [ghiChep, setGhiChep] = useState<GhiChep[]>([]);
  const [toi, setToi] = useState<NguoiDung | undefined>(undefined);
  const [docChung, setDocChung] = useState<NguoiDung[]>([]);

  useEffect(() => {
    let huy = false;
    // Lần đầu mở app, dữ liệu mẫu còn đang nạp; đọc trước lúc đó sẽ ra rỗng và
    // trang này sẽ báo nhầm là không có cuốn sách.
    napDuLieuMau()
      .then(() =>
        Promise.all([
          kho.laySachDanhMuc(id),
          kho.layMotMucGiaSach(ref),
          kho.layGiaSach(),
          kho.layBaiDang(),
          kho.layTatCaNguoiDung(),
          kho.layGhiChep(ref),
        ]),
      )
      .then(([s, m, g, bd, nd, gc]) => {
        if (huy) return;
        setSach(s ?? null);
        setMuc(m);
        setGia(g);
        setBaiDang(bd.filter((b) => b.sachRef === ref));
        setNguoi(new Map(nd.map((n) => [n.id, n])));
        setGhiChep(locGhiChep(gc));
        setToi(nd.find((n) => n.id === TOI));
        setDocChung(nguoiDocChungSach(ref, nd));
      });
    return () => {
      huy = true;
    };
  }, [id, ref]);

  const doiTrangThai = useCallback(
    async (tt: TrangThaiDoc) => {
      // Bấm lại đúng trạng thái đang có nghĩa là bỏ cuốn này khỏi giá sách.
      if (muc?.trangThai === tt) {
        await kho.boKhoiGiaSach(ref);
        setMuc(undefined);
        return;
      }
      await kho.doiTrangThaiDoc(ref, tt);
      setMuc(await kho.layMotMucGiaSach(ref));
    },
    [muc, ref],
  );

  const doiGia = useCallback(
    async (giaId: string) => {
      const moi = datGia(
        muc,
        ref,
        giaId,
        !muc?.giaIds.includes(giaId),
        Date.now(),
      );
      await kho.luuMucGiaSach(moi);
      setMuc(moi);
    },
    [muc, ref],
  );

  const chamDiem = useCallback(
    async (diem: number) => {
      const moi = datDiem(muc, ref, diem, Date.now());
      await kho.luuMucGiaSach(moi);
      setMuc(moi);
    },
    [muc, ref],
  );

  const luuGhiChep = useCallback(async (gc: GhiChep) => {
    await kho.themGhiChep(gc);
    setGhiChep((truoc) => [gc, ...truoc]);
  }, []);

  const xoaGhiChep = useCallback(async (id: string) => {
    const chac = window.confirm("Xoá ghi chép này? Không hoàn tác được.");
    if (!chac) return;
    await kho.xoaGhiChep(id);
    setGhiChep((truoc) => truoc.filter((g) => g.id !== id));
  }, []);

  const doiSachDeDoi = useCallback(async () => {
    if (!toi) return;
    const dang = toi.sachDeDoi.includes(ref);
    const moi: NguoiDung = {
      ...toi,
      sachDeDoi: dang
        ? toi.sachDeDoi.filter((r) => r !== ref)
        : [...toi.sachDeDoi, ref],
    };
    await kho.luuNguoiDung(moi);
    setToi(moi);
  }, [toi, ref]);

  const doiThich = useCallback(async (baiId: string) => {
    await kho.doiThichBaiDang(baiId);
    setBaiDang((truoc) =>
      truoc.map((b) =>
        b.id === baiId
          ? {
              ...b,
              daThich: !b.daThich,
              thich: Math.max(0, b.thich + (b.daThich ? -1 : 1)),
            }
          : b,
      ),
    );
  }, []);

  if (sach === undefined) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
      </div>
    );
  }

  if (sach === null) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="mb-2 text-2xl font-bold">Không tìm thấy sách</h1>
        <p className="mb-6" style={{ color: "var(--chu-mo)" }}>
          Cuốn này không có trong danh mục dựng sẵn.
        </p>
        <Link href="/kham-pha" style={{ color: "var(--nhan)" }}>
          Về trang khám phá
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8 flex flex-col gap-6 sm:flex-row">
        <div
          className="w-36 shrink-0 overflow-hidden rounded-lg shadow-sm ring-1"
          style={{
            aspectRatio: "2 / 3",
            ["--tw-ring-color" as string]: "var(--vien)",
          }}
        >
          <BiaSach title={sach.title} author={sach.author} />
        </div>

        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{sach.title}</h1>
          <p className="mt-1" style={{ color: "var(--chu-mo)" }}>
            {sach.author}
          </p>

          <p className="mt-2 text-sm" style={{ color: "var(--chu-mo)" }}>
            {[
              sach.diemTb ? `${sach.diemTb.toFixed(1)}★` : null,
              sach.luotDanhGia ? `${sach.luotDanhGia} lượt đánh giá` : null,
              sach.nxb,
              sach.nam ? String(sach.nam) : null,
              sach.soTrang ? `${sach.soTrang} trang` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {TRANG_THAI.map((t) => (
              <button
                key={t.ma}
                type="button"
                onClick={() => void doiTrangThai(t.ma)}
                aria-pressed={muc?.trangThai === t.ma}
                className="min-h-[44px] rounded-xl border px-4 text-sm font-medium"
                style={{
                  borderColor:
                    muc?.trangThai === t.ma ? "var(--nhan)" : "var(--vien)",
                  background:
                    muc?.trangThai === t.ma
                      ? "var(--nhan-mo)"
                      : "var(--nen-noi)",
                }}
              >
                {t.bieuTuong} {t.nhan}
              </button>
            ))}
          </div>

          {muc && (
            <p className="mt-2 text-xs" style={{ color: "var(--chu-mo)" }}>
              Bấm lại nút đang bật để bỏ cuốn này khỏi giá sách.
            </p>
          )}

          <div className="mt-4">
            <p className="mb-1 text-sm font-medium">Bạn chấm mấy sao?</p>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => void chamDiem(n)}
                  aria-label={`Chấm ${n} sao`}
                  className="min-h-[44px] min-w-[36px] text-xl"
                  style={{
                    color:
                      (muc?.diem ?? 0) >= n ? "var(--nhan)" : "var(--chu-mo)",
                  }}
                >
                  {(muc?.diem ?? 0) >= n ? "★" : "☆"}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void doiSachDeDoi()}
            aria-pressed={toi?.sachDeDoi.includes(ref) ?? false}
            className="mt-4 min-h-[44px] rounded-xl border px-4 text-sm font-medium"
            style={{
              borderColor: toi?.sachDeDoi.includes(ref)
                ? "var(--nhan)"
                : "var(--vien)",
              background: toi?.sachDeDoi.includes(ref)
                ? "var(--nhan-mo)"
                : "var(--nen-noi)",
            }}
          >
            {toi?.sachDeDoi.includes(ref)
              ? "💛 Sách để đời"
              : "🤍 Đánh dấu sách để đời"}
          </button>
        </div>
      </div>

      {sach.moTa && (
        <section className="mb-8">
          <h2 className="mb-2 text-lg font-semibold">Nội dung</h2>
          <p className="whitespace-pre-line">{sach.moTa}</p>
        </section>
      )}

      <section className="mb-8">
        <div className="flex flex-wrap gap-2">
          {sach.theLoai.map((t) => (
            <Chip key={t} nhan={tenTheLoai(t)} />
          ))}
          {sach.tamTrang.map((t) => (
            <Chip key={t} nhan={tenTamTrang(t)} />
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-2 text-lg font-semibold">Giá sách của bạn</h2>
        {gia.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--chu-mo)" }}>
            Bạn chưa tạo giá nào.{" "}
            <Link href="/gia-sach" style={{ color: "var(--nhan)" }}>
              Tạo giá đầu tiên
            </Link>
            .
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {gia.map((g) => (
              <Chip
                key={g.id}
                nhan={`${g.bieuTuong} ${g.ten}`}
                chon={muc?.giaIds.includes(g.id)}
                onClick={() => void doiGia(g.id)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="mb-8">
        <h2 className="mb-1 text-lg font-semibold">Ghi chép của bạn</h2>
        <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
          Chép lại một câu, viết cảm nhận dài, hoặc gói gọn trong một dòng. Mặc
          định là riêng tư.
        </p>

        <FormGhiChep sachRef={ref} onLuu={luuGhiChep} />

        {ghiChep.length > 0 && (
          <ul className="mt-4 flex flex-col gap-3">
            {ghiChep.map((g) => (
              <li key={g.id}>
                <TheGhiChep
                  tenTacGia="Bạn"
                  kieu={g.kieu}
                  noiDung={g.noiDung}
                  createdAt={g.createdAt}
                  thich={g.thich}
                  phuChu={[
                    g.trang ? `trang ${g.trang}` : null,
                    g.riengTu ? "🔒 chỉ mình tôi" : "🌏 công khai",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  hanhDong={
                    <button type="button" onClick={() => void xoaGhiChep(g.id)}>
                      Xoá
                    </button>
                  }
                />
              </li>
            ))}
          </ul>
        )}

        {ghiChep.length > 0 && (
          <p className="mt-3 text-sm">
            <Link href="/toi/ghi-chep" style={{ color: "var(--nhan)" }}>
              Xem tất cả ghi chép của bạn
            </Link>
          </p>
        )}
      </section>

      {docChung.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-1 text-lg font-semibold">Ai cũng đang đọc cuốn này</h2>
          <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
            Những người đọc mẫu có cuốn này trên giá của họ.
          </p>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
            {docChung.map((n) => (
              <li key={n.id}>
                <Link href={`/nguoi-dung/${n.id}`} style={{ color: "var(--nhan)" }}>
                  {n.ten}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mb-8">
        <h2 className="mb-1 text-lg font-semibold">Cảm nhận của mọi người</h2>
        <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
          Người dùng và bài đăng trong phần cộng đồng là dữ liệu mẫu do ứng dụng
          tự tạo, không phải người thật.
        </p>

        {baiDang.length === 0 ? (
          <p style={{ color: "var(--chu-mo)" }}>
            Chưa có ai viết gì về cuốn này.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {baiDang.map((b) => (
              <li key={b.id}>
                <TheGhiChep
                  tenTacGia={nguoi.get(b.tacGiaId)?.ten ?? "Người đọc"}
                  tacGiaId={b.tacGiaId}
                  kieu={b.kieu}
                  noiDung={b.noiDung}
                  createdAt={b.createdAt}
                  thich={b.thich}
                  daThich={b.daThich}
                  onThich={() => void doiThich(b.id)}
                  soBinhLuan={b.binhLuan.length}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-sm" style={{ color: "var(--chu-mo)" }}>
        Danh mục dựng sẵn chỉ có thông tin sách, không kèm file để đọc. Muốn đọc
        ngay trong GroBok thì{" "}
        <Link href="/thu-vien" style={{ color: "var(--nhan)" }}>
          tải file EPUB hoặc PDF của bạn lên
        </Link>
        .
      </p>
    </div>
  );
}
