import "server-only";
import { cookies } from "next/headers";

import { DEFAULT_THEME, THEME_COOKIE, isTheme, type Theme } from "./theme";

export async function getTheme(): Promise<Theme> {
  const v = (await cookies()).get(THEME_COOKIE)?.value;
  return isTheme(v) ? v : DEFAULT_THEME;
}
