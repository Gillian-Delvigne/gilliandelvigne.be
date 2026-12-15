import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { inter, ibmPlexMono } from "@/app/fonts";
import { getPageLocale } from "@/lib/getPageLocale";
import { getNavItems } from "@/data/nav";
import { cn } from "@/lib/cn";
import SiteNav from "./SiteNav";
import { Footer } from "./Footer";
import Halo from "./Halo";

/* `mainClassName` lets one page change how <main> lays out its content
   (the 404 centres itself in the space between menu and footer). */
export const SiteDocument = async ({
    children,
    mainClassName,
}: {
    children: ReactNode;
    mainClassName?: string;
}) => {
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
                    <main className={cn("grow", mainClassName)}>
                        {children}
                    </main>
                    <Footer />
                </NextIntlClientProvider>
            </body>
        </html>
    );
};
