import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getPageLocale } from "@/lib/getPageLocale";
import {
    LOCALES,
    getCategories,
    getCategory,
    getCategoryTranslation,
    getPostsInCategory,
    isLocale,
    type Locale,
} from "@/content";
import { alternatesOf, type Href } from "@/lib/alternatesOf";
import getCrumbs from "@/data/crumbs";
import PageFrame from "@/components/layout/PageFrame";
import Mdx from "@/components/ui/Mdx";
import Prose from "@/components/ui/Prose";
import { CategoryNav } from "@/components/ui/CategoryNav";
import { PostCard } from "@/components/ui/PostCard";

export const generateStaticParams = () =>
    LOCALES.flatMap((lang) =>
        getCategories(lang).map(({ slug }) => ({ lang, category: slug })),
    );

export async function generateMetadata({
    params,
}: {
    params: Promise<{ category: string }>;
}): Promise<Metadata> {
    const locale = await getPageLocale();
    const { category } = await params;
    const cat = getCategory(locale, category);
    if (!cat) return {};

    const hrefs = Object.fromEntries(
        LOCALES.flatMap((loc): [Locale, Href][] => {
            const item = getCategoryTranslation(cat, loc);
            return item
                ? [
                      [
                          loc,
                          {
                              pathname: "/blog/[category]",
                              params: {
                                  category: item.slug,
                              },
                          },
                      ],
                  ]
                : [];
        }),
    );

    return {
        title: cat.title,
        description: cat.dek,
        alternates: alternatesOf(hrefs, locale),
    };
}

const BlogCategory = async ({
    params,
}: PageProps<"/[lang]/blog/[category]">) => {
    const { lang, category } = await params;
    if (!isLocale(lang)) return notFound();

    const cat = getCategory(lang, category);
    if (!cat) return notFound();

    const posts = getPostsInCategory(lang, cat.slug);
    const t = await getTranslations("Empty");
    const crumbs = await getCrumbs("blog", {
        label: cat.title,
        href: { pathname: "/blog/[category]", params: { category: cat.slug } },
    });

    return (
        <PageFrame title={cat.title} dek={cat.dek} breadcrumb={crumbs}>
            <Prose>
                <Mdx code={cat.description} />
            </Prose>
            <div className="flex flex-col gap-6">
                <CategoryNav locale={lang} current={cat.slug} />
                {posts.length > 0 ? (
                    <div className="flex max-w-(--width-post-list) flex-col gap-4">
                        {posts.map((post) => (
                            <PostCard
                                key={post.slug}
                                post={post}
                                category={cat.title}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="text-dim">{t("category")}</p>
                )}
            </div>
        </PageFrame>
    );
};

export default BlogCategory;
