import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getProjects, type Locale } from "@/content";
import { OFFERS } from "@/data/offers";
import { projectsOf } from "@/lib/offers";
import { IconOpen } from "@/components/icons/icons";
import { CONTACT_CN } from "@/components/ui/links";

export const HomeOffers = async ({ locale }: { locale: Locale }) => {
    const t = await getTranslations("Home.offers");
    const tCta = await getTranslations("Cta");
    const allProjects = getProjects(locale);

    return (
        <section aria-labelledby="offers-heading">
            <p className="mb-2.5 font-mono text-2xs font-semibold tracking-label text-dim uppercase">
                {t("kicker")}
            </p>
            <h2
                id="offers-heading"
                className="mb-2.5 text-xl leading-title font-semibold tracking-title"
            >
                {t("title")}
            </h2>
            <p className="max-w-(--measure-prose) text-dim">{t("dek")}</p>
            {OFFERS.length > 0 && (
                <ul className="mt-7 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
                    {OFFERS.map((offer) => {
                        const { name, projects } = offer;
                        const relatedProjects = projectsOf(
                            projects,
                            allProjects,
                        );

                        return (
                            <li
                                key={name}
                                className="border-t border-(--line-soft) pt-4"
                            >
                                <h3 className="text-base leading-ui font-semibold">
                                    {t(`items.${name}.title`)}
                                </h3>
                                <p className="mt-1 text-sm leading-body text-dim">
                                    {t(`items.${name}.body`)}
                                </p>
                                {relatedProjects.length > 0 && (
                                    <ul className="mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1.5">
                                        {relatedProjects.map((proj) => (
                                            <li key={proj.slug}>
                                                <Link
                                                    href={{
                                                        pathname:
                                                            "/portfolio/[slug]",
                                                        params: {
                                                            slug: proj.slug,
                                                        },
                                                    }}
                                                    className="inline-flex items-center gap-1.5 text-sm text-ink transition-colors duration-(--dur-micro) hover:text-brand focus-visible:outline-2 focus-visible:outline-brand pointer-coarse:min-h-(--size-target)"
                                                >
                                                    {proj.short ?? proj.title}
                                                    <IconOpen className="size-icon-xs text-brand" />
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
            <p className="mt-16 text-sm text-dim max-w-120">
                <span>{tCta("ask")}</span>{" "}
                <Link href="/contact" className={CONTACT_CN}>
                    {tCta("contact")}
                </Link>
            </p>
        </section>
    );
};
