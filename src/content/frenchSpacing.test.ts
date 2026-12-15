import { describe, expect, test } from "vitest";
import { fromMarkdown } from "mdast-util-from-markdown";
import messages from "../../messages/fr.json";
import { plainSpacesIn, proseOf, stringsOf } from "./frenchSpacing";

const NBSP = "\u00a0";
const NNBSP = "\u202f";

describe("plainSpacesIn", () => {
    test("a plain space before each mark is found", () => {
        expect(
            plainSpacesIn("liste : un ; deux ! trois ? « mot »"),
        ).toHaveLength(6);
    });

    test("no-break spaces pass, the narrow one as well as the other", () => {
        const text = `liste${NBSP}: un${NNBSP}; deux${NBSP}! «${NBSP}mot${NBSP}»`;
        expect(plainSpacesIn(text)).toEqual([]);
    });

    test("a mark without a space is not its business", () => {
        expect(plainSpacesIn("https://example.com 10:30 a;b")).toEqual([]);
    });

    test("the excerpt shows where the space is", () => {
        expect(plainSpacesIn("Une adresse n'est pas une valeur : tout part de là.")).toEqual([
            "esse n'est pas une valeur : tout part de là.",
        ]);
    });
});

describe("proseOf", () => {
    test("code, inline code and MDX tags are left out", () => {
        const tree = fromMarkdown(
            'Un texte, avec `a : b`.\n\n```c\nx ? y : z;\n```\n\n<Diagram name="loop" caption="a : b" />\n',
        );
        expect(proseOf(tree).join("|")).toBe("Un texte, avec |.");
    });
});

describe("stringsOf", () => {
    test("every string of a frontmatter but its code", () => {
        const records = {
            title: "Les pointeurs",
            tags: ["c", "mémoire"],
            media: { gallery: [{ caption: "Une légende" }] },
            snippet: { file: "p.c", code: "x ? y : z;" },
            order: 2,
        };
        expect(stringsOf(records)).toEqual([
            "Les pointeurs",
            "c",
            "mémoire",
            "Une légende",
            "p.c",
        ]);
    });
});

test("messages/fr.json has no plain space before French punctuation", () => {
    expect(stringsOf(messages).flatMap(plainSpacesIn)).toEqual([]);
});
