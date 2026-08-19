"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Chip } from "@/components/chung/Chip";
import { HangNgang } from "@/components/chung/HangNgang";
import { NhanTrangThai } from "@/components/chung/NhanTrangThai";
import { TheGhiChep } from "@/components/chung/TheGhiChep";
import { ThanhTienDo } from "@/components/chung/ThanhTienDo";
import { useSettings } from "@/hooks/useSettings";
import {
  TOI,
  type BaiDang,
  type BinhLuan,
  type GhiChep,
  type MucGiaSach,
  type NguoiDung,
  type ReadingSession,
  type SachRef,
  type ThachThuc,
} from "@/lib/db";
import { tronBangTin } from "@/lib/ghiChep";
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
  const [loc, setLoc] = useState<Loc>("tat-ca");
  const [moBinhLuan, setMoBinhLuan] = useState<string | null>(null);
  const [dangNap, setDangNap] = useState(true);

  const napLai = useCallback(async () => {
    // Bảng tin đọc cả bài đăng mẫu lẫn ghi chép của người dùng, nên phải đợi
    // dữ liệu mẫu nạp xong mới đọc, nếu không lần mở đầu tiên sẽ trống.
    await napDuLieuMau();
    const [bd, gc, nd, muc, td, tt, p] = await Promise.all([
      kho.layBaiDang(),
      kho.layGhiChep(),
      kho.layTatCaNguoiDung(),
      kho.layMucGiaSach(),
      kho.layDangTheoDoi(TOI),
      kho.layThachThuc(),
      kho.layPhienDoc(),
    ]);
    setBaiDang(bd);
    setGhiChep(gc);
    setNguoi(nd);
    setSachToi(muc.map((m) => m.id));
    setMucGiaSach(muc);
    setDangTheoDoi(td);
    setThachThuc(tt);
    setPhien(p);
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

  const bangNguoi = useMemo(
    () => new Map(nguoi.map((n) => [n.id, n])),
    [nguoi],
  );

  // Bài xin gợi ý có khối riêng ngay trên bảng tin, giữ lại trong dòng thời
  // gian nữa thì cùng một câu hỏi hiện hai lần.
  const hoiSach = useMemo(
    () => baiDang.filter((b) => b.kieu === "hoi-sach").slice(0, 3),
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
        { boQua: [TOI, ...dangTheoDoi], soLuong: 3 },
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
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight">Cộng đồng</h1>
        <Link
          href="/cong-dong/clb"
          className="inline-flex min-h-11 items-center"
          style={{ color: "var(--nhan)" }}
        >
          Câu lạc bộ đọc sách
        </Link>
      </div>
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

      <KhoiThachThuc ds={thachThuc} phien={phien} muc={mucGiaSach} />

      {hoiSach.length > 0 && (
        <section
          className="mb-6 rounded-xl border p-4"
          style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
        >
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">Xin gợi ý sách</h2>
            <Link
              href="/viet?kieu=hoi-sach"
              className="inline-flex min-h-11 items-center text-sm"
              style={{ color: "var(--nhan)" }}
            >
              Hỏi một câu
            </Link>
          </div>
          <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
            Ai đang cần người chỉ cho một cuốn.
          </p>
          <ul className="flex flex-col gap-3">
            {hoiSach.map((b) => (
              <li key={b.id} className="text-sm">
                <span className="font-medium">
                  {bangNguoi.get(b.tacGiaId)?.ten ?? "Người đọc"}
                </span>{" "}
                <span style={{ color: "var(--chu-mo)" }}>
                  {moTaThoiGian(b.createdAt)} · {b.binhLuan.length} trả lời
                </span>
                <p className="line-clamp-2">{b.noiDung}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {hopGu.length > 0 && (
        <section
          className="mb-6 rounded-xl border p-4"
          style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
        >
          <h2 className="mb-1 font-semibold">Có thể bạn hợp gu</h2>
          <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
            Xếp theo số sách và thể loại trùng với giá sách của bạn.
          </p>
          <ul className="flex flex-col gap-3">
            {hopGu.map((g) => (
              <li key={g.nguoi.id} className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/nguoi-dung/${g.nguoi.id}`}
                  className="font-medium"
                >
                  {g.nguoi.ten}
                </Link>
                <span className="text-sm" style={{ color: "var(--chu-mo)" }}>
                  {g.sachChung.length > 0
                    ? `${g.sachChung.length} cuốn chung`
                    : `cùng thích ${g.soThichChung.length} thể loại`}
                </span>
                <button
                  type="button"
                  onClick={() => void doiTheoDoi(g.nguoi.id)}
                  className="ml-auto min-h-[36px] rounded-lg px-3 text-sm font-medium"
                  style={{ background: "var(--nhan)", color: "#fff" }}
                >
                  Theo dõi
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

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
        <ul className="flex flex-col gap-3">
          {bangTin.map((m) => {
            const s = m.sachRef ? sach.get(m.sachRef) : undefined;
            const bai =
              m.nguon === "bai-dang"
                ? baiDang.find((b) => b.id === m.id)
                : undefined;
            const dangMo = moBinhLuan === `${m.nguon}-${m.id}`;

            return (
              <li key={`${m.nguon}-${m.id}`}>
                <TheGhiChep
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
                  phuChu={m.nguon === "ghi-chep" ? "ghi chép của bạn" : undefined}
                  soBinhLuan={bai ? bai.binhLuan.length : undefined}
                  onBinhLuan={
                    bai
                      ? () =>
                          setMoBinhLuan(dangMo ? null : `${m.nguon}-${m.id}`)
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
    </div>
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
    <div
      className="mt-3 border-t pt-3"
      style={{ borderColor: "var(--vien)" }}
    >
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
          className="min-h-[44px] flex-1 rounded-lg border px-3 text-sm"
          style={{
            borderColor: "var(--vien)",
            background: "var(--nen-phu)",
            color: "var(--chu)",
          }}
        />
        <button
          type="button"
          onClick={gui}
          className="min-h-[44px] rounded-lg px-4 text-sm font-medium"
          style={{ background: "var(--nhan)", color: "#fff" }}
        >
          Gửi
        </button>
      </div>
    </div>
  );
}

/** Hàng thử thách cuộn ngang, xếp cái đang chạy lên trước. */
function KhoiThachThuc({
  ds,
  phien,
  muc,
}: {
  ds: ThachThuc[];
  phien: ReadingSession[];
  muc: MucGiaSach[];
}) {
  const homNay = ngayDiaPhuong();
  const daSap = sapThachThuc(ds, homNay).filter(
    (t) => trangThaiThachThuc(t, homNay) !== "da-dong",
  );
  if (daSap.length === 0) return null;

  return (
    <HangNgang
      tieuDe="Thử thách đọc"
      moTa="Tham gia rồi thì tiến độ tự tính từ đồng hồ đọc của bạn."
      hrefTatCa="/cong-dong/thach-thuc"
    >
      {daSap.map((tt) => {
        const trangThai = trangThaiThachThuc(tt, homNay);
        const daVao = tt.thanhVienIds.includes(TOI);
        const tienDo = tienDoThachThuc(tt, phien, muc);

        return (
          <li key={tt.id} className="w-64 shrink-0 snap-start">
            <Link
              href={`/cong-dong/thach-thuc/${tt.id}`}
              className="flex h-full flex-col rounded-xl border p-3"
              style={{
                borderColor: "var(--vien)",
                background: "var(--nen-noi)",
              }}
            >
              <NhanTrangThai trangThai={trangThai} />
              <p className="mt-2 font-semibold">{tt.ten}</p>
              <p className="mb-2 text-xs" style={{ color: "var(--chu-mo)" }}>
                {nhanMucTieu(tt)} · {tt.thanhVienIds.length} người ·{" "}
                {trangThai === "sap-mo"
                  ? `mở ${ngayGon(tt.batDau)}`
                  : `còn ${ngayConLai(tt, homNay)} ngày`}
              </p>
              <div className="mt-auto">
                {daVao ? (
                  <ThanhTienDo
                    tiLe={tienDo.tiLe}
                    nhan={`${tienDo.daDat}/${tienDo.mucTieu} ${
                      tt.loaiMucTieu === "so-phut" ? "phút" : "cuốn"
                    }`}
                    xong={tienDo.xong}
                  />
                ) : (
                  <span className="text-sm" style={{ color: "var(--nhan)" }}>
                    Xem và tham gia
                  </span>
                )}
              </div>
            </Link>
          </li>
        );
      })}
    </HangNgang>
  );
}
