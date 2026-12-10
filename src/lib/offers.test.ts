import { describe, test, expect } from "vitest";
import type { Project } from "@/content";
import { projectsOf } from "./offers";

// Only translationKey matters to projectsOf: the rest of the fiche is left out.
const fiche = (translationKey: string) => ({ translationKey }) as Project;

const PROJECTS = [fiche("cpfb"), fiche("pser"), fiche("elausys")];

describe("projectsOf", () => {
    test("follows the order of the keys, not the order of the projects", () => {
        expect(projectsOf(["elausys", "cpfb"], PROJECTS)).toEqual([
            fiche("elausys"),
            fiche("cpfb"),
        ]);
    });
    test("a key without a fiche produces nothing", () => {
        expect(projectsOf(["save-lives", "pser"], PROJECTS)).toEqual([
            fiche("pser"),
        ]);
    });
    test("leaves out the projects no key asks for", () => {
        expect(projectsOf(["pser"], PROJECTS)).toEqual([fiche("pser")]);
    });
});
