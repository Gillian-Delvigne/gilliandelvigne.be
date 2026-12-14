import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { inter, ibmPlexMono } from "@/app/fonts";
import { getPageLocale } from "@/lib/getPageLocale";
import { getNavItems } from "@/data/nav";
import SiteNav from "./SiteNav";
import { Footer } from "./Footer";
import Halo from "./Halo";

export const SiteDocument = async ({ children }: { children: ReactNode }) => {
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
};
