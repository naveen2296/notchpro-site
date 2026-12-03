import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter, Inter_Tight, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";
import { NavIsland } from "@/components/nav/NavIsland";
import { SmoothScroll } from "@/components/fx/SmoothScroll";
import { Footer } from "@/components/layout/Footer";
import { Ambient } from "@/components/fx/Ambient";
import { Cursor } from "@/components/fx/Cursor";
import { Intro } from "@/components/fx/Intro";
import { SitePalette } from "@/components/palette/SitePalette";

// Fonts are downloaded at build time and served from this site: visitors' browsers never contact Google.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const interTight = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"], weight: ["500", "600", "700", "800"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["italic", "normal"] });

export const metadata: Metadata = {
  // Origin only: Next adds the base path to metadata URLs itself.
  metadataBase: new URL(new URL(SITE.url).origin),
  title: {
    default: "NotchPro: a Dynamic Island for Windows",
    template: "%s · NotchPro",
  },
  description: SITE.description,
  applicationName: "NotchPro",
  keywords: ["notch", "dynamic island", "Windows 11", "Windows 10", "productivity", "music controls", "clipboard", "PDF", "widgets"],
  authors: [{ name: SITE.developer }],
  openGraph: {
    type: "website",
    siteName: "NotchPro",
    title: "NotchPro: a Dynamic Island for Windows",
    description: SITE.description,
    url: `${SITE.url}/`,
  },
  twitter: { card: "summary_large_image", title: "NotchPro: a Dynamic Island for Windows", description: SITE.description },
  other: { "msapplication-TileColor": "#05060f" },
};

export const viewport: Viewport = {
  themeColor: "#05060f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${interTight.variable} ${geistMono.variable} ${instrument.variable} antialiased`}>
      <head>
        {/* Skip the intro for the rest of the visit, before anything paints. */}
        <script dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('np-intro')==='1')document.documentElement.setAttribute('data-intro-seen','')}catch(e){}" }} />
        <noscript>
          <style>{".intro{display:none!important}"}</style>
        </noscript>
      </head>
      <body className="min-h-screen">
        <a
          href="#main"
          className="fixed left-3 top-3 z-[70] -translate-y-20 rounded-[26px] bg-white px-4 py-2 text-sm font-semibold text-black transition focus:translate-y-0"
        >
          Skip to content
        </a>
        <Intro />
        <Ambient />
        <SmoothScroll />
        <Cursor />
        <NavIsland />
        <SitePalette />
        <main id="main">{children}</main>
        <Footer />
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
