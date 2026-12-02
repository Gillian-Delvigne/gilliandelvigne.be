import Image from "next/image";
import { getTranslations } from "next-intl/server";
import portrait from "@/assets/portrait.webp";
import { SITE } from "@/data/site";
import BrandMark from "./BrandMark";

const PORTRAIT_SIZES = "(min-width: 40rem) 14.5rem, 6rem";

export const AboutCard = async () => {
    const t = await getTranslations("About.card");

    return (
        <section aria-labelledby="card-heading" className="about-card">
            <Image
                src={portrait}
                alt={t("alt")}
                sizes={PORTRAIT_SIZES}
                placeholder="blur"
                className="about-card-photo"
            />
            <header className="about-card-head">
                <h2 id="card-heading" className="sr-only">
                    {SITE.author}
                </h2>
                <BrandMark className="h-brand w-auto self-start text-ink" />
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
            </div>
        </section>
    );
};
