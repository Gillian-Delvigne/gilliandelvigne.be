import { expect, test } from "vitest";
import { getRoutingPathname, isDecodable, isFilledBy } from "./pathname";

test("base path", () => {
    expect(getRoutingPathname("/about")).toBe("/about");
});

test("Known project slug", () => {
    expect(getRoutingPathname("/portfolio/modules-odoo")).toBe(
        "/portfolio/[slug]",
    );
});

// An unknown project slug still maps to the template: the page itself answers 404
test("Unknown project slug", () => {
    expect(getRoutingPathname("/portfolio/blabla")).toBe("/portfolio/[slug]");
});

test("Misspelled section", () => {
    expect(getRoutingPathname("/portolio/blabla")).toBe(undefined);
});

test("Blog slug", () => {
    expect(getRoutingPathname("/blog/c-series/pointers-in-c")).toBe(
        "/blog/[category]/[slug]",
    );
});

test("Blog category without a slug", () => {
    expect(getRoutingPathname("/blog/c-series")).toBe("/blog/[category]");
});

test("A static template needs no params", () => {
    expect(isFilledBy("/about", { lang: "fr" })).toBe(true);
});

test("A dynamic template with its params", () => {
    expect(
        isFilledBy("/blog/[category]/[slug]", {
            lang: "fr",
            category: "c-series",
            slug: "les-pointeurs-en-c",
        }),
    ).toBe(true);
});

// On the global 404 (/fr/blog/fale) the address looks like a template, but no route gave params
test("A dynamic template without its params", () => {
    expect(isFilledBy("/blog/[category]", {})).toBe(false);
});

test("A plain address is decodable", () => {
    expect(isDecodable("/fr/projets/elausys")).toBe(true);
});

test("A well-formed escape is decodable", () => {
    expect(isDecodable("/fr/caf%C3%A9")).toBe(true);
});

// %E0 opens a three-byte UTF-8 sequence that never comes: decodeURI throws
test("A broken escape is not decodable", () => {
    expect(isDecodable("/fr/bad%E0")).toBe(false);
});
