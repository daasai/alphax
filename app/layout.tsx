import type { Metadata } from "next";
import { Instrument_Serif, Montserrat } from "next/font/google";
import { AlertBootstrap } from "@/components/shell/AlertBootstrap";
import { MobileBottomNav } from "@/components/shell/MobileBottomNav";
import { Sidebar } from "@/components/shell/Sidebar";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-instrument",
});

export const metadata: Metadata = {
  title: "Alpha · Magnifi UX 原型",
  description: "Magnifi 风格投资 UX 可交互原型（Kevin 2.0 配色）",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${montserrat.variable} ${instrument.variable} h-full`}>
      <body className="h-full overflow-hidden bg-cd-page font-sans text-j-ink antialiased">
        <AlertBootstrap />
        <div className="flex h-full">
          <Sidebar />
          <main className="relative min-w-0 flex-1 overflow-hidden pb-14 md:pb-0">{children}</main>
          <MobileBottomNav />
        </div>
      </body>
    </html>
  );
}
