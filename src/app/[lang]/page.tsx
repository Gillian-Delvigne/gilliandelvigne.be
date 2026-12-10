import type { Metadata } from "next";
import { alternatesOf } from "@/lib/alternatesOf";
import { isLocale } from "@/content";
import { notFound } from "next/navigation";
import FeaturedProjects from "@/components/layout/FeaturedProjects";
import HomeHero from "@/components/layout/HomeHero";
import HomeColumns from "@/components/layout/HomeColumns";
import { getPageLocale } from "@/lib/getPageLocale";

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getPageLocale();
    return {
        alternates: alternatesOf({ fr: "/", en: "/" }, locale),
    };
}

const Home = async ({ params }: PageProps<"/[lang]">) => {
    const { lang } = await params;
    if (!isLocale(lang)) return notFound();
    return (
        <div className="shell flex flex-col gap-28 pb-24 md:pb-32">
            <HomeHero />
            <FeaturedProjects locale={lang} />
            <HomeColumns />
        </div>
    );
};

export default Home;
