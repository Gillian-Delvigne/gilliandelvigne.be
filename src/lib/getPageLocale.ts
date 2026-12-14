import { headers } from "next/headers";
import { lang } from "next/root-params";
import { isLocale, DEFAULT_LOCALE, type Locale } from "@/content/locales";

const LOCALE_HEADER = "x-next-intl-locale";

export const getPageLocale = async (): Promise<Locale> => {
    const language =
        (await lang()) ?? (await headers()).get(LOCALE_HEADER) ?? "";
    return isLocale(language) ? language : DEFAULT_LOCALE;
};
