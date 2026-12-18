import type { Metadata } from "next";
import { Geist_Mono, Battambang, Plus_Jakarta_Sans } from "next/font/google";
import { getLocale } from "@/lib/i18n/server";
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

export const metadata: Metadata = {
  title: "Bongkar CV - Your Career, Beautifully Presented",
  description: "AI-assisted CV and portfolio builder.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const theme = await getTheme();
  return (
    <html
      lang={locale}
      className={`${theme === "light" ? "light " : ""}${jakarta.variable} ${khmer.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
