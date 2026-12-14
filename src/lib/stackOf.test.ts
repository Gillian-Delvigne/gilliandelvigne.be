import { describe, test, expect } from "vitest";
import { stackOf } from "./stackOf";

// A fake package.json: only the two sections stackOf reads.
const PKG = {
    dependencies: { next: "16.4.5", react: "19.2.8" },
    devDependencies: { tailwindcss: "^4", velite: "^0.4.0" },
};

describe("stackOf", () => {
    test("shows the major version of a dependency", () => {
        expect(stackOf({ Next: "next" }, PKG)).toEqual(["Next 16"]);
    });
    test("finds a package listed in devDependencies", () => {
        expect(stackOf({ Tailwind: "tailwindcss" }, PKG)).toEqual([
            "Tailwind 4",
        ]);
    });
    test("drops a major version of 0", () => {
        expect(stackOf({ Velite: "velite" }, PKG)).toEqual(["Velite"]);
    });
    test("drops a version without digits", () => {
        expect(
            stackOf({ React: "react" }, { dependencies: { react: "latest" } }),
        ).toEqual(["React"]);
    });
    test("keeps the label of a package found in neither section", () => {
        expect(stackOf({ Velite: "velite" }, { dependencies: {} })).toEqual([
            "Velite",
        ]);
    });
    test("keeps the order of the stack", () => {
        expect(
            stackOf(
                { Next: "next", React: "react", Tailwind: "tailwindcss" },
                PKG,
            ),
        ).toEqual(["Next 16", "React 19", "Tailwind 4"]);
    });
});
