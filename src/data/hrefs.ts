import type { Href, Hrefs } from "@/types/navigation";
import {
    LOCALES,
    getPostTranslation,
    getProjectTranslation,
    getCategoryTranslation,
    type Category,
    type Locale,
    type Post,
    type Project,
} from "@/content";
import type { StaticPathname } from "@/i18n/routing";

const generateHrefs = (hrefFor: (loc: Locale) => Href | undefined): Hrefs => {
    return Object.fromEntries(
        LOCALES.flatMap((loc): [Locale, Href][] => {
            const href = hrefFor(loc);
            return href ? [[loc, href]] : [];
        }),
    );
};

export const projectHrefs = (project: Project): Hrefs =>
    generateHrefs((loc) => {
        const other = getProjectTranslation(project, loc);
        return other
            ? {
                  pathname: "/portfolio/[slug]",
                  params: { slug: other.slug },
              }
            : undefined;
    });

export const categoryHrefs = (category: Category): Hrefs =>
    generateHrefs((loc) => {
        const other = getCategoryTranslation(category, loc);
        return other
            ? {
                  pathname: "/blog/[category]",
                  params: { category: other.slug },
              }
            : undefined;
    });

export const postHrefs = (post: Post): Hrefs =>
    generateHrefs((loc) => {
        const other = getPostTranslation(post, loc);
        return other
            ? {
                  pathname: "/blog/[category]/[slug]",
                  params: { category: other.category, slug: other.slug },
              }
            : undefined;
    });

export const staticHrefs = (path: StaticPathname): Hrefs =>
    generateHrefs(() => path);
