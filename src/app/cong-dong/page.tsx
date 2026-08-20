"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/chung/Avatar";
import { Chip } from "@/components/chung/Chip";
import { DaiNgan } from "@/components/chung/DaiNgan";
import { NhanTrangThai } from "@/components/chung/NhanTrangThai";
import { NutTheoDoi } from "@/components/chung/NutTheoDoi";
import { ThanhTienDo } from "@/components/chung/ThanhTienDo";
import { TheGhiChep } from "@/components/chung/TheGhiChep";
import { TieuDeMuc } from "@/components/chung/TieuDeMuc";
import { HeaderApp } from "@/components/khung/HeaderApp";
import { KHUNG_TRANG } from "@/components/khung/khungTrang";
import { useSettings } from "@/hooks/useSettings";
import {
  TOI,
  type BaiDang,
  type BinhLuan,
  type CauLacBo,
  type GhiChep,
  type MucGiaSach,
  type NguoiDung,
  type ReadingSession,
  type SachRef,
  type ThachThuc,
} from "@/lib/db";
import { tronBangTin } from "@/lib/ghiChep";
import { chuyenSac } from "@/lib/mauNen";
import { nguoiHopGu } from "@/lib/nguoiCungGu";
import { kho } from "@/lib/repo";
import { taiNhieuSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";
import { ngayDiaPhuong } from "@/lib/stats";
import {
  nhanMucTieu,
  ngayConLai,
  ngayGon,
  sapThachThuc,
  tienDoThachThuc,
  trangThaiThachThuc,
} from "@/lib/thachThuc";
import { moTaThoiGian } from "@/lib/thoiGian";

type Loc = "tat-ca" | "theo-doi" | "cua-toi";

export default function TrangCongDong() {
  const { caiDat } = useSettings();
  const [baiDang, setBaiDang] = useState<BaiDang[]>([]);
  const [ghiChep, setGhiChep] = useState<GhiChep[]>([]);
  const [nguoi, setNguoi] = useState<NguoiDung[]>([]);
  const [sach, setSach] = useState<Map<string, SachHienThi>>(new Map());
  const [sachToi, setSachToi] = useState<SachRef[]>([]);
  const [dangTheoDoi, setDangTheoDoi] = useState<string[]>([]);
  const [thachThuc, setThachThuc] = useState<ThachThuc[]>([]);
  const [phien, setPhien] = useState<ReadingSession[]>([]);
  const [mucGiaSach, setMucGiaSach] = useState<MucGiaSach[]>([]);
  const [clb, setClb] = useState<CauLacBo[]>([]);
  const [hoatDongClb, setHoatDongClb] = useState<Map<string, number>>(
    new Map(),
  );
  const [loc, setLoc] = useState<Loc>("tat-ca");
  const [moBinhLuan, setMoBinhLuan] = useState<string | null>(null);
  const [dangNap, setDangNap] = useState(true);

  const napLai = useCallback(async () => {
    // Bảng tin đọc cả bài đăng mẫu lẫn ghi chép của người dùng, nên phải đợi
    // dữ liệu mẫu nạp xong mới đọc, nếu không lần mở đầu tiên sẽ trống.
    await napDuLieuMau();
    const [bd, gc, nd, muc, td, tt, p, cl] = await Promise.all([
      kho.layBaiDang(),
      kho.layGhiChep(),
      kho.layTatCaNguoiDung(),
      kho.layMucGiaSach(),
      kho.layDangTheoDoi(TOI),
      kho.layThachThuc(),
      kho.layPhienDoc(),
      kho.layCauLacBo(),
    ]);
    setBaiDang(bd);
    setGhiChep(gc);
    setNguoi(nd);
    setSachToi(muc.map((m) => m.id));
    setMucGiaSach(muc);
    setDangTheoDoi(td);
    setThachThuc(tt);
    setPhien(p);
    setClb(cl);
    setSach(
      await taiNhieuSach([
        ...bd.map((b) => b.sachRef).filter((r): r is string => Boolean(r)),
        ...gc.map((g) => g.sachRef),
      ]),
    );

    // Dòng "… trước" dưới mỗi ô nhóm lấy từ bài mới nhất trong chính nhóm đó.
    // Chỉ hỏi cho nhóm mình đã vào nên hàng này không bao giờ dài.
    const cuaToi = cl.filter((c) => c.thanhVienIds.includes(TOI));
    const moc = await Promise.all(
      cuaToi.map(async (c) => {
        const bai = await kho.layBaiDangCuaClb(c.id);
        return [c.id, bai[0]?.createdAt ?? 0] as const;
      }),
    );
    setHoatDongClb(new Map(moc.filter(([, t]) => t > 0)));
    setDangNap(false);
  }, []);

  useEffect(() => {
    void napLai();
  }, [napLai]);

  const bangNguoi = useMemo(
    () => new Map(nguoi.map((n) => [n.id, n])),
    [nguoi],
  );

  const clbToi = useMemo(
    () => clb.filter((c) => c.thanhVienIds.includes(TOI)),
    [clb],
  );

  // Bài xin gợi ý có khối riêng ngay trên bảng tin, giữ lại trong dòng thời
  // gian nữa thì cùng một câu hỏi hiện hai lần.
  const hoiSach = useMemo(
    () => baiDang.filter((b) => b.kieu === "hoi-sach").slice(0, 5),
    [baiDang],
  );

  const bangTin = useMemo(() => {
    const theo = new Set(dangTheoDoi);
    const khongHoi = baiDang.filter((b) => b.kieu !== "hoi-sach");
    const bai =
      loc === "cua-toi"
        ? []
        : loc === "theo-doi"
          ? khongHoi.filter((b) => theo.has(b.tacGiaId))
          : khongHoi;
    // Ghi chép của mình không thuộc về ai mình theo dõi, nên tab "Đang theo dõi"
    // chỉ còn bài của người khác.
    const gc = loc === "theo-doi" ? [] : ghiChep;
    return tronBangTin(bai, gc);
  }, [baiDang, ghiChep, loc, dangTheoDoi]);

  const hopGu = useMemo(
    () =>
      nguoiHopGu(
        { sach: sachToi, soThich: caiDat.interests },
        nguoi,
        { boQua: [TOI, ...dangTheoDoi], soLuong: 6 },
      ),
    [sachToi, caiDat.interests, nguoi, dangTheoDoi],
  );

  const tenToi = bangNguoi.get(TOI)?.ten ?? "Bạn";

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

  async function guiBinhLuan(baiId: string, noiDung: string) {
    const bl: BinhLuan = {
      id: `bl-${Date.now()}`,
      tacGiaId: TOI,
      noiDung,
      createdAt: Date.now(),
    };
    await kho.themBinhLuan(baiId, bl);
    setBaiDang((truoc) =>
      truoc.map((b) =>
        b.id === baiId ? { ...b, binhLuan: [...b.binhLuan, bl] } : b,
      ),
    );
  }

  async function doiTheoDoi(id: string) {
    const dang = dangTheoDoi.includes(id);
    await kho.datTheoDoi(TOI, id, !dang);
    setDangTheoDoi((truoc) =>
      dang ? truoc.filter((x) => x !== id) : [...truoc, id],
    );
  }

  return (
    <>
      <HeaderApp
        tieuDe="Cộng đồng"
        hanhDong={
          <Link
            href="/viet"
            aria-label="Viết bài mới"
            className="flex h-11 w-11 items-center justify-center"
          >
            <IconThem />
          </Link>
        }
      />

      <div className={KHUNG_TRANG}>
        <p className="py-3 text-[13px]" style={{ color: "var(--chu-mo)" }}>
          Người đọc, câu lạc bộ và bài đăng ở đây là dữ liệu mẫu do ứng dụng tự
          tạo, không phải người thật. Ghi chép bạn để công khai sẽ nằm chung
          dòng thời gian này.
        </p>

        <DaiNgan />

        <section className="py-4">
          <TieuDeMuc
            tieuDe="Câu lạc bộ của tôi"
            hrefTatCa="/cong-dong/clb"
            nhanTatCa="Tất cả nhóm"
          />
          {clbToi.length === 0 ? (
            <p className="text-[15px]" style={{ color: "var(--chu-mo)" }}>
              Bạn chưa vào nhóm nào.{" "}
              <Link href="/cong-dong/clb" style={{ color: "var(--nhan)" }}>
                Xem câu lạc bộ đang mở
              </Link>
              .
            </p>
          ) : (
            <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
              {clbToi.map((c) => (
                <li key={c.id} className="w-28 shrink-0 snap-start">
                  <Link href={`/cong-dong/clb/${c.id}`} className="block">
                    {/* Nhóm chưa có ảnh bìa thật; dải màu sinh từ tên để mỗi ô
                        một vẻ, thay vì một hàng ô xám giống hệt nhau. */}
                    <span
                      className="flex h-28 w-28 items-end rounded-2xl p-2 text-2xl"
                      style={{ background: chuyenSac(c.ten) }}
                      aria-hidden
                    >
                      📚
                    </span>
                    <span className="mt-2 line-clamp-2 block text-[13px] leading-snug font-semibold">
                      {c.ten}
                    </span>
                    <span
                      className="mt-0.5 block text-[12px]"
                      style={{ color: "var(--nhan)" }}
                    >
                      {hoatDongClb.has(c.id)
                        ? moTaThoiGian(hoatDongClb.get(c.id) as number)
                        : `${c.thanhVienIds.length} thành viên`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {hoiSach.length > 0 && (
          <>
            <DaiNgan />
            <section className="py-4">
              <TieuDeMuc
                tieuDe="Xin gợi ý sách"
                moTa="Ai đang cần người chỉ cho một cuốn."
                phai={
                  <Link
                    href="/viet?kieu=hoi-sach"
                    className="inline-flex min-h-11 shrink-0 items-center text-[13px] font-semibold"
                    style={{ color: "var(--nhan)" }}
                  >
                    Hỏi một câu
                  </Link>
                }
              />
              <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
                {hoiSach.map((b) => {
                  const nd = bangNguoi.get(b.tacGiaId);
                  return (
                    <li key={b.id} className="w-[280px] shrink-0 snap-start">
                      <Link
                        href={`/nguoi-dung/${b.tacGiaId}`}
                        className="flex h-full flex-col rounded-2xl p-4"
                        style={{ background: "var(--nen-phu)" }}
                      >
                        <span className="flex items-center gap-2">
                          <Avatar ten={nd?.ten ?? "Người đọc"} co={32} />
                          <span className="min-w-0">
                            <span className="block truncate text-[14px] font-semibold">
                              {nd?.ten ?? "Người đọc"}
                            </span>
                            <span
                              className="block truncate text-[12px]"
                              style={{ color: "var(--chu-mo)" }}
                            >
                              @{b.tacGiaId}
                            </span>
                          </span>
                        </span>
                        <span className="mt-2 line-clamp-3 text-[14px] leading-snug">
                          {b.noiDung}
                        </span>
                        <span
                          className="mt-auto pt-2 text-[12px]"
                          style={{ color: "var(--chu-mo)" }}
                        >
                          {moTaThoiGian(b.createdAt)} · {b.binhLuan.length} trả
                          lời
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          </>
        )}

        <DanhSachThachThuc
          ds={thachThuc}
          phien={phien}
          muc={mucGiaSach}
          tenNguoi={(id) => bangNguoi.get(id)?.ten ?? "Người đọc"}
        />

        {hopGu.length > 0 && (
          <>
            <DaiNgan />
            <section className="py-4">
              <TieuDeMuc
                tieuDe="Có thể bạn hợp gu"
                moTa="Xếp theo số sách và thể loại trùng với giá sách của bạn."
              />
              <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
                {hopGu.map((g) => (
                  <li
                    key={g.nguoi.id}
                    className="flex w-[150px] shrink-0 snap-start flex-col items-center rounded-2xl p-4"
                    style={{ background: "var(--nen-phu)" }}
                  >
                    <Link
                      href={`/nguoi-dung/${g.nguoi.id}`}
                      className="flex flex-col items-center"
                    >
                      <Avatar ten={g.nguoi.ten} co={56} />
                      <span className="mt-2 line-clamp-1 text-[14px] font-semibold">
                        {g.nguoi.ten}
                      </span>
                      <span
                        className="mt-0.5 line-clamp-2 text-center text-[12px]"
                        style={{ color: "var(--chu-mo)" }}
                      >
                        {g.sachChung.length > 0
                          ? `${g.sachChung.length} cuốn chung`
                          : `cùng thích ${g.soThichChung.length} thể loại`}
                      </span>
                    </Link>
                    <span className="mt-3">
                      <NutTheoDoi
                        theoDoi={dangTheoDoi.includes(g.nguoi.id)}
                        onClick={() => void doiTheoDoi(g.nguoi.id)}
                        co="nho"
                      />
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}

        <DaiNgan />

        <section className="pt-4">
          <TieuDeMuc tieuDe="Bảng tin" />

          <div className="mb-3 flex flex-wrap gap-2">
            <Chip
              nhan="Tất cả"
              chon={loc === "tat-ca"}
              onClick={() => setLoc("tat-ca")}
            />
            <Chip
              nhan="Đang theo dõi"
              chon={loc === "theo-doi"}
              onClick={() => setLoc("theo-doi")}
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
              {loc === "cua-toi" ? (
                <>
                  Bạn chưa có ghi chép công khai nào.{" "}
                  <Link href="/toi/ghi-chep" style={{ color: "var(--nhan)" }}>
                    Mở ghi chép của bạn
                  </Link>{" "}
                  rồi chuyển một ghi chép sang công khai.
                </>
              ) : (
                "Bạn chưa theo dõi ai, hoặc những người đang theo dõi chưa đăng gì."
              )}
            </p>
          ) : (
            <ul>
              {bangTin.map((m, i) => {
                const s = m.sachRef ? sach.get(m.sachRef) : undefined;
                const bai =
                  m.nguon === "bai-dang"
                    ? baiDang.find((b) => b.id === m.id)
                    : undefined;
                const dangMo = moBinhLuan === `${m.nguon}-${m.id}`;

                return (
                  <li key={`${m.nguon}-${m.id}`}>
                    {i > 0 && <DaiNgan day={1} />}
                    <TheGhiChep
                      kieuThe="bang-tin"
                      tenTacGia={
                        m.tacGiaId
                          ? (bangNguoi.get(m.tacGiaId)?.ten ?? "Người đọc")
                          : tenToi
                      }
                      tacGiaId={m.tacGiaId}
                      kieu={m.kieu}
                      noiDung={m.noiDung}
                      createdAt={m.createdAt}
                      thich={m.thich}
                      daThich={m.daThich}
                      sachNhung={s}
                      diem={m.diem}
                      anhIds={m.anhIds}
                      phuChu={
                        m.nguon === "ghi-chep" ? "ghi chép của bạn" : undefined
                      }
                      soBinhLuan={bai ? bai.binhLuan.length : undefined}
                      onBinhLuan={
                        bai
                          ? () =>
                              setMoBinhLuan(
                                dangMo ? null : `${m.nguon}-${m.id}`,
                              )
                          : undefined
                      }
                      onThich={bai ? () => void doiThich(m.id) : undefined}
                      duoi={
                        bai && dangMo ? (
                          <LuongBinhLuan
                            binhLuan={bai.binhLuan}
                            tenCua={(id) =>
                              id === TOI
                                ? tenToi
                                : (bangNguoi.get(id)?.ten ?? "Người đọc")
                            }
                            onGui={(chu) => void guiBinhLuan(bai.id, chu)}
                          />
                        ) : undefined
                      }
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

/** Luồng bình luận của một bài đăng, mở ra ngay dưới thẻ. */
function LuongBinhLuan({
  binhLuan,
  tenCua,
  onGui,
}: {
  binhLuan: BinhLuan[];
  tenCua: (id: string) => string;
  onGui: (noiDung: string) => void;
}) {
  const [chu, setChu] = useState("");

  function gui() {
    const noiDung = chu.trim();
    if (!noiDung) return;
    onGui(noiDung);
    setChu("");
  }

  return (
    <div className="mt-3 pt-3" style={{ borderTop: "1px solid var(--vien)" }}>
      {binhLuan.length === 0 ? (
        <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
          Chưa có bình luận nào.
        </p>
      ) : (
        <ul className="mb-3 flex flex-col gap-2">
          {binhLuan.map((bl) => (
            <li key={bl.id} className="text-sm">
              <span className="font-medium">{tenCua(bl.tacGiaId)}</span>{" "}
              <span style={{ color: "var(--chu-mo)" }}>
                {moTaThoiGian(bl.createdAt)}
              </span>
              <p className="whitespace-pre-line">{bl.noiDung}</p>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <input
          value={chu}
          onChange={(e) => setChu(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") gui();
          }}
          aria-label="Viết bình luận"
          placeholder="Viết bình luận…"
          className="min-h-[44px] flex-1 rounded-xl px-3 text-sm"
          style={{ background: "var(--nen-phu)", color: "var(--chu)" }}
        />
        <button
          type="button"
          onClick={gui}
          className="min-h-[44px] rounded-xl px-4 text-sm font-semibold"
          style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
        >
          Gửi
        </button>
      </div>
    </div>
  );
}

/** Danh sách thử thách xếp dọc: ảnh bên trái, tên và dòng meta bên phải. */
function DanhSachThachThuc({
  ds,
  phien,
  muc,
  tenNguoi,
}: {
  ds: ThachThuc[];
  phien: ReadingSession[];
  muc: MucGiaSach[];
  tenNguoi: (id: string) => string;
}) {
  const homNay = ngayDiaPhuong();
  const daSap = sapThachThuc(ds, homNay).filter(
    (t) => trangThaiThachThuc(t, homNay) !== "da-dong",
  );
  if (daSap.length === 0) return null;

  return (
    <>
      <DaiNgan />
      <section className="py-4">
        <TieuDeMuc
          tieuDe="Thử thách"
          moTa="Tham gia rồi thì tiến độ tự tính từ đồng hồ đọc của bạn."
          hrefTatCa="/cong-dong/thach-thuc"
        />
        <ul className="flex flex-col gap-4">
          {daSap.slice(0, 4).map((tt) => {
            const trangThai = trangThaiThachThuc(tt, homNay);
            const daVao = tt.thanhVienIds.includes(TOI);
            const tienDo = tienDoThachThuc(tt, phien, muc);
            const nguoiTao = tenNguoi(tt.nguoiTaoId);

            return (
              <li key={tt.id}>
                <Link
                  href={`/cong-dong/thach-thuc/${tt.id}`}
                  className="flex gap-3"
                >
                  <span
                    className="flex h-[100px] w-[138px] shrink-0 items-end rounded-xl p-2 text-2xl"
                    style={{ background: chuyenSac(tt.ten) }}
                    aria-hidden
                  >
                    🎯
                  </span>

                  <span className="min-w-0 flex-1">
                    <NhanTrangThai trangThai={trangThai} />
                    <span className="mt-1 line-clamp-2 block text-[15px] leading-snug font-semibold">
                      {tt.ten}
                    </span>
                    <span
                      className="mt-0.5 block text-[13px]"
                      style={{ color: "var(--chu-mo)" }}
                    >
                      {trangThai === "sap-mo"
                        ? `mở ${ngayGon(tt.batDau)}`
                        : `còn ${ngayConLai(tt, homNay)} ngày`}{" "}
                      · {nhanMucTieu(tt)} · {tt.thanhVienIds.length} người
                    </span>

                    {daVao ? (
                      <span className="mt-2 block">
                        <ThanhTienDo
                          tiLe={tienDo.tiLe}
                          nhan={`${tienDo.daDat}/${tienDo.mucTieu} ${
                            tt.loaiMucTieu === "so-phut" ? "phút" : "cuốn"
                          }`}
                          xong={tienDo.xong}
                          day={4}
                        />
                      </span>
                    ) : (
                      <span className="mt-1 flex items-center gap-1.5">
                        <Avatar ten={nguoiTao} co={20} />
                        <span
                          className="truncate text-[12px]"
                          style={{ color: "var(--chu-mo)" }}
                        >
                          {nguoiTao} lập
                        </span>
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

function IconThem() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
