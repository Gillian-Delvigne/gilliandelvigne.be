import type { Viewport, Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { lang } from "next/root-params";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import "../globals.css";
import { LOCALES } from "@/content";
import { DEFAULT_LOCALE, isLocale, ogLocale } from "@/content/locales";
import { getNavItems } from "@/data/nav";
import { SITE } from "@/data/site";
import SiteNav from "@/components/layout/SiteNav";
import Footer from "@/components/layout/Footer";
import Halo from "@/components/layout/Halo";

export const viewport: Viewport = { viewportFit: "cover" };

const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin"],
    style: ["normal", "italic"],
    display: "swap",
    axes: ["opsz"],
});

const ibmPlexMono = IBM_Plex_Mono({
    weight: ["400", "500", "600"],
    variable: "--font-ibm-mono",
    subsets: ["latin"],
});

export const generateStaticParams = () => {
    return LOCALES.map((lang) => ({ lang }));
};

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("Meta");
    const language = await lang();
    const locale = isLocale(language) ? language : DEFAULT_LOCALE;

    return {
        metadataBase: SITE.url,
        title: {
            default: t("title"),
            template: `%s · ${SITE.name}`,
        },
        description: t("description"),
        openGraph: {
            siteName: SITE.name,
            locale: ogLocale[locale],
        },
    };
}

export const dynamicParams = false;

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
    const navItems = await getNavItems();
    const language = await lang();

    return (
        <html
            lang={language}
            className={`${inter.variable} ${ibmPlexMono.variable} min-h-screen antialiased scrollbar-gutter-stable`}
        >
            <body className="flex flex-col min-h-screen">
                <Halo />
                <NextIntlClientProvider>
                    <SiteNav items={navItems} />
                    <main className="grow">{children}</main>
                    <Footer />
                </NextIntlClientProvider>
            </body>
        </html>
    );
}
