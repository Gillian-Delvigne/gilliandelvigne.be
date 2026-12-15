import type { Metadata } from "next";
import { getPageLocale } from "@/lib/getPageLocale";
import { alternatesOf } from "@/lib/alternatesOf";
import { notFound } from "next/navigation";
import { permanentRedirect } from "@/i18n/navigation";
import {
    LOCALES,
    isLocale,
    getProject,
    findSlugInLocale,
    getAllProjectSlugs,
} from "@/content";
import getCrumbs from "@/data/crumbs";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import PageHeading from "@/components/layout/PageHeading";
import Mdx from "@/components/ui/Mdx";
import Prose from "@/components/ui/Prose";
import ProjectNext from "@/components/layout/ProjectNext";
import { ProjectRail } from "@/components/ui/ProjectRail";
import { ProjectMedia } from "@/components/ui/ProjectMedia";
import { DiagramProvider } from "@/components/ui/DiagramProvider";
import { pickDiagrams } from "@/diagrams/server";
import type { DiagramName } from "@/diagrams/types";
import { projectHrefs } from "@/data/hrefs";

export async function generateStaticParams() {
    return LOCALES.flatMap((lang) =>
        getAllProjectSlugs().map((slug) => ({ lang, slug })),
    );
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const locale = await getPageLocale();
    const { slug } = await params;
    const project = getProject(locale, slug);
    if (!project) return {};

    return {
        title: project.title,
        description: project.dek,
        alternates: alternatesOf(projectHrefs(project), locale),
    };
}

export default async function Page({
    params,
}: PageProps<"/[lang]/portfolio/[slug]">) {
    const { lang, slug } = await params;

    if (!isLocale(lang)) return notFound();
    const project = getProject(lang, slug);
    if (!project) {
        const targetSlug = findSlugInLocale(slug, lang);
        if (!targetSlug) return notFound();
        return permanentRedirect({
            href: {
                pathname: "/portfolio/[slug]",
                params: { slug: targetSlug },
            },
            locale: lang,
        });
    }

    const crumbs = await getCrumbs("portfolio", {
        label: project.title,
        href: {
            pathname: "/portfolio/[slug]",
            params: { slug: project.slug },
        },
    });

    /* Velite has listed and checked the diagrams of the gallery and the
       body: the page sends each of them once. */
    const diagrams = pickDiagrams(project.diagrams as DiagramName[]);

    return (
        <div className="shell pt-10 pb-24 md:pb-32">
            <Breadcrumb crumbs={crumbs} />

            <DiagramProvider diagrams={diagrams}>
                <div className="grid gap-y-16 lg:grid-cols-12 lg:gap-x-8">
                    <div className="lg:col-span-7 lg:row-start-1">
                        <PageHeading title={project.title} dek={project.dek} />
                        <ProjectMedia
                            title={project.title}
                            gallery={project.media?.gallery ?? []}
                        />
                    </div>
                    <ProjectRail project={project} />

                    <div className="lg:col-span-7 lg:row-start-2">
                        <Prose>
                            <Mdx code={project.description} />
                        </Prose>
                    </div>
                    <div className="lg:col-span-12 py-16">
                        <ProjectNext
                            locale={lang}
                            slug={project.slug}
                            title={project.title}
                        />
                    </div>
                </div>
            </DiagramProvider>
        </div>
    );
}
