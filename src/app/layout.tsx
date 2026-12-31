import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import { Footer, Navbar } from "@/components/Navbar";
import { PageTransitionShell } from "@/components/PageTransitionShell";
import { PageVisitTracker } from "@/components/PageVisitTracker";
import { SnowfallCanvas } from "@/components/SnowfallCanvas";
import { UIProvider } from "@/components/ToastProvider";
import { EVENTS, isEventUpcoming } from "@/data/events";
import { SITE_CONFIG } from "@/data/site";
import { getResolvedAssets } from "@/lib/assets";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#EBF1F6",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: SITE_CONFIG.title,
    template: "%s | Young Adults, Lilongwe Central SDA",
  },
  description: SITE_CONFIG.description,
  appleWebApp: {
    capable: true,
    title: SITE_CONFIG.brandName,
    statusBarStyle: "default",
  },
  icons: {
    apple: "/images/logo.png",
  },
  openGraph: {
    type: "website",
    siteName: "Young Adults, Lilongwe Central SDA",
    title: SITE_CONFIG.title,
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_CONFIG.title,
    description: SITE_CONFIG.description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const assets = getResolvedAssets();
  const dinnerEvent = EVENTS.find((e) => e.isDinner);
  const showDinnerPill = dinnerEvent ? isEventUpcoming(dinnerEvent) : false;

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Fraunces:opsz,SOFT,wght@9..144,50,500;9..144,50,600;9..144,50,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="relative flex min-h-dvh flex-col bg-paper pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] font-sans text-ink antialiased md:pb-0">
        <SnowfallCanvas />
        <UIProvider>
          <PageVisitTracker />
          <Navbar logoSrc={assets.logo} showDinnerPill={showDinnerPill} />
          <main className="relative z-10 mx-auto flex w-full max-w-[1180px] flex-1 flex-col px-4 pb-20 pt-8 sm:px-6 md:pt-12">
            <PageTransitionShell>{children}</PageTransitionShell>
          </main>
          <Footer />
        </UIProvider>
        <Analytics />
      </body>
    </html>
  );
}
