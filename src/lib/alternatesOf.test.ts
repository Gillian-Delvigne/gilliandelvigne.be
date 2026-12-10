import { describe, test, expect } from "vitest";
import { alternatesOf } from "./alternatesOf";

describe("alternatesOf", () => {
    test("root: /", () => {
        expect(alternatesOf({ fr: "/", en: "/" }, "fr")).toEqual({
            canonical: "/fr",
            languages: {
                fr: "/fr",
                en: "/en",
                "x-default": "/fr",
            },
        });
    });
    test("About section", () => {
        expect(alternatesOf({ fr: "/about", en: "/about" }, "fr")).toEqual({
            canonical: "/fr/a-propos",
            languages: {
                fr: "/fr/a-propos",
                en: "/en/about",
                "x-default": "/fr/a-propos",
            },
        });
    });
    test("Project with different slug", () => {
        expect(
            alternatesOf(
                {
                    fr: {
                        pathname: "/portfolio/[slug]",
                        params: { slug: "app-premiers-secours" },
                    },
                    en: {
                        pathname: "/portfolio/[slug]",
                        params: { slug: "first-aid-app" },
                    },
                },
                "en",
            ),
        ).toEqual({
            canonical: "/en/projects/first-aid-app",
            languages: {
                fr: "/fr/projets/app-premiers-secours",
                en: "/en/projects/first-aid-app",
                "x-default": "/fr/projets/app-premiers-secours",
            },
        });
    });
    test("Unique language", () => {
        expect(
            alternatesOf(
                {
                    fr: {
                        pathname: "/blog/[category]/[slug]",
                        params: {
                            category: "c-series",
                            slug: "les-pointeurs-en-c",
                        },
                    },
                },
                "fr",
            ),
        ).toEqual({
            canonical: "/fr/blog/c-series/les-pointeurs-en-c",
            languages: {
                fr: "/fr/blog/c-series/les-pointeurs-en-c",
                "x-default": "/fr/blog/c-series/les-pointeurs-en-c",
            },
        });
    });
    test("Missing language", () => {
        expect(() =>
            alternatesOf(
                {
                    fr: {
                        pathname: "/portfolio/[slug]",
                        params: { slug: "app-premiers-secours" },
                    },
                },
                "en",
            ),
        ).toThrow("locale en is missing");
    });
    test("Reciprocity", () => {
        // The two pages of a pair receive the same map: only `locale` differs.
        const pair = {
            fr: {
                pathname: "/portfolio/[slug]",
                params: { slug: "app-premiers-secours" },
            },
            en: {
                pathname: "/portfolio/[slug]",
                params: { slug: "first-aid-app" },
            },
        } as const;
        const fr = alternatesOf(pair, "fr");
        const en = alternatesOf(pair, "en");

        // Same hreflang lines on both pages: each one announces the other.
        expect(fr.languages).toEqual(en.languages);
        // Each page is its own canonical, never the other language's.
        expect(fr.canonical).not.toBe(en.canonical);
        // The canonical is the page's own hreflang line.
        expect(fr.canonical).toBe(fr.languages.fr);
        expect(en.canonical).toBe(en.languages.en);
    });
    test("No x-default", () => {
        expect(
            alternatesOf(
                {
                    en: {
                        pathname: "/portfolio/[slug]",
                        params: { slug: "first-aid-app" },
                    },
                },
                "en",
            ),
        ).toEqual({
            canonical: "/en/projects/first-aid-app",
            languages: {
                en: "/en/projects/first-aid-app",
            },
        });
    });
});
