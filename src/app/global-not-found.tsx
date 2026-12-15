import "./globals.css";
import type { Metadata, Viewport } from "next";
import { getTranslations } from "next-intl/server";
import { SITE } from "@/data/site";
import { SiteDocument } from "@/components/layout/SiteDocument";
import Button from "@/components/ui/Button";
import RequestedPath from "@/components/ui/RequestedPath";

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
        <SiteDocument mainClassName="flex flex-col">
            <div className="shell flex flex-1 items-center py-16">
                <div>
                    <p className="mb-6 font-mono text-4xl leading-display font-medium text-dim tabular-nums">
                        <span className="sr-only">{t("code")} </span>404
                    </p>
                    <h1 className="font-semibold text-xl md:text-2xl leading-title tracking-title text-balance">
                        {t("title")}
                    </h1>
                    <RequestedPath className="mt-2 font-mono text-sm leading-ui text-dim break-all" />
                    <p className="mt-3 max-w-(--measure-dek) text-lg leading-body text-dim text-pretty">
                        {t("dek")}
                    </p>
                    <div className="mt-7 flex flex-wrap gap-3">
                        <Button variant="primary" href="/">
                            {t("home")}
                        </Button>
                        <Button href="/portfolio">{t("projects")}</Button>
                    </div>
                </div>
            </div>
        </SiteDocument>
    );
};

export default GlobalNotFound;
