"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Avatar } from "@/components/chung/Avatar";
import { BiaSach } from "@/components/chung/BiaSach";
import { ChonAnh, luuAnhDaChon, type AnhDaChon } from "@/components/chung/ChonAnh";
import { SaoDiem } from "@/components/chung/SaoDiem";
import {
  KIEU_VIET_BAI,
  canGanSach,
  kiemTraBaiDang,
  laKieuGhiChep,
  taoBaiDang,
  type KieuVietBai,
} from "@/lib/baiDang";
import { TOI, type CauLacBo, type NguoiDung, type SachRef } from "@/lib/db";
import { DAI_TOI_DA_MOT_DONG, taoGhiChep } from "@/lib/ghiChep";
import { kho } from "@/lib/repo";
import { refDanhMuc, refLocal, taiNhieuSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";
import { chuaKhongDau } from "@/lib/vietnamese";

export default function TrangViet() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-8">
          <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
        </div>
      }
    >
      <NoiDungViet />
    </Suspense>
  );
}

function NoiDungViet() {
  const router = useRouter();
  const thamSo = useSearchParams();

  const kieuTuUrl = thamSo.get("kieu") as KieuVietBai | null;
  const [kieu, setKieu] = useState<KieuVietBai>(
    kieuTuUrl && KIEU_VIET_BAI.some((k) => k.ma === kieuTuUrl)
      ? kieuTuUrl
      : "chia-se",
  );
  // `chu` cho phép nơi khác mở sẵn bài với một đoạn có sẵn, ví dụ trang thử
  // thách mở ô soạn đã gắn hashtag của thử thách đó.
  const [noiDung, setNoiDung] = useState(thamSo.get("chu") ?? "");
  const [sachRef, setSachRef] = useState<SachRef | undefined>(
    thamSo.get("sach") ?? undefined,
  );
  const [diem, setDiem] = useState(0);
  const [anh, setAnh] = useState<AnhDaChon[]>([]);
  const [riengTu, setRiengTu] = useState(false);
  const [clbId, setClbId] = useState<string>(thamSo.get("clb") ?? "");
  const [loi, setLoi] = useState<string | null>(null);
  const [dangGui, setDangGui] = useState(false);

  const [toi, setToi] = useState<NguoiDung | undefined>(undefined);
  const [clb, setClb] = useState<CauLacBo[]>([]);
  const [sachDaChon, setSachDaChon] = useState<SachHienThi | undefined>(undefined);

  useEffect(() => {
    void (async () => {
      await napDuLieuMau();
      const [nd, dsClb] = await Promise.all([
        kho.layNguoiDung(TOI),
        kho.layCauLacBo(),
      ]);
      setToi(nd);
      // Chỉ đăng được vào nhóm mình đã tham gia, nên lọc luôn ở đây.
      setClb(dsClb.filter((c) => c.thanhVienIds.includes(TOI)));
    })();
  }, []);

  useEffect(() => {
    if (!sachRef) {
      setSachDaChon(undefined);
      return;
    }
    void (async () => {
      const bang = await taiNhieuSach([sachRef]);
      setSachDaChon(bang.get(sachRef));
    })();
  }, [sachRef]);

  const dangChon = KIEU_VIET_BAI.find((k) => k.ma === kieu);

  async function gui(e: React.FormEvent) {
    e.preventDefault();
    const sai = kiemTraBaiDang(kieu, noiDung, sachRef);
    if (sai) {
      setLoi(sai);
      return;
    }

    setDangGui(true);
    const bayGio = Date.now();

    // Ghi ảnh trước: bài đăng chỉ giữ id ảnh, nên ảnh phải nằm sẵn trong kho
    // trước khi bài xuất hiện trên bảng tin, nếu không thẻ sẽ hiện ô trống.
    const anhIds = await luuAnhDaChon(anh, (a) => kho.themAnh(a), bayGio);
    const baiId = crypto.randomUUID();

    // Trích đoạn, cảm nhận và một dòng vẫn là ghi chép của riêng người dùng, nên
    // lưu thêm vào sổ ghi chép kể cả khi để công khai — đúng ngữ nghĩa sẵn có.
    // `daDangId` nối hai bản ghi để bảng tin không hiện trùng một nội dung.
    if (laKieuGhiChep(kieu) && sachRef) {
      await kho.themGhiChep(
        taoGhiChep({
          id: crypto.randomUUID(),
          sachRef,
          kieu,
          noiDung,
          riengTu,
          bayGio,
          daDangId: riengTu ? undefined : baiId,
        }),
      );
    }

    if (!riengTu) {
      await kho.themBaiDang(
        taoBaiDang({
          id: baiId,
          tacGiaId: TOI,
          sachRef,
          kieu,
          noiDung,
          anhIds,
          diem: diem || undefined,
          clbId: clbId || undefined,
          bayGio,
        }),
      );
    }

    // Chấm sao trong bài cũng là chấm sao cho cuốn đó trên giá sách của mình.
    if (sachRef && diem) {
      const muc = await kho.layMotMucGiaSach(sachRef);
      if (muc) await kho.luuMucGiaSach({ ...muc, diem, capNhatLuc: bayGio });
    }

    router.push(clbId ? `/cong-dong/clb/${clbId}?tab=bai-dang` : "/cong-dong");
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="min-h-[44px] text-sm"
          style={{ color: "var(--chu-mo)" }}
        >
          ← Thôi
        </button>
        <h1 className="text-lg font-semibold">Viết bài</h1>
        <button
          type="submit"
          form="form-viet"
          disabled={dangGui}
          className="min-h-[44px] rounded-xl px-4 text-sm font-semibold"
          style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
        >
          {dangGui ? "Đang đăng…" : "Đăng"}
        </button>
      </div>

      <form id="form-viet" onSubmit={gui}>
        <ul className="mb-4 flex flex-wrap gap-2">
          {KIEU_VIET_BAI.map((k) => (
            <li key={k.ma}>
              <button
                type="button"
                onClick={() => {
                  setKieu(k.ma);
                  setLoi(null);
                }}
                aria-pressed={kieu === k.ma}
                className="min-h-[44px] rounded-xl border px-3 text-sm font-medium"
                style={{
                  borderColor: kieu === k.ma ? "var(--nhan)" : "var(--vien)",
                  background: kieu === k.ma ? "var(--nhan-mo)" : "transparent",
                }}
              >
                {k.bieuTuong} {k.nhan}
              </button>
            </li>
          ))}
        </ul>

        <div className="mb-3 flex items-start gap-3">
          <Avatar ten={toi?.ten ?? "Bạn"} co={40} />
          <textarea
            value={noiDung}
            onChange={(e) => {
              setNoiDung(e.target.value);
              if (loi) setLoi(null);
            }}
            rows={kieu === "mot-dong" ? 3 : 7}
            aria-label="Nội dung bài đăng"
            placeholder={`${dangChon?.moTa ?? ""}. Gõ #thẻ để gắn chủ đề.`}
            className="w-full resize-y rounded-xl border px-3 py-2 outline-none"
            style={{
              borderColor: "var(--vien)",
              background: "var(--nen-noi)",
              color: "var(--chu)",
            }}
          />
        </div>

        {kieu === "mot-dong" && (
          <p className="mb-2 text-xs tabular-nums" style={{ color: "var(--chu-mo)" }}>
            {noiDung.trim().length}/{DAI_TOI_DA_MOT_DONG}
          </p>
        )}

        <div className="mb-4">
          <ChonSach
            sach={sachDaChon}
            batBuoc={canGanSach(kieu)}
            onChon={setSachRef}
            onBo={() => {
              setSachRef(undefined);
              setDiem(0);
            }}
          />
        </div>

        {sachRef && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-sm" style={{ color: "var(--chu-mo)" }}>
              Chấm sao
            </span>
            <SaoDiem diem={diem} onChon={setDiem} co={24} />
          </div>
        )}

        <div className="mb-4">
          <ChonAnh daChon={anh} onDoi={setAnh} />
        </div>

        {clb.length > 0 && (
          <label className="mb-4 block text-sm">
            <span className="mb-1 block" style={{ color: "var(--chu-mo)" }}>
              Đăng vào
            </span>
            <select
              value={clbId}
              onChange={(e) => setClbId(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border px-3"
              style={{
                borderColor: "var(--vien)",
                background: "var(--nen-noi)",
                color: "var(--chu)",
              }}
            >
              <option value="">Bảng tin cộng đồng</option>
              {clb.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.ten}
                </option>
              ))}
            </select>
          </label>
        )}

        {laKieuGhiChep(kieu) && sachRef && (
          <button
            type="button"
            onClick={() => setRiengTu((r) => !r)}
            aria-pressed={riengTu}
            className="mb-3 min-h-[44px] rounded-xl border px-3 text-sm"
            style={{
              borderColor: riengTu ? "var(--nhan)" : "var(--vien)",
              background: riengTu ? "var(--nhan-mo)" : "transparent",
            }}
          >
            {riengTu ? "🔒 Chỉ mình tôi" : "🌏 Công khai"}
          </button>
        )}

        {loi && (
          <p className="mb-3 text-sm" style={{ color: "var(--nhan)" }}>
            {loi}
          </p>
        )}

        <p className="text-xs" style={{ color: "var(--chu-mo)" }}>
          {riengTu
            ? "Chỉ lưu vào sổ ghi chép của bạn, không ai khác thấy."
            : clbId
              ? "Bài nằm trong câu lạc bộ đã chọn, không ra bảng tin chung."
              : "Bài hiện trên bảng tin cộng đồng và trang cá nhân của bạn."}
        </p>
      </form>
    </div>
  );
}

/**
 * Ô gắn sách cho bài đăng: gõ tên để tìm trong danh mục dựng sẵn và trong sách
 * người dùng đã tải lên.
 */
function ChonSach({
  sach,
  batBuoc,
  onChon,
  onBo,
}: {
  sach?: SachHienThi;
  batBuoc: boolean;
  onChon: (ref: SachRef) => void;
  onBo: () => void;
}) {
  const [mo, setMo] = useState(false);
  const [tuKhoa, setTuKhoa] = useState("");
  const [ketQua, setKetQua] = useState<SachHienThi[]>([]);

  const tim = useCallback(async (chu: string) => {
    const [danhMuc, sachMay] = await Promise.all([
      kho.timSachDanhMuc(chu),
      kho.layDanhSachSach(),
    ]);

    const tuMay: SachHienThi[] = sachMay
      .filter(
        (b) =>
          !chu.trim() || chuaKhongDau(b.title, chu) || chuaKhongDau(b.author, chu),
      )
      .map((b) => ({
        ref: refLocal(b.id),
        id: b.id,
        title: b.title,
        author: b.author,
        theLoai: [],
        cover: b.cover,
        moDuoc: true,
      }));

    const tuDanhMuc: SachHienThi[] = danhMuc.map((s) => ({
      ref: refDanhMuc(s.id),
      id: s.id,
      title: s.title,
      author: s.author,
      moTa: s.moTa,
      theLoai: s.theLoai,
      moDuoc: false,
    }));

    // Sách trong máy lên trước: người dùng hay viết về cuốn đang đọc dở.
    setKetQua([...tuMay, ...tuDanhMuc].slice(0, 20));
  }, []);

  useEffect(() => {
    if (!mo) return;
    void tim(tuKhoa);
  }, [mo, tuKhoa, tim]);

  if (sach && !mo) {
    return (
      <div
        className="flex items-center gap-3 rounded-xl p-3"
        style={{ background: "var(--nen-phu)" }}
      >
        <span
          className="block h-16 w-11 shrink-0 overflow-hidden rounded-md border"
          style={{ borderColor: "var(--vien)" }}
        >
          <BiaSach title={sach.title} author={sach.author} cover={sach.cover} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{sach.title}</span>
          <span className="block truncate text-sm" style={{ color: "var(--chu-mo)" }}>
            {sach.author}
          </span>
        </span>
        <button
          type="button"
          onClick={() => setMo(true)}
          className="min-h-[44px] px-2 text-sm"
          style={{ color: "var(--nhan)" }}
        >
          Đổi
        </button>
        <button
          type="button"
          onClick={onBo}
          className="min-h-[44px] px-2 text-sm"
          style={{ color: "var(--chu-mo)" }}
        >
          Bỏ
        </button>
      </div>
    );
  }

  if (!mo) {
    return (
      <button
        type="button"
        onClick={() => setMo(true)}
        className="min-h-[44px] w-full rounded-xl border border-dashed px-4 text-sm font-medium"
        style={{ borderColor: "var(--vien)", color: "var(--chu-mo)" }}
      >
        📚 Gắn cuốn sách{batBuoc ? " (bắt buộc)" : " (không bắt buộc)"}
      </button>
    );
  }

  return (
    <div
      className="rounded-xl border p-3"
      style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
    >
      <input
        value={tuKhoa}
        onChange={(e) => setTuKhoa(e.target.value)}
        autoFocus
        aria-label="Tìm sách để gắn vào bài"
        placeholder="Tìm theo tên sách hoặc tác giả…"
        className="mb-2 min-h-[44px] w-full rounded-lg border px-3 text-sm outline-none"
        style={{
          borderColor: "var(--vien)",
          background: "var(--nen-phu)",
          color: "var(--chu)",
        }}
      />

      <ul className="max-h-64 overflow-y-auto">
        {ketQua.length === 0 ? (
          <li className="py-3 text-sm" style={{ color: "var(--chu-mo)" }}>
            Không tìm thấy cuốn nào.{" "}
            <Link href="/thu-vien" style={{ color: "var(--nhan)" }}>
              Tải sách của bạn lên
            </Link>
          </li>
        ) : (
          ketQua.map((s) => (
            <li key={s.ref}>
              <button
                type="button"
                onClick={() => {
                  onChon(s.ref);
                  setMo(false);
                  setTuKhoa("");
                }}
                className="flex min-h-[56px] w-full items-center gap-3 rounded-lg px-1 text-left"
              >
                <span
                  className="block h-12 w-8 shrink-0 overflow-hidden rounded border"
                  style={{ borderColor: "var(--vien)" }}
                >
                  <BiaSach title={s.title} author={s.author} cover={s.cover} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{s.title}</span>
                  <span
                    className="block truncate text-xs"
                    style={{ color: "var(--chu-mo)" }}
                  >
                    {s.author}
                    {s.moDuoc ? " · sách trong máy" : ""}
                  </span>
                </span>
              </button>
            </li>
          ))
        )}
      </ul>

      <button
        type="button"
        onClick={() => setMo(false)}
        className="mt-2 min-h-[44px] w-full rounded-lg text-sm"
        style={{ background: "var(--nen-phu)" }}
      >
        Đóng
      </button>
    </div>
  );
}
