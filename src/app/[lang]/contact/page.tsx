import type { Metadata } from "next";
import { alternatesOf } from "@/lib/alternatesOf";
import { getPageLocale } from "@/lib/getPageLocale";
import { isLocale } from "@/content";
import { getTranslations } from "next-intl/server";
import { getNavItem } from "@/data/nav";
import getCrumbs from "@/data/crumbs";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import PageHeading from "@/components/layout/PageHeading";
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

    // The only page whose title sits beside its content, not above it:
    // the left column holds the heading itself (T-113, journal 0a).
    return (
        <div className="shell grid gap-8 pt-10 pb-24 md:pb-32 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-16">
            <header>
                <Breadcrumb crumbs={await getCrumbs("contact")} />
                <PageHeading title={pageInfo.label} dek={pageInfo.dek} />
            </header>
            <ContactForm submitAction={handleSubmit.bind(null, lang)} />
        </div>
    );
}
