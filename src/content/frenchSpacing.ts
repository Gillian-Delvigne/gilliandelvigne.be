/* French puts a no-break space before : ; ! ? and inside « », written in
   the sources (U+00A0, or the narrow U+202F before ; ! ?). A plain space
   there lets the browser push the mark alone to the next line: this module
   finds them, and never rewrites anything. */

type MarkdownNode = {
    type: string;
    value?: string;
    children?: MarkdownNode[];
};

const PLAIN_SPACE = / [:;!?»]|« /g;
const AROUND = 25;

/* Each plain space, with some context to find it in the file. */
export const plainSpacesIn = (text: string): string[] =>
    [...text.matchAll(PLAIN_SPACE)].map(({ index }) =>
        text
            .slice(Math.max(0, index - AROUND), index + AROUND)
            .replaceAll("\n", " ")
            .trim(),
    );

/* The prose of a body: its text nodes. Code, inline code and the html nodes
   of a plain Markdown parse (an MDX tag such as <Diagram />) are left out. */
export const proseOf = (node: MarkdownNode): string[] =>
    node.type === "text" && node.value
        ? [node.value]
        : (node.children ?? []).flatMap(proseOf);

/* Every string of a frontmatter, except code (a post's snippet.code). */
export const stringsOf = (value: unknown, key = ""): string[] => {
    if (key === "code") return [];
    if (typeof value === "string") return [value];
    if (Array.isArray(value)) return value.flatMap((item) => stringsOf(item));
    if (value && typeof value === "object")
        return Object.entries(value).flatMap(([k, v]) => stringsOf(v, k));
    return [];
};
