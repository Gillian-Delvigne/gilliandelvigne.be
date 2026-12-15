import { describe, expect, test } from "vitest";
import { fromMarkdown } from "mdast-util-from-markdown";
import { diagramNamesIn } from "./diagramNames";

// The same parse as Velite's ctx.meta.mdast: plain Markdown, no MDX.
const body = (markdown: string) => fromMarkdown(markdown);
const KNOWN = ["loop", "graph", "flow"];

describe("diagramNamesIn", () => {
    test("one diagram in the body", () => {
        const tree = body(`Text.\n\n<Diagram name="loop" caption="The loop." />\n`);
        expect(diagramNamesIn(tree, [], KNOWN)).toEqual({
            names: ["loop"],
            errors: [],
        });
    });

    test("the gallery first, then the body, in order", () => {
        const tree = body(
            `<Diagram name="flow" caption="a" />\n\nText.\n\n<Diagram name="loop" caption="b" />\n`,
        );
        expect(diagramNamesIn(tree, ["graph"], KNOWN).names).toEqual([
            "graph",
            "flow",
            "loop",
        ]);
    });

    test("a diagram in the gallery and in the body counts once", () => {
        const tree = body(`<Diagram name="loop" caption="a" />\n`);
        expect(diagramNamesIn(tree, ["loop"], KNOWN).names).toEqual(["loop"]);
    });

    test("no diagram", () => {
        expect(diagramNamesIn(body("Just text.\n"), [], KNOWN)).toEqual({
            names: [],
            errors: [],
        });
        expect(diagramNamesIn(undefined, [], KNOWN).names).toEqual([]);
    });

    test("an unknown name is reported", () => {
        const { names, errors } = diagramNamesIn(
            body(`<Diagram name="lop" caption="a" />\n`),
            [],
            KNOWN,
        );
        expect(names).toEqual([]);
        expect(errors).toEqual(["Diagram lop should be part of loop, graph, flow"]);
    });

    test("a name that is not a literal is reported", () => {
        const { errors } = diagramNamesIn(
            body(`<Diagram name={choice} caption="a" />\n`),
            [],
            KNOWN,
        );
        expect(errors).toEqual([
            `<Diagram name={choice} caption="a" /> needs a literal name="…"`,
        ]);
    });

    test("a tag inside a code block is left alone", () => {
        const tree = body('```mdx\n<Diagram name="lop" />\n```\n');
        expect(diagramNamesIn(tree, [], KNOWN)).toEqual({
            names: [],
            errors: [],
        });
    });
});
