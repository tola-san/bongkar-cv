import Link from "next/link";

import {
  AiShowcase,
  Features,
  FinalCta,
  Footer,
  HowItWorks,
  Templates,
} from "@/components/landing/sections";
import Threads from "@/components/Threads";
import { getDictionary } from "@/lib/i18n/server";
import { getTheme } from "@/lib/theme-server";

export default async function Home() {
  const { t } = await getDictionary();
  const light = (await getTheme()) === "light";
  return (
    <main className="flex flex-col">
      <section className="relative isolate overflow-hidden border-b border-border">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <Threads
            color={light ? "#7ccf00" : "#c6f36b"}
            lineCount={70}
            thickness={0.6}
            softness={1.3}
            amplitude={1.4}
            distance={0.4}
            waves={1.05}
            speed={0.5}
            split={0.04}
            fray={0.5}
            angle={25}
            taper={0.85}
            brightness={1.2}
            enableMouseInteraction
            fade={0.35}
            opacity={light ? 0.7 : 0.55}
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
