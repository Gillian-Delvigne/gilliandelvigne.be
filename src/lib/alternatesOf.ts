import { DEFAULT_LOCALE, isLocale, type Locale } from "@/content/";
import { getPathname } from "@/i18n/navigation";

type Languages = Partial<Record<Locale | "x-default", string>>;
export type Href = Parameters<typeof getPathname>[0]["href"];
type Hrefs = Partial<Record<Locale, Href>>;
interface Alternates {
    canonical: string;
    languages: Languages;
}

export const alternatesOf = (hrefs: Hrefs, locale: Locale): Alternates => {
    const href = hrefs[locale];
    if (!href) throw new Error(`locale ${locale} is missing`);

    const canonical = getPathname({ locale, href });
    const languages: Languages = {};
    Object.entries(hrefs).forEach(([loc, ref]) => {
        if (!isLocale(loc)) return;
        languages[loc] = getPathname({ locale: loc, href: ref });
    });
    if (hrefs[DEFAULT_LOCALE])
        languages["x-default"] = languages[DEFAULT_LOCALE];
    return {
        canonical,
        languages,
    };
};
