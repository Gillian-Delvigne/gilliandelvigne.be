import type { ReactNode } from "react";
import type { Project } from "@/content";
import { ProjectMedia } from "./ProjectMedia";
import { DiagramArt, isDiagramName } from "./Diagram";

/* Diagrams are rendered here, on the server, once per place they appear:
   the lead, the strip, the dialog's stage, and the fullscreen view. */
const DIAGRAM_ART = {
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

const renderDiagrams = (
    media: Project["media"],
    mode: keyof typeof DIAGRAM_ART,
): ReactNode[] =>
    (media?.gallery ?? []).map((item) =>
        item.kind === "diagram" && isDiagramName(item.src) ? (
            <DiagramArt
                key={item.src}
                name={item.src}
                descId={`${item.src}-${DIAGRAM_ART[mode].suffix}`}
                className={DIAGRAM_ART[mode].className}
                zoomed={DIAGRAM_ART[mode].zoomed}
            />
        ) : null,
    );

export const ProjectGallery = ({ project }: { project: Project }) => {
    if (!project.media?.gallery?.length) return null;
    return (
        <ProjectMedia
            project={project}
            lead={renderDiagrams(project.media, "lead")[0]}
            thumbs={renderDiagrams(project.media, "thumb")}
            diagrams={renderDiagrams(project.media, "scene")}
            fullscreenDiagrams={renderDiagrams(project.media, "fullscreen")}
        />
    );
};
