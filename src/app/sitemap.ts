import type { MetadataRoute } from "next";
import { type StaticPathname, routing } from "@/i18n/routing";
import { getProjects, LOCALES, getPosts, getCategories } from "@/content";
import {
    projectHrefs,
    postHrefs,
    categoryHrefs,
    staticHrefs,
} from "@/data/hrefs";
import { alternatesOf } from "@/lib/alternatesOf";
import { SITE } from "@/data/site";
import type { Hrefs } from "@/types/navigation";

interface Source {
    hrefs: Hrefs;
    lastModified?: string;
}

export default function sitemap(): MetadataRoute.Sitemap {
    const staticPages = Object.keys(routing.pathnames).filter(
        (path) => !path.includes("["),
    ) as StaticPathname[];

    const entries = LOCALES.flatMap((locale) => {
        const statSources: Source[] = staticPages.map((path) => ({
            hrefs: staticHrefs(path),
        }));
        const projSources: Source[] = getProjects(locale).map((project) => ({
            hrefs: projectHrefs(project),
        }));
        const postSources: Source[] = getPosts(locale).map((post) => ({
            hrefs: postHrefs(post),
            lastModified: post.date,
        }));
        const catSources: Source[] = getCategories(locale).map((category) => ({
            hrefs: categoryHrefs(category),
        }));
        return [...statSources, ...projSources, ...postSources, ...catSources].map(
            ({ hrefs, lastModified }) => ({
                ...alternatesOf(hrefs, locale),
                lastModified,
            }),
        );
    });

    return entries.map(({ canonical, languages, lastModified }) => {
        const url = new URL(canonical, SITE.url).href;
        const absLanguages = Object.fromEntries(
            Object.entries(languages).map(([key, path]) => {
                return [key, new URL(path, SITE.url).href];
            }),
        );
        return { url, lastModified, alternates: { languages: absLanguages } };
    });
}
