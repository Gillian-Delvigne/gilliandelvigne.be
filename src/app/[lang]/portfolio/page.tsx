import type { Metadata } from "next";
import { alternatesOf } from "@/lib/alternatesOf";
import { getPageLocale } from "@/lib/getPageLocale";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getProjects, isLocale } from "@/content";
import { getNavItem, countProjects } from "@/data/nav";
import getCrumbs from "@/data/crumbs";
import PageFrame from "@/components/layout/PageFrame";
import ProjectCard from "@/components/ui/ProjectCard";
import DifficultyLegend from "@/components/ui/DifficultyLegend";
import { getProfile, LEGEND_PROJECT } from "@/content/difficulty";
import DifficultyFigure from "@/components/ui/DifficultyFigure";
import { FIELD_OF } from "@/content/fields";
import ProjectFilter from "@/components/ui/ProjectFilter";
import ProjectFilterView from "@/components/ui/ProjectFilterView";
import type { FieldCard } from "@/types/portfolio";

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getPageLocale();
    const t = await getTranslations("Nav");

    return {
        title: t("portfolio.label"),
        description: t("portfolio.dek", { count: await countProjects() }),
        alternates: alternatesOf(
            { fr: "/portfolio", en: "/portfolio" },
            locale,
        ),
    };
}

export default async function Portfolio({
    params,
}: PageProps<"/[lang]/portfolio">) {
    const { lang } = await params;
    if (!isLocale(lang)) return notFound();

    const pageInfo = await getNavItem("portfolio");
    const projects = getProjects(lang);
    const t = await getTranslations("Empty");
    const legendProfile = getProfile(LEGEND_PROJECT);
    const cards = projects.map(
        (project): FieldCard => ({
            key: project.slug,
            field: FIELD_OF[project.category],
            card: <ProjectCard project={project} />,
        }),
    );

    return (
        <PageFrame
            title={pageInfo.label}
            dek={pageInfo.dek}
            breadcrumb={await getCrumbs("portfolio")}
            aside={
                legendProfile && <DifficultyFigure profile={legendProfile} />
            }
        >
            {cards.length > 0 ? (
                <Suspense
                    fallback={<ProjectFilterView cards={cards} choice="all" />}
                >
                    <ProjectFilter cards={cards} />
                </Suspense>
            ) : (
                <p className="text-dim">{t("projects")}</p>
            )}
            <DifficultyLegend />
        </PageFrame>
    );
}
