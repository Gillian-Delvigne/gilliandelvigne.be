import { getRequestConfig } from "next-intl/server";
import { isLocale } from "@/content";
import { getPageLocale } from "@/lib/getPageLocale";

export default getRequestConfig(async ({ locale: explicit }) => {
    const locale =
        explicit && isLocale(explicit) ? explicit : await getPageLocale();
    return {
        locale,
        messages: (await import(`../../messages/${locale}.json`)).default,
    };
});
