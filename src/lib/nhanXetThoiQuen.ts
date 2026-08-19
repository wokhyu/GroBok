import type { ReadingSession } from "@/lib/db";
import {
  congNgay,
  dinhDangThoiLuong,
  ngayDiaPhuong,
  NGUONG_NGAY_DOC,
  tinhStreak,
} from "./stats.ts";

/**
 * Một câu nhận xét về thói quen đọc, suy ra từ dữ liệu phiên đọc trong máy.
 * Không gọi mô hình ngoài, chỉ là vài quy tắc đếm được và kiểm thử được.
 */
export interface NhanXet {
  /** Mã ngắn để giao diện chọn biểu tượng và để test bám vào, không hiển thị. */
  ma:
    | "chua-doc"
    | "sap-dut-chuoi"
    | "so-tuan"
    | "khung-gio"
    | "ngay-trong-tuan"
    | "muc-tieu";
  chu: string;
}

/** Tổng số giây đọc trong `soNgay` ngày tính lùi từ `denNgay` (kể cả ngày đó). */
export function tongTrongKhoang(
  theoNgay: Map<string, number>,
  denNgay: string,
  soNgay: number,
): number {
  let tong = 0;
  for (let i = 0; i < soNgay; i++) {
    tong += theoNgay.get(congNgay(denNgay, -i)) ?? 0;
  }
  return tong;
}

export interface SoSanhTuan {
  tuanNay: number;
  tuanTruoc: number;
  /** Phần trăm thay đổi, làm tròn. `null` khi tuần trước không đọc gì. */
  phanTram: number | null;
}

/** So bảy ngày gần nhất với bảy ngày liền trước đó. */
export function soSanhHaiTuan(
  theoNgay: Map<string, number>,
  homNay = ngayDiaPhuong(),
): SoSanhTuan {
  const tuanNay = tongTrongKhoang(theoNgay, homNay, 7);
  const tuanTruoc = tongTrongKhoang(theoNgay, congNgay(homNay, -7), 7);
  return {
    tuanNay,
    tuanTruoc,
    phanTram:
      tuanTruoc === 0
        ? null
        : Math.round(((tuanNay - tuanTruoc) / tuanTruoc) * 100),
  };
}

const KHUNG_GIO = [
  { ten: "sáng sớm", tu: 5, den: 8 },
  { ten: "buổi sáng", tu: 8, den: 11 },
  { ten: "buổi trưa", tu: 11, den: 14 },
  { ten: "buổi chiều", tu: 14, den: 18 },
  { ten: "buổi tối", tu: 18, den: 22 },
  { ten: "khuya", tu: 22, den: 5 },
] as const;

/** Tên khung giờ chứa `gio` (0–23). Khung khuya vắt qua nửa đêm. */
export function tenKhungGio(gio: number): string {
  const k = KHUNG_GIO.find((x) =>
    x.tu < x.den ? gio >= x.tu && gio < x.den : gio >= x.tu || gio < x.den,
  );
  return k?.ten ?? "khuya";
}

/** Khung giờ có tổng thời gian đọc lớn nhất, `null` khi chưa có phiên nào. */
export function khungGioHayDoc(phien: ReadingSession[]): string | null {
  const tong = new Map<string, number>();
  for (const p of phien) {
    const ten = tenKhungGio(new Date(p.startedAt).getHours());
    tong.set(ten, (tong.get(ten) ?? 0) + p.seconds);
  }
  let ten: string | null = null;
  let lon = 0;
  for (const [k, v] of tong) {
    if (v > lon) {
      lon = v;
      ten = k;
    }
  }
  return ten;
}

const TEN_THU = [
  "chủ nhật",
  "thứ hai",
  "thứ ba",
  "thứ tư",
  "thứ năm",
  "thứ sáu",
  "thứ bảy",
];

/** Ngày trong tuần đọc nhiều nhất, `null` khi chưa đọc ngày nào. */
export function ngayTrongTuanHayDoc(
  theoNgay: Map<string, number>,
): string | null {
  const tong = new Array(7).fill(0) as number[];
  for (const [ngay, giay] of theoNgay) {
    const [y, m, d] = ngay.split("-").map(Number);
    tong[new Date(y, m - 1, d).getDay()] += giay;
  }
  let thu = -1;
  let lon = 0;
  tong.forEach((v, i) => {
    if (v > lon) {
      lon = v;
      thu = i;
    }
  });
  return thu === -1 ? null : TEN_THU[thu];
}

export interface DauVaoNhanXet {
  theoNgay: Map<string, number>;
  phien: ReadingSession[];
  /** Mục tiêu mỗi ngày, tính bằng phút. */
  mucTieuPhut: number;
  homNay?: string;
}

/**
 * Vài câu nhận xét về thói quen đọc, xếp từ việc cần làm hôm nay tới các quan
 * sát dài hạn. Trả về mảng rỗng thì giao diện không hiện khối này.
 */
export function nhanXetThoiQuen({
  theoNgay,
  phien,
  mucTieuPhut,
  homNay = ngayDiaPhuong(),
}: DauVaoNhanXet): NhanXet[] {
  const giayHomNay = theoNgay.get(homNay) ?? 0;
  const coDuLieu = Array.from(theoNgay.values()).some((g) => g > 0);

  if (!coDuLieu) {
    return [
      {
        ma: "chua-doc",
        chu: "Chưa có phiên đọc nào để nhìn lại. Mở đồng hồ đọc mười phút là có số đầu tiên.",
      },
    ];
  }

  const ket: NhanXet[] = [];
  const streak = tinhStreak(theoNgay, homNay);

  // Chuỗi đang tính bằng ngày hôm qua: hôm nay không đọc là mai chuỗi về 0.
  if (streak > 0 && giayHomNay < NGUONG_NGAY_DOC) {
    ket.push({
      ma: "sap-dut-chuoi",
      chu: `Chuỗi ${streak} ngày đang treo. Đọc thêm ${dinhDangThoiLuong(
        NGUONG_NGAY_DOC - giayHomNay,
      )} nữa hôm nay là giữ được.`,
    });
  } else if (giayHomNay > 0 && giayHomNay < mucTieuPhut * 60) {
    ket.push({
      ma: "muc-tieu",
      chu: `Hôm nay được ${dinhDangThoiLuong(
        giayHomNay,
      )}, còn ${dinhDangThoiLuong(
        mucTieuPhut * 60 - giayHomNay,
      )} nữa là đủ mục tiêu.`,
    });
  }

  const tuan = soSanhHaiTuan(theoNgay, homNay);
  if (tuan.phanTram === null) {
    if (tuan.tuanNay > 0) {
      ket.push({
        ma: "so-tuan",
        chu: `Tuần này bạn đọc ${dinhDangThoiLuong(
          tuan.tuanNay,
        )}, tuần trước thì chưa có phiên nào.`,
      });
    }
  } else if (Math.abs(tuan.phanTram) < 10) {
    ket.push({
      ma: "so-tuan",
      chu: `Tuần này đọc ${dinhDangThoiLuong(
        tuan.tuanNay,
      )}, xấp xỉ tuần trước. Nhịp đọc đang đều.`,
    });
  } else {
    ket.push({
      ma: "so-tuan",
      chu:
        tuan.phanTram > 0
          ? `Tuần này đọc ${dinhDangThoiLuong(tuan.tuanNay)}, nhiều hơn tuần trước ${tuan.phanTram}%.`
          : `Tuần này đọc ${dinhDangThoiLuong(tuan.tuanNay)}, ít hơn tuần trước ${Math.abs(tuan.phanTram)}%.`,
    });
  }

  const khung = khungGioHayDoc(phien);
  if (khung) {
    ket.push({
      ma: "khung-gio",
      chu: `Bạn hay đọc vào ${khung}. Đặt sách sẵn ở đó thì đỡ phải nhớ.`,
    });
  }

  const thu = ngayTrongTuanHayDoc(theoNgay);
  if (thu) {
    ket.push({
      ma: "ngay-trong-tuan",
      chu: `Ngày đọc nhiều nhất của bạn là ${thu}.`,
    });
  }

  return ket;
}
