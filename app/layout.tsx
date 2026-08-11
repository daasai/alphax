import type { Metadata } from "next";
import { Instrument_Serif, Montserrat } from "next/font/google";
import { CompanyOverlay } from "@/components/company/CompanyOverlay";
import { AlertBootstrap } from "@/components/shell/AlertBootstrap";
import { DataBootstrap } from "@/components/shell/DataBootstrap";
import { MobileBottomNav } from "@/components/shell/MobileBottomNav";
import { SessionProvider } from "@/components/shell/SessionProvider";
import { Sidebar } from "@/components/shell/Sidebar";
import { auth } from "@/lib/auth";
import { mapConversation } from "@/lib/conversations/serialize";
import { prisma } from "@/lib/db";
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
  title: "Alpha · A 股投资判断工作台",
  description: "A 股研究与判断工具，为投资者提供真实市场数据与 AI 辅助研究能力",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  const userId = session?.user?.id;

  // Server-side data fetch for store hydration
  const [rawPortfolios, rawWatchlist, rawConversations] = userId
    ? await Promise.all([
        prisma.portfolio.findMany({
          where: { userId },
          include: { holdings: true },
          orderBy: { createdAt: "asc" },
        }),
        prisma.watchlistItem.findMany({
          where: { userId },
          orderBy: { addedAt: "desc" },
        }),
        prisma.conversation.findMany({
          where: { userId },
          include: { messages: { orderBy: { createdAt: "asc" } } },
          orderBy: { updatedAt: "desc" },
          take: 20,
        }),
      ])
    : [[], [], []];

  // Serialize Dates to ISO strings for client component prop transfer
  const portfolios = rawPortfolios.map((p) => ({
    ...p,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    holdings: p.holdings.map((h) => ({
      ...h,
      createdAt: h.createdAt.toISOString(),
      updatedAt: h.updatedAt.toISOString(),
    })),
  }));
  const watchlist = rawWatchlist.map((w) => ({
    ...w,
    addedAt: w.addedAt.toISOString(),
  }));
  const conversations = rawConversations.map((c) => mapConversation(c));

  return (
    <html lang="zh-CN" className={`${montserrat.variable} ${instrument.variable} h-full`}>
      <body className="h-full overflow-hidden bg-cd-page font-sans text-j-ink antialiased">
        <SessionProvider>
          <DataBootstrap
            portfolios={portfolios}
            watchlist={watchlist}
            conversations={conversations}
          />
          <AlertBootstrap />
          <div className="flex h-full">
            <Sidebar />
            <main className="relative min-w-0 flex-1 overflow-hidden pb-14 md:pb-0">{children}</main>
            <MobileBottomNav />
          </div>
          <CompanyOverlay />
        </SessionProvider>
      </body>
    </html>
  );
}
