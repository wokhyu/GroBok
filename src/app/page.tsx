"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/chung/Avatar";
import { BiaSach } from "@/components/chung/BiaSach";
import { Chip } from "@/components/chung/Chip";
import { DaiNgan } from "@/components/chung/DaiNgan";
import { ThanhTienDo } from "@/components/chung/ThanhTienDo";
import { TheGhiChep } from "@/components/chung/TheGhiChep";
import { TheSach } from "@/components/chung/TheSach";
import { TieuDeMuc } from "@/components/chung/TieuDeMuc";
import { KHUNG_TRANG } from "@/components/khung/khungTrang";
import { THE_LOAI, bieuTuongTamTrang, tenTamTrang } from "@/data/theLoai";
import { useSettings } from "@/hooks/useSettings";
import {
  TOI,
  type BaiDang,
  type GhiChep,
  type MucGiaSach,
  type NguoiDung,
  type ReadingSession,
  type ThachThuc,
} from "@/lib/db";
import { tronBangTin } from "@/lib/ghiChep";
import { kho } from "@/lib/repo";
import { duongDanSach, taiNhieuSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";
import {
  dinhDangThoiLuong,
  gopTheoNgay,
  ngayDiaPhuong,
  tinhStreak,
} from "@/lib/stats";
import {
  nhanMucTieu,
  ngayConLai,
  sapThachThuc,
  tienDoThachThuc,
  trangThaiThachThuc,
} from "@/lib/thachThuc";
import { loiChao, sapXepDangDoc, tamTrangTheoGio } from "@/lib/trangChu";

export default function TrangChu() {
  const { caiDat, capNhat, daNap } = useSettings();

  const [muc, setMuc] = useState<MucGiaSach[]>([]);
  const [sach, setSach] = useState<Map<string, SachHienThi>>(new Map());
  const [phien, setPhien] = useState<ReadingSession[]>([]);
  const [baiDang, setBaiDang] = useState<BaiDang[]>([]);
  const [ghiChep, setGhiChep] = useState<GhiChep[]>([]);
  const [nguoi, setNguoi] = useState<Map<string, NguoiDung>>(new Map());
  const [thachThuc, setThachThuc] = useState<ThachThuc[]>([]);
  const [dangTheoDoi, setDangTheoDoi] = useState<string[]>([]);
  const [gio, setGio] = useState<number | null>(null);

  // Giờ trong ngày chỉ có ở trình duyệt. Đọc lúc render đầu thì bản dựng sẵn
  // trên máy chủ và bản chạy ở máy người dùng lệch nhau, React sẽ kêu hydrate.
  useEffect(() => setGio(new Date().getHours()), []);

  useEffect(() => {
    let huy = false;
    napDuLieuMau()
      .then(() =>
        Promise.all([
          kho.layMucGiaSach(),
          kho.layPhienDoc(),
          kho.layBaiDang(20),
          kho.layGhiChep(),
          kho.layTatCaNguoiDung(),
          kho.layThachThuc(),
          kho.layDangTheoDoi(TOI),
        ]),
      )
      .then(async ([ds, ph, bd, gc, nd, tt, td]) => {
        if (huy) return;
        setMuc(ds);
        setPhien(ph);
        setBaiDang(bd);
        setGhiChep(gc);
        setNguoi(new Map(nd.map((n) => [n.id, n])));
        setThachThuc(tt);
        setDangTheoDoi(td);
        setSach(
          await taiNhieuSach([
            ...sapXepDangDoc(ds).map((m) => m.id),
            ...bd.map((b) => b.sachRef).filter((r): r is string => Boolean(r)),
            ...gc.map((g) => g.sachRef),
            ...nd.flatMap((n) => n.sachDeDoi ?? []),
          ]),
        );
      });
    return () => {
      huy = true;
    };
  }, []);

  const dangDoc = useMemo(() => sapXepDangDoc(muc), [muc]);

  // Thử thách đang chạy mà mình đã tham gia và chưa đạt: lấy cái sắp hết hạn
  // nhất, vì đó là cái nhắc mới có ích. Đủ mục tiêu rồi thì thôi không nhắc.
  const nhacThachThuc = useMemo(() => {
    const homNay = ngayDiaPhuong();
    for (const tt of sapThachThuc(thachThuc, homNay)) {
      if (trangThaiThachThuc(tt, homNay) !== "dang-chay") continue;
      if (!tt.thanhVienIds.includes(TOI)) continue;
      const tienDo = tienDoThachThuc(tt, phien, muc);
      if (tienDo.xong) continue;
      return {
        tt,
        conLai: ngayConLai(tt, homNay),
        thieu: tienDo.mucTieu - tienDo.daDat,
        donVi: tt.loaiMucTieu === "so-phut" ? "phút" : "cuốn",
      };
    }
    return null;
  }, [thachThuc, phien, muc]);

  const soLieu = useMemo(() => {
    const theoNgay = gopTheoNgay(phien);
    const homNay = ngayDiaPhuong();
    return {
      giayHomNay: theoNgay.get(homNay) ?? 0,
      streak: tinhStreak(theoNgay, homNay),
    };
  }, [phien]);

  const bangTin = useMemo(
    () => tronBangTin(baiDang, ghiChep, 3),
    [baiDang, ghiChep],
  );

  // Hàng "Sách để đời" kiểu story: cuốn đầu tiên trong danh sách để đời của
  // mình, rồi tới của những người mình theo dõi. Ai chưa chọn cuốn nào thì
  // không có ô, khỏi bày một dãy vòng tròn trống.
  const hangDeDoi = useMemo(() => {
    const theo = [TOI, ...dangTheoDoi];
    const ds: { id: string; ten: string; ref: string; sach?: SachHienThi }[] = [];
    for (const id of theo) {
      const n = nguoi.get(id);
      const ref = n?.sachDeDoi?.[0];
      if (!n || !ref) continue;
      ds.push({ id, ten: id === TOI ? "Bạn" : n.ten, ref, sach: sach.get(ref) });
    }
    return ds;
  }, [nguoi, dangTheoDoi, sach]);

  const toiCoDeDoi = (nguoi.get(TOI)?.sachDeDoi?.length ?? 0) > 0;

  const tenToi = nguoi.get(TOI)?.ten ?? "bạn";
  const mucTieuGiay = caiDat.dailyGoalMinutes * 60;
  const tiLeMucTieu = mucTieuGiay
    ? Math.min(1, soLieu.giayHomNay / mucTieuGiay)
    : 0;

  // Chưa đọc xong cài đặt thì chưa biết đã chào lần đầu hay chưa; vẽ luôn trang
  // chủ rồi lát sau nhảy sang màn hình chào thì chớp một nhịp rất khó chịu.
  if (!daNap) {
    return (
      <div className={`${KHUNG_TRANG} py-8`}>
        <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
      </div>
    );
  }

  if (!caiDat.daOnboard) {
    return (
      <ChonSoThich
        daChon={caiDat.interests}
        onXong={(ds) => capNhat({ interests: ds, daOnboard: true })}
      />
    );
  }

  return (
    <div className={KHUNG_TRANG}>
      {/* Header chung đã mang chữ ký ứng dụng; tiêu đề này chỉ dành cho trình
          đọc màn hình, không vẽ ra để trang chủ giống ảnh mẫu. */}
      <h1 className="sr-only">Trang chủ</h1>

      <Link href="/toi" className="flex items-center gap-3 py-3">
        <Avatar ten={tenToi} co={40} />
        <span className="text-[15px]" style={{ color: "var(--chu-mo)" }}>
          {toiCoDeDoi
            ? `${loiChaoNgan(gio)}, hôm nay ${tenToi} đọc gì?`
            : "Sách để đời của bạn là cuốn nào?"}
        </span>
      </Link>

      <DaiNgan />

      <section className="py-4">
        <TieuDeMuc
          tieuDe="Sách để đời"
          moTa="Cuốn mỗi người chọn để nói thay mình."
        />
        <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
          {!toiCoDeDoi && (
            <li className="snap-start">
              <Link
                href="/kham-pha"
                className="flex h-[186px] w-[124px] shrink-0 flex-col items-center justify-center gap-2 rounded-2xl"
                style={{ background: "var(--nen-phu)" }}
              >
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-full text-2xl leading-none"
                  style={{
                    background: "var(--nhan)",
                    color: "var(--chu-nhat)",
                  }}
                >
                  +
                </span>
                <span
                  className="px-2 text-center text-[12px]"
                  style={{ color: "var(--chu-mo)" }}
                >
                  Chọn cuốn của bạn
                </span>
              </Link>
            </li>
          )}

          {hangDeDoi.map((o) => (
            <li key={o.id} className="snap-start">
              <Link
                href={o.sach ? duongDanSach(o.sach) : `/nguoi-dung/${o.id}`}
                className="relative block h-[186px] w-[124px] shrink-0 overflow-hidden rounded-2xl"
                style={{ background: "var(--nen-phu)" }}
              >
                {o.sach && (
                  <BiaSach
                    title={o.sach.title}
                    author={o.sach.author}
                    cover={o.sach.cover}
                  />
                )}
                {/* Lớp phủ tối dần xuống đáy để tên người đọc được trên mọi bìa. */}
                <span
                  className="absolute inset-x-0 bottom-0 block p-2 text-[12px] font-semibold text-white"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(0,0,0,.65), transparent)",
                  }}
                >
                  <span className="line-clamp-1">{o.ten}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <DaiNgan />

      <div className="flex items-center gap-3 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold">
            {soLieu.streak > 0
              ? `Chuỗi ${soLieu.streak} ngày`
              : "Chưa có chuỗi ngày nào"}
          </p>
          <p className="text-[13px]" style={{ color: "var(--chu-mo)" }}>
            Hôm nay {dinhDangThoiLuong(soLieu.giayHomNay)} /{" "}
            {caiDat.dailyGoalMinutes} phút
            {tiLeMucTieu >= 1 ? " · đã đạt" : ""}
          </p>
          <div className="mt-2">
            <ThanhTienDo tiLe={tiLeMucTieu} day={4} />
          </div>
        </div>
        <Link
          href="/dong-ho"
          className="flex min-h-11 shrink-0 items-center rounded-xl px-4 text-sm font-semibold"
          style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
        >
          Đồng hồ đọc
        </Link>
      </div>

      {nhacThachThuc && (
        <p className="pb-3 text-[13px]" style={{ color: "var(--chu-mo)" }}>
          Thử thách{" "}
          <Link
            href={`/cong-dong/thach-thuc/${nhacThachThuc.tt.id}`}
            style={{ color: "var(--nhan)" }}
          >
            {nhacThachThuc.tt.ten}
          </Link>{" "}
          còn {nhacThachThuc.conLai} ngày, bạn còn thiếu {nhacThachThuc.thieu}{" "}
          {nhacThachThuc.donVi} trên {nhanMucTieu(nhacThachThuc.tt)}.
        </p>
      )}

      <DaiNgan />

      <section className="py-4">
        <TieuDeMuc
          tieuDe="Đang đọc dở"
          hrefTatCa="/gia-sach"
          nhanTatCa="Giá sách"
        />

        {dangDoc.length === 0 ? (
          <p className="text-[15px]" style={{ color: "var(--chu-mo)" }}>
            Chưa có cuốn nào đang đọc.{" "}
            <Link href="/kham-pha" style={{ color: "var(--nhan)" }}>
              Tìm một cuốn để bắt đầu
            </Link>
            .
          </p>
        ) : (
          <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
            {dangDoc.map((m) => {
              const s = sach.get(m.id);
              if (!s) return null;
              return (
                <li key={m.id} className="snap-start">
                  <TheSach
                    href={duongDanSach(s)}
                    title={s.title}
                    author={s.author}
                    cover={s.cover}
                    rong={124}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="pb-4">
        <TieuDeMuc
          tieuDe="Đọc gì lúc này?"
          moTa="Gợi ý theo giờ trong ngày. Bấm một tâm trạng để xem danh sách."
        />
        <div className="flex flex-wrap gap-2">
          {(gio === null ? [] : tamTrangTheoGio(gio)).map((ma) => (
            <Link key={ma} href={`/kham-pha/tam-trang?m=${ma}`}>
              <Chip nhan={`${bieuTuongTamTrang(ma)} ${tenTamTrang(ma)}`} />
            </Link>
          ))}
        </div>
      </section>

      <DaiNgan />

      <section className="pt-4">
        <TieuDeMuc tieuDe="Mới trên cộng đồng" hrefTatCa="/cong-dong" />

        {bangTin.length === 0 ? (
          <p style={{ color: "var(--chu-mo)" }}>Bảng tin chưa có gì.</p>
        ) : (
          <ul>
            {bangTin.map((m, i) => {
              const s = m.sachRef ? sach.get(m.sachRef) : undefined;
              return (
                <li key={`${m.nguon}-${m.id}`}>
                  {i > 0 && <DaiNgan day={1} />}
                  <TheGhiChep
                    kieuThe="bang-tin"
                    tenTacGia={
                      m.tacGiaId
                        ? (nguoi.get(m.tacGiaId)?.ten ?? "Người đọc")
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
                    soBinhLuan={
                      m.nguon === "bai-dang" ? m.soBinhLuan : undefined
                    }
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

/** Lời chào ngắn cho dòng nhắc đầu trang; chưa biết giờ thì chào trung tính. */
function loiChaoNgan(gio: number | null): string {
  return gio === null ? "Chào bạn" : loiChao(gio);
}

/**
 * Màn hình chào lần đầu: chọn thể loại quan tâm.
 *
 * Chọn xong thì `interests` chảy thẳng vào `goiYSach`, nên các trang gợi ý có
 * cái để bám vào ngay từ lần mở đầu tiên thay vì chỉ xếp theo điểm trung bình.
 */
function ChonSoThich({
  daChon,
  onXong,
}: {
  daChon: string[];
  onXong: (ds: string[]) => void;
}) {
  const [chon, setChon] = useState<string[]>(daChon);

  function doi(ma: string) {
    setChon((truoc) =>
      truoc.includes(ma) ? truoc.filter((x) => x !== ma) : [...truoc, ma],
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-bold tracking-tight">
        Chào bạn tới GroBok
      </h1>
      <p className="mb-6" style={{ color: "var(--chu-mo)" }}>
        Bạn thích đọc gì? Chọn vài thể loại để phần gợi ý bám đúng gu. Đổi lại
        lúc nào cũng được ở phần cài đặt.
      </p>

      <div className="mb-8 flex flex-wrap gap-2">
        {THE_LOAI.map((t) => (
          <Chip
            key={t.ma}
            nhan={`${t.bieuTuong} ${t.nhan}`}
            chon={chon.includes(t.ma)}
            onClick={() => doi(t.ma)}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onXong(chon)}
          className="min-h-[44px] rounded-xl px-5 text-sm font-medium"
          style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
        >
          Bắt đầu đọc
        </button>
        <button
          type="button"
          onClick={() => onXong([])}
          className="min-h-[44px] rounded-xl border px-5 text-sm font-medium"
          style={{ borderColor: "var(--vien)" }}
        >
          Bỏ qua
        </button>
      </div>
    </div>
  );
}
