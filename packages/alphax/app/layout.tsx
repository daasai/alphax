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
import { mapMonitorCondition, mapNotifySettings, mapSavedSearch } from "@/lib/userData/serialize";
import { simulatedPortfolioValue } from "@/lib/simulatedValue";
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
  title: "AlphaX · A 股投资判断工作台",
  description: "A 股研究与判断工具，为投资者提供真实市场数据与 AI 辅助研究能力",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  const userId = session?.user?.id;
  const userName = session?.user?.name?.trim() || "用户";

  const [rawPortfolios, rawWatchlist, rawConversations, rawSaved, rawMonitors, rawNotify] = userId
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
        prisma.savedSearch.findMany({
          where: { userId },
          orderBy: { savedAt: "desc" },
        }),
        prisma.monitorCondition.findMany({
          where: { userId },
          orderBy: { createdAt: "desc" },
        }),
        prisma.notifyPreference.findUnique({
          where: { userId },
        }),
      ])
    : [[], [], [], [], [], null];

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
  const savedSearches = rawSaved.map(mapSavedSearch);
  const monitorConditions = rawMonitors.map(mapMonitorCondition);
  const notifySettings = mapNotifySettings(rawNotify?.settings);

  const activeHoldings =
    portfolios.find((p) => p.isActive)?.holdings ?? portfolios[0]?.holdings ?? [];
  const initialPortfolioValue = simulatedPortfolioValue(
    activeHoldings.map((h) => ({ weight: h.weight ?? undefined })),
  );

  const isAuthed = Boolean(userId);

  return (
    <html lang="zh-CN" className={`${montserrat.variable} ${instrument.variable} h-full`}>
      <body className="h-full overflow-hidden bg-cd-page font-sans text-j-ink antialiased">
        <SessionProvider>
          {isAuthed ? (
            <>
              <DataBootstrap
                userName={userName}
                portfolios={portfolios}
                watchlist={watchlist}
                conversations={conversations}
                savedSearches={savedSearches}
                monitorConditions={monitorConditions}
                notifySettings={notifySettings}
              />
              <AlertBootstrap />
              <div className="flex h-full">
                <Sidebar
                  userName={userName}
                  userImage={session?.user?.image ?? null}
                  initialPortfolioValue={initialPortfolioValue}
                />
                <main className="relative min-w-0 flex-1 overflow-hidden pb-14 md:pb-0">
                  {children}
                </main>
                <MobileBottomNav />
              </div>
              <CompanyOverlay />
            </>
          ) : (
            <main className="h-full overflow-y-auto">{children}</main>
          )}
        </SessionProvider>
      </body>
    </html>
  );
}
