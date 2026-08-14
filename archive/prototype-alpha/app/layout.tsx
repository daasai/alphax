import type { Metadata } from "next";
import { Instrument_Serif, Noto_Sans_SC, Source_Sans_3 } from "next/font/google";
import { Sidebar } from "@/components/shell/Sidebar";
import { ToastHost } from "@/components/ui/Toast";
import "./globals.css";

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
});

const notoSc = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sc",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-instrument",
});

export const metadata: Metadata = {
  title: "Alpha · PRD v0.4 全功能原型",
  description: "按 PRD v0.4 的研究—复核工作台：首页 / 提醒 / 我的投资 / 探索",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${sourceSans.variable} ${notoSc.variable} ${instrument.variable} h-full`}
    >
      <body className="h-full overflow-hidden bg-cd-page font-sans text-j-ink antialiased">
        <div className="flex h-full">
          <Sidebar />
          <main className="relative min-w-0 flex-1 overflow-hidden">
            {children}
            <ToastHost />
          </main>
        </div>
      </body>
    </html>
  );
}
