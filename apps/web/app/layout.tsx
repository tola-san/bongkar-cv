import type { Metadata, Viewport } from "next";
import { Geist_Mono, Battambang, Plus_Jakarta_Sans } from "next/font/google";
import { getDictionary } from "@/lib/i18n/server";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getTheme } from "@/lib/theme-server";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const khmer = Battambang({
  variable: "--font-khmer",
  subsets: ["khmer"],
  weight: ["400", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  const { title, description, keywords, ogLocale, geoRegion, geoPlace } = t.meta;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,
    keywords,
    applicationName: SITE_NAME,
    alternates: {
      canonical: "/",
      // Cambodia-only targeting: both languages are for the KH market.
      languages: { "km-KH": "/", "en-KH": "/", "x-default": "/" },
    },
    other: { "geo.region": geoRegion, "geo.placename": geoPlace },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url: "/",
      locale: ogLocale,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const theme = await getTheme();
  return {
    themeColor: theme === "light" ? "#f7f8fa" : "#0b0f19",
    colorScheme: theme,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { t } = await getDictionary();
  const theme = await getTheme();
  return (
    <html
      lang={t.meta.htmlLang}
      className={`${theme === "light" ? "light " : ""}${jakarta.variable} ${khmer.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
