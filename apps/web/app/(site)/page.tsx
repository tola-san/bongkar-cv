import Link from "next/link";

import {
  AiShowcase,
  Features,
  FinalCta,
  Footer,
  HowItWorks,
  Templates,
} from "@/components/landing/sections";
import DotGrid from "@/components/DotGrid";
import { getDictionary } from "@/lib/i18n/server";
import { getTheme } from "@/lib/theme-server";

export default async function Home() {
  const { t } = await getDictionary();
  const light = (await getTheme()) === "light";
  return (
    <main className="flex flex-col">
      <section className="relative isolate overflow-hidden border-b border-border">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <DotGrid
            baseColor={light ? "#cbd5c0" : "#3a3446"}
            activeColor={light ? "#5fa800" : "#c6f36b"}
            shape="circle"
            dotSize={3}
            gap={18}
            proximity={140}
            strength={1}
            bounce={0.6}
            tension={0.4}
            returnDuration={0.8}
            shockRadius={320}
            shockStrength={5}
            swell={0.8}
            stretch={0.5}
            glow={0.5}
            fade={0.35}
            intro
          />
        </div>
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl flex-col items-start justify-center gap-6 px-6 py-20">
          <h1 className="max-w-2xl text-5xl font-semibold leading-tight tracking-tight">
            {t.home.titleLead}{" "}
            <span className="text-brand">{t.home.titleAccent}</span>
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            {t.home.subtitle}
          </p>
          <Link
            href="/dashboard"
            className="rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground transition hover:brightness-95"
          >
            {t.home.cta}
          </Link>
        </div>
      </section>
      <HowItWorks t={t.home} />
      <Features t={t.home} />
      <Templates t={t.home} />
      <AiShowcase t={t.home} />
      <FinalCta t={t.home} />
      <Footer t={t.home} />
    </main>
  );
}
