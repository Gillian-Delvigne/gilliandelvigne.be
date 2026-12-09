import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { getPageLocale } from "@/lib/getPageLocale";
import getCrumbs from "@/data/crumbs";
import {
    findCatAndSlugByLocale,
    getCategory,
    getPost,
    getPosts,
    getPostTranslation,
} from "@/content";
import { isLocale, LOCALES, type Locale } from "@/content";
import { alternatesOf, type Href } from "@/lib/alternatesOf";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import PageHeading from "@/components/layout/PageHeading";
import { Dot } from "@/components/ui/Dot";
import { permanentRedirect } from "@/i18n/navigation";
import Mdx from "@/components/ui/Mdx";
import Prose from "@/components/ui/Prose";

export const generateStaticParams = () => {
    const posts = LOCALES.flatMap((locale) =>
        getPosts(locale).map(({ category, slug }) => ({ category, slug })),
    );
    return LOCALES.flatMap((lang) => posts.map((post) => ({ lang, ...post })));
};

export async function generateMetadata({
    params,
}: {
    params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
    const locale = await getPageLocale();
    const { category, slug } = await params;
    const cat = getCategory(locale, category);
    const post = cat && getPost(locale, cat.slug, slug);
    if (!post) return {};

    const hrefs = Object.fromEntries(
        LOCALES.flatMap((loc): [Locale, Href][] => {
            const other = getPostTranslation(post, loc);
            return other
                ? [
                      [
                          loc,
                          {
                              pathname: "/blog/[category]/[slug]",
                              params: {
                                  slug: other.slug,
                                  category: other.category,
                              },
                          },
                      ],
                  ]
                : [];
        }),
    );

    return {
        title: post.title,
        description: post.dek,
        alternates: alternatesOf(hrefs, locale),
    };
}

export default async function BlogPost({
    params,
}: PageProps<"/[lang]/blog/[category]/[slug]">) {
    const { lang, category, slug } = await params;

    if (!isLocale(lang)) return notFound();
    const cat = getCategory(lang, category);
    const post = cat && getPost(lang, cat.slug, slug);
    if (!cat || !post) {
        const result = findCatAndSlugByLocale(slug, category, lang);
        if (!result) return notFound();
        const { twinSlug, twinCat } = result;
        return permanentRedirect({
            href: {
                pathname: "/blog/[category]/[slug]",
                params: { slug: twinSlug, category: twinCat },
            },
            locale: lang,
        });
    }

    const crumbs = await getCrumbs(
        "blog",
        {
            label: cat.title,
            href: {
                pathname: "/blog/[category]",
                params: { category: cat.slug },
            },
        },
        {
            label: post.title,
            href: {
                pathname: "/blog/[category]/[slug]",
                params: { category: cat.slug, slug: post.slug },
            },
        },
    );

    const format = await getFormatter({ locale: lang });
    const t = await getTranslations("Post");
    const date = format.dateTime(new Date(post.date), {
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    return (
        <div className="shell pt-10 pb-24 md:pb-32">
            <Breadcrumb crumbs={crumbs} />
            <PageHeading title={post.title} dek={post.dek} />
            <p className="mt-4 flex items-center gap-2 font-mono text-xs text-dim">
                <time dateTime={post.date}>{date}</time>
                <Dot />
                {t("readingTime", { minutes: post.metadata.readingTime })}
            </p>
            <div className="mt-12">
                <Prose>
                    <Mdx code={post.content} />
                </Prose>
            </div>
        </div>
    );
}
