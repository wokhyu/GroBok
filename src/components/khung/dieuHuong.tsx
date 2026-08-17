import type { ReactNode } from "react";

/**
 * Năm khu vực chính của ứng dụng. Thanh tab dưới đáy (điện thoại) và thanh bên
 * trái (máy tính) đọc chung mảng này, nên không thể lệch nhau.
 *
 * `khop` liệt kê các tiền tố đường dẫn thuộc về mục đó — ví dụ trang chi tiết
 * sách `/sach/<id>` vẫn tính là đang ở Khám phá.
 */
export interface MucDieuHuong {
  href: string;
  nhan: string;
  khop: string[];
  icon: ReactNode;
}

/** Icon vẽ bằng nét, thừa hưởng màu chữ hiện tại qua `currentColor`. */
function Svg({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const MUC_DIEU_HUONG: MucDieuHuong[] = [
  {
    href: "/",
    nhan: "Trang chủ",
    khop: ["/", "/dong-ho"],
    icon: (
      <Svg>
        <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
      </Svg>
    ),
  },
  {
    href: "/kham-pha",
    nhan: "Khám phá",
    khop: ["/kham-pha", "/sach"],
    icon: (
      <Svg>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.6-3.6" />
      </Svg>
    ),
  },
  {
    href: "/gia-sach",
    nhan: "Giá sách",
    khop: ["/gia-sach", "/thu-vien"],
    icon: (
      <Svg>
        <path d="M5 4h5v16H5z" />
        <path d="M10 4h5v16h-5z" />
        <path d="m15.5 5.2 3.4.9-3 14-3.4-.9" />
      </Svg>
    ),
  },
  {
    href: "/cong-dong",
    nhan: "Cộng đồng",
    khop: ["/cong-dong", "/nguoi-dung"],
    icon: (
      <Svg>
        <circle cx="9" cy="8" r="3.2" />
        <path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
        <path d="M16 5.5a3.2 3.2 0 0 1 0 6.4" />
        <path d="M17.5 14.2c2 .6 3.5 2.3 3.5 4.8" />
      </Svg>
    ),
  },
  {
    href: "/toi",
    nhan: "Cá nhân",
    khop: ["/toi", "/cai-dat"],
    icon: (
      <Svg>
        <circle cx="12" cy="8" r="3.6" />
        <path d="M4.5 20c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6" />
      </Svg>
    ),
  },
];

/** Mục nào đang mở. So khớp theo tiền tố, riêng "/" phải khớp tuyệt đối. */
export function mucDangMo(duongDan: string): MucDieuHuong | undefined {
  return MUC_DIEU_HUONG.find((m) =>
    m.khop.some((k) => (k === "/" ? duongDan === "/" : duongDan.startsWith(k))),
  );
}
