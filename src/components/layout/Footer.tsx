import { statSync } from "node:fs";
import path from "node:path";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SITE } from "@/data/site";
import { getPageLocale } from "@/lib/getPageLocale";
import { stackOf } from "@/lib/stackOf";
import { sizeOf } from "@/lib/sizeOf";
import { TEXT_LINK_CN, BAR_LINK_CN } from "../ui/links";
import pkg from "../../../package.json";
import BrandMark from "./BrandMark";
import { RevealOnView } from "../ui/RevealOnView";
import { Tag } from "../ui/Tag";
import { Dot } from "../ui/Dot";
import { IconOpen } from "../icons/icons";

export const Footer = async () => {
    const locale = await getPageLocale();
    const t = await getTranslations("Footer");
    const format = await getFormatter();
    const stack = stackOf(SITE.stack, pkg);
    const year = new Date().getFullYear();
    const cvName = `cv-delvigne-${locale}.pdf`;
    const cvBytes = statSync(
        path.join(process.cwd(), "public", "cv", locale, cvName),
    ).size;
    const { size, unit } = sizeOf(cvBytes);
    const cvSize = format.number(size, {
        style: "unit",
        unit,
        maximumSignificantDigits: 2,
    });

    return (
        <footer className="border-t border-(--line-soft) pt-12 pb-8 [--brand-dot:var(--brand-solid)]">
            <div className="shell grid gap-x-16 gap-y-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start">
                <RevealOnView>
                    <Link
                        href="/"
                        aria-label={SITE.name}
                        className="inline-flex rounded-xs text-ink"
                    >
                        <BrandMark className="h-brand w-auto" />
                    </Link>
                </RevealOnView>
                <p className="max-w-136 text-sm leading-body text-dim md:col-start-1">
                    {t.rich("process", {
                        link: (chunks) => (
                            <a
                                href={SITE.repo}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={TEXT_LINK_CN}
                            >
                                {chunks}
                            </a>
                        ),
                    })}
                </p>
                {stack.length > 0 && (
                    <div className="md:justify-self-end md:text-right">
                        <p
                            id="site-stack"
                            className="mb-2.5 font-mono text-2xs font-medium tracking-label text-dim uppercase"
                        >
                            {t("stack")}
                        </p>
                        <ul
                            aria-labelledby="site-stack"
                            className="flex flex-wrap gap-1.5 md:justify-end"
                        >
                            {stack.map((tech) => (
                                <li key={tech}>
                                    <Tag>{tech}</Tag>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-(--line-soft) pt-5 font-mono text-2xs font-medium tracking-label text-dim uppercase md:col-span-2">
                    <p className="inline-flex items-center gap-2.5">
                        © {year} {SITE.author} <Dot /> {t("country")}
                    </p>
                    <ul
                        aria-label={t("links")}
                        className="grid w-full grid-cols-2 gap-x-6 gap-y-1 sm:flex sm:w-auto sm:flex-wrap"
                    >
                        <li>
                            <a
                                href={`/cv/${locale}/${cvName}`}
                                download
                                className={BAR_LINK_CN}
                            >
                                {/* One flex item for the label, or the gap of the link splits "760 ko" from ")". */}
                                <span>
                                    {t.rich("cv", {
                                        size: cvSize,
                                        // The bar is in caps; the unit keeps its case: « ko », not « KO ».
                                        weight: (chunks) => (
                                            <span className="normal-case">
                                                {chunks}
                                            </span>
                                        ),
                                    })}
                                </span>
                                <IconOpen className="size-icon-xs rotate-90 text-brand" />
                            </a>
                        </li>
                        <li>
                            <a
                                href={SITE.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={BAR_LINK_CN}
                            >
                                GitHub
                                <IconOpen className="size-icon-xs text-brand" />
                            </a>
                        </li>
                        <li>
                            <a
                                href={SITE.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={BAR_LINK_CN}
                            >
                                LinkedIn
                                <IconOpen className="size-icon-xs text-brand" />
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
        </footer>
    );
};
