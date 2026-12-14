import "./globals.css";
import type { Metadata, Viewport } from "next";
import { getTranslations } from "next-intl/server";
import { SITE } from "@/data/site";
import { SiteDocument } from "@/components/layout/SiteDocument";
import PageHeading from "@/components/layout/PageHeading";
import Button from "@/components/ui/Button";

export const viewport: Viewport = { viewportFit: "cover" };

export const generateMetadata = async (): Promise<Metadata> => {
    const t = await getTranslations("NotFound");
    return {
        title: `${t("meta")} · ${SITE.name}`,
        description: t("dek"),
    };
};

const GlobalNotFound = async () => {
    const t = await getTranslations("NotFound");
    return (
        <SiteDocument>
            <header className="shell pt-10 pb-7">
                <p className="mb-6 font-mono text-2xs font-medium tracking-label text-dim uppercase">
                    {t("kicker")}
                </p>
                <PageHeading title={t("title")} dek={t("dek")} />
            </header>
            <section className="shell pb-24 md:pb-32">
                <div className="flex flex-wrap gap-3">
                    <Button variant="primary" href="/">
                        {t("home")}
                    </Button>
                    <Button href="/portfolio">{t("projects")}</Button>
                </div>
            </section>
        </SiteDocument>
    );
};

export default GlobalNotFound;
