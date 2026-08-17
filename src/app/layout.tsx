import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Literata } from "next/font/google";
import "./globals.css";
import { KhungUngDung } from "@/components/khung/KhungUngDung";
import { BoiCanhCaiDat } from "@/hooks/useSettings";

// Cả hai font đều nạp kèm bộ ký tự tiếng Việt, nếu không thì chữ có dấu sẽ rơi
// về font hệ thống và lệch hẳn so với phần còn lại của trang.
const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "GroBok — Đọc sách",
  description:
    "Ứng dụng đọc sách EPUB và PDF cho người Việt: chữ dễ đọc, nghe sách bằng giọng Việt, theo dõi thói quen đọc.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        {/* Áp theme trước khi trang vẽ để không bị chớp trắng khi đang ở nền tối. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('grobok-theme');if(t)document.documentElement.dataset.theme=t;}catch(e){}`,
          }}
        />
      </head>
      <body className={`${beVietnam.variable} ${literata.variable}`}>
        <BoiCanhCaiDat>
          <KhungUngDung>{children}</KhungUngDung>
        </BoiCanhCaiDat>
      </body>
    </html>
  );
}
