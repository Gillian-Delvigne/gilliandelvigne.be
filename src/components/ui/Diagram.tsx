"use client";

import type { DiagramName } from "@/diagrams/types";
import { useDiagram } from "./DiagramProvider";
import { FullscreenDiagram } from "./FullscreenDiagram";

/* Every place a diagram is drawn: the figure in the text and its full screen,
   then the gallery's lead, strip, stage and full screen. Each place gives its
   description its own id. */
const PLACES = {
    inline: {
        suffix: "desc",
        className: "flex justify-center",
        zoomed: false,
    },
    zoom: {
        suffix: "full-desc",
        className: "mx-auto box-content p-5 [&>svg]:max-w-none!",
        zoomed: true,
    },
    lead: {
        suffix: "lead",
        className:
            "absolute inset-0 p-4 md:p-8 [&>svg]:mx-auto [&>svg]:size-full",
        zoomed: false,
    },
    thumb: {
        suffix: "thumb",
        className:
            "absolute inset-x-0 top-0 px-3 pt-2 [&>svg]:mx-auto [&>svg]:h-auto [&>svg]:w-full after:absolute after:inset-x-0 after:top-1/2 after:h-full after:bg-linear-to-b after:from-transparent after:to-(--color-surface)",
        zoomed: false,
    },
    scene: {
        suffix: "gallery",
        className:
            "absolute inset-0 p-2 md:p-5 [&>svg]:mx-auto [&>svg]:size-full",
        zoomed: false,
    },
    fullscreen: {
        suffix: "fullscreen",
        className: "mx-auto box-content p-5 [&>svg]:max-w-none!",
        zoomed: true,
    },
} as const;

export type DiagramPlace = keyof typeof PLACES;

export interface DiagramProps {
    name: DiagramName;
    caption?: string;
}

export const DiagramArt = ({
    name,
    place,
}: {
    name: DiagramName;
    place: DiagramPlace;
}) => {
    const { title, desc, svg, width } = useDiagram(name);
    const { suffix, className, zoomed } = PLACES[place];
    const descId = `${name}-${suffix}`;
    /* Mermaid prefixes every id of a diagram with its name: the root, the
       arrowheads, their url(#…) and the selectors of its <style>. Two copies
       on a page (a thumbnail and the figure in the text) would share them,
       and an arrow points to the first copy's arrowhead, which a hidden
       thumbnail does not draw. Each place renames them its own way. */
    const html = svg.replaceAll(name, `${name}--${place}`);
    return (
        <>
            <div
                dangerouslySetInnerHTML={{ __html: html }}
                lang="en"
                role="img"
                aria-label={title}
                aria-describedby={descId}
                className={className}
                style={
                    zoomed
                        ? { width: `calc(${width}px * var(--diagram-zoom))` }
                        : undefined
                }
            />
            <p id={descId} lang="en" hidden>
                {desc}
            </p>
        </>
    );
};

export const Diagram = ({ name, caption }: DiagramProps) => {
    const { title } = useDiagram(name);
    return (
        <figure className="relative border border-(--line) rounded-card bg-surface">
            <DiagramArt name={name} place="inline" />
            <FullscreenDiagram title={title}>
                <DiagramArt name={name} place="zoom" />
            </FullscreenDiagram>
            <figcaption className="text-dim">{caption}</figcaption>
        </figure>
    );
};
