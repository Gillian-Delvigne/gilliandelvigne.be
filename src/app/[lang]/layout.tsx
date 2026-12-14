import type { Viewport, Metadata } from "next";
import { getTranslations } from "next-intl/server";
import "../globals.css";
import { getPageLocale } from "@/lib/getPageLocale";
import { LOCALES, ogLocales } from "@/content";
import { SITE } from "@/data/site";
import { SiteDocument } from "@/components/layout/SiteDocument";

export const viewport: Viewport = { viewportFit: "cover" };

export const generateStaticParams = () => {
    return LOCALES.map((lang) => ({ lang }));
};

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("Meta");
    const locale = await getPageLocale();

    return {
        metadataBase: SITE.url,
        title: {
            default: t("title"),
            template: `%s · ${SITE.name}`,
        },
        description: t("description"),
        openGraph: {
            siteName: SITE.name,
            locale: ogLocales[locale],
        },
    };
}

export const dynamicParams = false;

export default function RootLayout({ children }: LayoutProps<"/[lang]">) {
    return <SiteDocument>{children}</SiteDocument>;
}
