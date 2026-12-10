import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import { Footer, Navbar } from "@/components/Navbar";
import { PageVisitTracker } from "@/components/PageVisitTracker";
import { UIProvider } from "@/components/ToastProvider";
import { EVENTS, isEventUpcoming } from "@/data/events";
import { SITE_CONFIG } from "@/data/site";
import { getResolvedAssets } from "@/lib/assets";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#020617",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: SITE_CONFIG.title,
    template: "%s | Young Adults · Lilongwe Central SDA",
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
    siteName: "Young Adults · Lilongwe Central SDA",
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
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600;1,700&family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,700;0,900;1,700;1,900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-dvh flex-col bg-slate-950 pb-[calc(4.85rem+env(safe-area-inset-bottom,0px))] font-sans text-slate-50 antialiased selection:bg-amber-500/30 selection:text-white md:pb-0">
        <UIProvider>
          <PageVisitTracker />
          <Navbar logoSrc={assets.logo} showDinnerPill={showDinnerPill} />
          <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-7 px-3.5 pb-12 pt-[calc(5.5rem+env(safe-area-inset-top,0px))] sm:px-6 md:gap-10 md:pt-28">
            {children}
          </main>
          <Footer />
        </UIProvider>
        <Analytics />
      </body>
    </html>
  );
}
