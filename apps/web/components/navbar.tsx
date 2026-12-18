import Link from "next/link";

import { LanguageSwitcher } from "@/components/language-switcher";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileMenu } from "@/components/mobile-menu";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n/server";
import { getTheme } from "@/lib/theme-server";
import { cn } from "@/lib/utils";

export async function Navbar() {
  const { locale, t } = await getDictionary();
  const theme = await getTheme();
  const themeLabels = { toLight: t.nav.toLight, toDark: t.nav.toDark };
  const links = [
    { href: "/#features", label: t.nav.features },
    { href: "/#templates", label: t.nav.templates },
    { href: "/dashboard", label: t.nav.myCvs },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/50 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6"
      >
        <Link href="/" aria-label={t.nav.home}>
          <Logo />
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher locale={locale} label={t.nav.language} />
          <ThemeToggle theme={theme} labels={themeLabels} />
          <Link href="/dashboard" className={cn(buttonVariants())}>
            {t.nav.cta}
          </Link>
        </div>

        <div className="flex items-center gap-1.5 md:hidden">
          <LanguageSwitcher locale={locale} label={t.nav.language} />
          <ThemeToggle theme={theme} labels={themeLabels} />
          <MobileMenu
            links={links}
            cta={t.nav.cta}
            openLabel={t.nav.openMenu}
            closeLabel={t.nav.closeMenu}
          />
        </div>
      </nav>
    </header>
  );
}
