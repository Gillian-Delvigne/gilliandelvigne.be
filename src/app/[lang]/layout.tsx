import type { Viewport, Metadata } from "next";
import { getTranslations } from "next-intl/server";
import "../globals.css";
import { getPageLocale } from "@/lib/getPageLocale";
import { LOCALES, ogLocales } from "@/content";
import { SITE } from "@/data/site";
import { SiteDocument } from "@/components/layout/SiteDocument";
import { Analytics } from "@vercel/analytics/next";

export const viewport: Viewport = { viewportFit: "cover" };

export const generateStaticParams = () => {
    return LOCALES.map((lang) => ({ lang }));
};

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("Meta");
    const locale = await getPageLocale();
    /* The About page's business card, one per language, exported from the
       validated mockup (specs/mockups/og-image). */
    const image = {
        url: `/og/${locale}.jpg`,
        width: 1200,
        height: 630,
        alt: t("imageAlt"),
    };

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
            images: [image],
        },
        twitter: {
            card: "summary_large_image",
            images: [image],
        },
    };
}

export const dynamicParams = false;

export default function RootLayout({ children }: LayoutProps<"/[lang]">) {
    return (
        <>
            <Analytics />
            <SiteDocument>{children}</SiteDocument>
        </>
    );
}
