import type { Metadata } from "next";
import { alternatesOf } from "@/lib/alternatesOf";
import { getPageLocale } from "@/lib/getPageLocale";
import { isLocale } from "@/content";
import { getTranslations } from "next-intl/server";
import { getNavItem } from "@/data/nav";
import getCrumbs from "@/data/crumbs";
import PageFrame from "@/components/layout/PageFrame";
import ContactForm from "@/components/forms/ContactForm";
import handleSubmit from "@/app/[lang]/contact/action";

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getPageLocale();
    const t = await getTranslations("Nav");

    return {
        title: t("contact.label"),
        description: t("contact.meta"),
        alternates: alternatesOf({ fr: "/contact", en: "/contact" }, locale),
    };
}

export default async function Contact({
    params,
}: PageProps<"/[lang]/contact">) {
    const pageInfo = await getNavItem("contact");
    const { lang } = await params;
    if (!isLocale(lang)) return;

    return (
        <PageFrame
            title={pageInfo.label}
            dek={pageInfo.dek}
            breadcrumb={await getCrumbs("contact")}
        >
            <ContactForm submitAction={handleSubmit.bind(null, lang)} />
        </PageFrame>
    );
}
