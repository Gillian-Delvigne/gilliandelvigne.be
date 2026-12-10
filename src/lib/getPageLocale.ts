import { lang } from "next/root-params";
import { isLocale, DEFAULT_LOCALE, type Locale } from "@/content/locales";

export const getPageLocale = async (): Promise<Locale> => {
    const language = await lang();
    return isLocale(language) ? language : DEFAULT_LOCALE;
};
