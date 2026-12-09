import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { isLocale } from "@/content";
import { getNavItem } from "@/data/nav";
import getCrumbs from "@/data/crumbs";
import PageFrame from "@/components/layout/PageFrame";
import { Timeline } from "@/components/ui/timeline/Timeline";
import { AboutCard } from "@/components/layout/AboutCard";
import { alternatesOf } from "@/lib/alternatesOf";
import { getPageLocale } from "@/lib/getPageLocale";

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getPageLocale();
    const t = await getTranslations("Nav");

    return {
        title: t("about.label"),
        description: t("about.meta"),
        alternates: alternatesOf({ fr: "/about", en: "/about" }, locale),
    };
}

export default async function About({ params }: PageProps<"/[lang]/about">) {
    const { lang } = await params;
    if (!isLocale(lang)) return notFound();

    const pageInfo = await getNavItem("about");

    return (
        <PageFrame
            title={pageInfo.label}
            dek={pageInfo.dek}
            breadcrumb={await getCrumbs("about")}
        >
            <Timeline lang={lang} />
            <AboutCard lang={lang} />
        </PageFrame>
    );
}
