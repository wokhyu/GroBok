"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BiaSach } from "@/components/chung/BiaSach";
import { Chip } from "@/components/chung/Chip";
import { HangNgang } from "@/components/chung/HangNgang";
import { TheGhiChep } from "@/components/chung/TheGhiChep";
import { LUOI_SACH, TheSach } from "@/components/chung/TheSach";
import { VongMucTieu } from "@/components/stats/VongMucTieu";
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
      <div className="mx-auto max-w-5xl px-4 py-8">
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
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-1 text-2xl font-bold tracking-tight">
        {gio === null ? "Chào bạn" : loiChao(gio)}, {tenToi}.
      </h1>
      <p className="mb-6" style={{ color: "var(--chu-mo)" }}>
        {/* Một ngày chỉ được tính vào chuỗi khi đọc đủ một phút, nên vẫn phải
            nói ra số phút của hôm nay: đọc xong ba mươi giây mà trang chủ im
            như chưa có gì thì tưởng đồng hồ không ghi. */}
        {soLieu.streak > 0
          ? `Bạn đã đọc ${soLieu.streak} ngày liền. Hôm nay được ${dinhDangThoiLuong(soLieu.giayHomNay)}.`
          : soLieu.giayHomNay > 0
            ? `Hôm nay bạn đã đọc ${dinhDangThoiLuong(soLieu.giayHomNay)}. Đủ một phút là ngày hôm nay được tính vào chuỗi.`
            : "Chưa có ngày nào trong chuỗi. Đọc mười phút hôm nay là bắt đầu lại được."}
      </p>

      {nhacThachThuc && (
        <p className="mb-6 text-sm" style={{ color: "var(--chu-mo)" }}>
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

      <HangNgang
        tieuDe="Sách để đời"
        moTa="Cuốn mỗi người chọn để nói thay mình. Bấm vào để xem."
      >
        {!toiCoDeDoi && (
          <li className="w-24 shrink-0 snap-start">
            <Link
              href="/kham-pha"
              className="flex flex-col items-center gap-2 text-center"
            >
              <span
                className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed text-2xl"
                style={{ borderColor: "var(--vien)", color: "var(--chu-mo)" }}
              >
                +
              </span>
              <span className="text-xs" style={{ color: "var(--chu-mo)" }}>
                Chọn cuốn của bạn
              </span>
            </Link>
          </li>
        )}
        {hangDeDoi.map((o) => (
          <li key={o.id} className="w-24 shrink-0 snap-start">
            <Link
              href={o.sach ? duongDanSach(o.sach) : `/nguoi-dung/${o.id}`}
              className="flex flex-col items-center gap-2 text-center"
            >
              <span
                className="block h-20 w-20 overflow-hidden rounded-full"
                style={{ background: "var(--nen-phu)" }}
              >
                {o.sach && (
                  <BiaSach
                    title={o.sach.title}
                    author={o.sach.author}
                    cover={o.sach.cover}
                  />
                )}
              </span>
              <span className="line-clamp-1 text-xs" style={{ color: "var(--chu-mo)" }}>
                {o.ten}
              </span>
            </Link>
          </li>
        ))}
      </HangNgang>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <VongMucTieu
          tiLe={tiLeMucTieu}
          nhan="Mục tiêu hôm nay"
          phu={`${dinhDangThoiLuong(soLieu.giayHomNay)} / ${caiDat.dailyGoalMinutes} phút`}
        />

        <div
          className="rounded-xl border p-4"
          style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
        >
          <p className="text-sm" style={{ color: "var(--chu-mo)" }}>
            Chuỗi ngày đọc
          </p>
          <p className="text-2xl font-bold">{soLieu.streak} ngày</p>
          <Link
            href="/toi/thong-ke"
            className="text-sm"
            style={{ color: "var(--nhan)" }}
          >
            Xem thống kê
          </Link>
        </div>

        <Link
          href="/dong-ho"
          className="flex flex-col justify-center rounded-xl border p-4"
          style={{ borderColor: "var(--nhan)", background: "var(--nhan-mo)" }}
        >
          <p className="text-lg font-semibold">Đồng hồ đọc</p>
          <p className="text-sm" style={{ color: "var(--chu-mo)" }}>
            Đặt 25 phút rồi đọc liền mạch. Xong là cộng thẳng vào thống kê.
          </p>
        </Link>
      </div>

      <section className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Đang đọc dở</h2>
          <Link
            href="/gia-sach"
            className="text-sm"
            style={{ color: "var(--nhan)" }}
          >
            Giá sách
          </Link>
        </div>

        {dangDoc.length === 0 ? (
          <p style={{ color: "var(--chu-mo)" }}>
            Chưa có cuốn nào đang đọc.{" "}
            <Link href="/kham-pha" style={{ color: "var(--nhan)" }}>
              Tìm một cuốn để bắt đầu
            </Link>
            .
          </p>
        ) : (
          <ul className={LUOI_SACH}>
            {dangDoc.map((m) => {
              const s = sach.get(m.id);
              if (!s) return null;
              return (
                <li key={m.id}>
                  <TheSach
                    href={duongDanSach(s)}
                    title={s.title}
                    author={s.author}
                    cover={s.cover}
                    huyHieu="Đang đọc"
                  />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mb-8">
        <h2 className="mb-1 text-lg font-semibold">Đọc gì lúc này?</h2>
        <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
          Gợi ý theo giờ trong ngày. Bấm một tâm trạng để xem danh sách.
        </p>
        <div className="flex flex-wrap gap-2">
          {(gio === null ? [] : tamTrangTheoGio(gio)).map((ma) => (
            <Link key={ma} href={`/kham-pha/tam-trang?m=${ma}`}>
              <Chip nhan={`${bieuTuongTamTrang(ma)} ${tenTamTrang(ma)}`} />
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Mới trên cộng đồng</h2>
          <Link
            href="/cong-dong"
            className="inline-flex min-h-11 items-center text-sm"
            style={{ color: "var(--nhan)" }}
          >
            Xem tất cả
          </Link>
        </div>

        {bangTin.length === 0 ? (
          <p style={{ color: "var(--chu-mo)" }}>Bảng tin chưa có gì.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {bangTin.map((m) => {
              const s = m.sachRef ? sach.get(m.sachRef) : undefined;
              return (
                <li key={`${m.nguon}-${m.id}`}>
                  <TheGhiChep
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
          style={{ background: "var(--nhan)", color: "#fff" }}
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
