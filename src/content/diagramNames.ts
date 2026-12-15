/* The diagrams a project shows, so that its page sends each of them once.
   Velite parses the body without the MDX extension: a <Diagram /> line is an
   html node holding the raw tag, and a tag inside a code block is a code node,
   left alone. */

type MarkdownNode = {
    type: string;
    value?: string;
    children?: MarkdownNode[];
};

const DIAGRAM_TAG = /^<Diagram\b/;
const LITERAL_NAME = /\bname="([^"]+)"/;

const tagsIn = (node: MarkdownNode): string[] => {
    if (node.type === "html" && node.value && DIAGRAM_TAG.test(node.value))
        return [node.value];
    return (node.children ?? []).flatMap(tagsIn);
};

export const diagramNamesIn = (
    body: MarkdownNode | undefined,
    gallery: string[],
    known: readonly string[],
): { names: string[]; errors: string[] } => {
    const errors: string[] = [];
    const inBody = (body ? tagsIn(body) : []).flatMap((tag) => {
        const name = tag.match(LITERAL_NAME)?.[1];
        if (!name) {
            errors.push(`${tag} needs a literal name="…"`);
            return [];
        }
        if (!known.includes(name)) {
            errors.push(
                `Diagram ${name} should be part of ${known.join(", ")}`,
            );
            return [];
        }
        return [name];
    });
    return { names: [...new Set([...gallery, ...inBody])], errors };
};
