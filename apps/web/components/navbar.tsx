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
                className="relative inline-block py-1 text-sm text-muted-foreground transition-all duration-200 hover:-translate-y-0.5 hover:text-foreground focus-visible:text-foreground focus-visible:outline-none after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-brand after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 focus-visible:after:scale-x-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:after:transition-none"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <LanguageSwitcher
            locale={locale}
            label={t.nav.language}
            className="hidden md:inline-flex"
          />
          <ThemeToggle theme={theme} labels={themeLabels} />
          <Link
            href="/dashboard"
            className={cn(buttonVariants(), "hidden md:inline-flex")}
          >
            {t.nav.cta}
          </Link>
          <MobileMenu
            links={links}
            cta={t.nav.cta}
            openLabel={t.nav.openMenu}
            closeLabel={t.nav.closeMenu}
            locale={locale}
            languageLabel={t.nav.language}
          />
        </div>
      </nav>
    </header>
  );
}
