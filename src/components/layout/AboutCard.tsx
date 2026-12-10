import Image from "next/image";
import { getTranslations } from "next-intl/server";
import portrait from "@/assets/portrait.jpg";
import type { Locale } from "@/content";
import { SITE } from "@/data/site";
import { IconArrowRight } from "@/components/icons/icons";
import Button from "@/components/ui/Button";
import BrandMark from "./BrandMark";

const PORTRAIT_SIZES = "(min-width: 40rem) 24rem, 6rem";
const PORTRAIT_QUALITY = 90;

export const AboutCard = async ({ lang }: { lang: Locale }) => {
    const t = await getTranslations("About.card");
    const tCta = await getTranslations("Cta");

    return (
        <section aria-labelledby="card-heading" className="about-card">
            <Image
                src={portrait}
                alt={t("alt")}
                sizes={PORTRAIT_SIZES}
                quality={PORTRAIT_QUALITY}
                placeholder="blur"
                className="about-card-photo"
            />
            <header className="about-card-head">
                <h2 id="card-heading" className="sr-only">
                    {SITE.author}
                </h2>
                <BrandMark className="h-auto w-full self-start text-ink sm:h-brand sm:w-auto" />
                <p className="font-mono font-medium text-2xs leading-body tracking-label uppercase text-dim">
                    {t("role")}
                </p>
            </header>
            <div className="about-card-text">
                <p className="max-w-(--measure-prose) text-base leading-body text-dim">
                    {t("body")}
                </p>
                <p className="mt-3 max-w-(--measure-prose) text-base leading-body text-ink">
                    {t("shift")}
                </p>
                <p className="mt-5 text-sm leading-body text-dim">
                    {tCta("ask")}
                </p>
            </div>
            <div className="about-card-action flex flex-wrap gap-3">
                <Button
                    href="/contact"
                    variant="primary"
                    className="max-sm:w-full max-sm:justify-center"
                >
                    {tCta("contact")}
                    <IconArrowRight className="size-icon-xs" />
                </Button>
                <Button
                    href={`/cv/${lang}/cv-delvigne-${lang}.pdf`}
                    download
                    className="max-sm:w-full max-sm:justify-center"
                >
                    {t("cv")}
                    <IconArrowRight className="size-icon-xs rotate-90" />
                </Button>
            </div>
        </section>
    );
};
