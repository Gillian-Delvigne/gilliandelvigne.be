/* The only way in to the diagrams for the site: generated.ts holds them all
   (300 KB), and the build fails if a client component imports this file.
   Velite reads generated.ts directly, outside Next. */
import "server-only";
import { diagrams } from "./generated";
import type { DiagramName, DiagramTable } from "./types";

/* A page's diagrams, without the generation hash the browser has no use
   for. */
export const pickDiagrams = (names: readonly DiagramName[]): DiagramTable =>
    Object.fromEntries(
        names.map((name) => {
            const { title, desc, svg, width } = diagrams[name];
            return [name, { title, desc, svg, width }];
        }),
    );
