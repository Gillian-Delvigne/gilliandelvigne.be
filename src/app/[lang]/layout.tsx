import type { Viewport, Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import "../globals.css";
import { getPageLocale } from "@/lib/getPageLocale";
import { LOCALES, ogLocales } from "@/content";
import { getNavItems } from "@/data/nav";
import { SITE } from "@/data/site";
import SiteNav from "@/components/layout/SiteNav";
import { Footer } from "@/components/layout/Footer";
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

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
    const navItems = await getNavItems();
    const locale = await getPageLocale();

    return (
        <html
            lang={locale}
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
