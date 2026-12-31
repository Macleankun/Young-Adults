import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import { ChristianLofiProvider } from "@/components/ChristianLofiProvider";
import { Footer, Navbar } from "@/components/Navbar";
import { PageTransitionShell } from "@/components/PageTransitionShell";
import { PageVisitTracker } from "@/components/PageVisitTracker";
import { PwaOfflineManager } from "@/components/PwaOfflineManager";
import { UIProvider } from "@/components/ToastProvider";
import { EVENTS, isEventUpcoming } from "@/data/events";
import { SITE_CONFIG } from "@/data/site";
import { getResolvedAssets } from "@/lib/assets";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#0A0B0E",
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
    statusBarStyle: "black-translucent",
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
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,700;1,800&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="relative flex min-h-dvh flex-col bg-paper pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] font-sans text-ink antialiased md:pb-0">
        <UIProvider>
          <ChristianLofiProvider>
            <PageVisitTracker />
            <PwaOfflineManager />
            <Navbar logoSrc={assets.logo} showDinnerPill={showDinnerPill} />
            <PageTransitionShell>{children}</PageTransitionShell>
            <Footer logoSrc={assets.logo} />
          </ChristianLofiProvider>
        </UIProvider>
        <Analytics />
      </body>
    </html>
  );
}
