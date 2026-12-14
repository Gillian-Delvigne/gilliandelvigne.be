import { describe, test, expect } from "vitest";
import { majorOf } from "./majorOf";

describe("majorOf", () => {
    test("Exact version", () => {
        expect(majorOf("16.4.5")).toBe("16");
    });
    test("Compatible updates symbol", () => {
        expect(majorOf("^4")).toBe("4");
    });
    test("Patch updates symbol", () => {
        expect(majorOf("~0.21.0")).toBe("0");
    });
    test("string without digit", () => {
        expect(majorOf("latest")).toBeUndefined();
    });
});
