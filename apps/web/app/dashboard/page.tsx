import type { Metadata } from "next";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getDictionary } from "@/lib/i18n/server";
import { getTheme } from "@/lib/theme-server";

export const metadata: Metadata = { title: "My CVs - Bongkar CV" };

export default async function DashboardPage() {
  const { t, locale } = await getDictionary();
  const theme = await getTheme();
  return (
    <main>
      <DashboardShell t={t} locale={locale} theme={theme} />
    </main>
  );
}
