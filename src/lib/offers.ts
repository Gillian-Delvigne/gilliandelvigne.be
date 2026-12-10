import type { Project } from "@/content";
import type { ProjectKey } from "../../.velite/project-keys";

export const projectsOf = (keys: ProjectKey[], projects: Project[]) => {
    return keys.flatMap((key) =>
        projects.filter((project) => project.translationKey === key),
    );
};
