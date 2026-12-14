import { describe, test, expect } from "vitest";
import { sizeOf } from "./sizeOf";

describe("sizeOf", () => {
    test("the CV: kilobytes, the value left unrounded", () => {
        expect(sizeOf(756_420)).toEqual({ size: 756.42, unit: "kilobyte" });
    });
    test("stays in bytes just under 1 000", () => {
        expect(sizeOf(999)).toEqual({ size: 999, unit: "byte" });
    });
    test("switches to kilobytes at exactly 1 000", () => {
        expect(sizeOf(1000)).toEqual({ size: 1, unit: "kilobyte" });
    });
    test("switches to megabytes at exactly 1 000 000", () => {
        expect(sizeOf(1_000_000)).toEqual({ size: 1, unit: "megabyte" });
    });
    test("megabytes keep their decimals", () => {
        expect(sizeOf(1_234_567)).toEqual({ size: 1.234567, unit: "megabyte" });
    });
    test("caps at petabytes beyond the last unit", () => {
        expect(sizeOf(1e18)).toEqual({ size: 1000, unit: "petabyte" });
    });
    test("an empty file is 0 bytes", () => {
        expect(sizeOf(0)).toEqual({ size: 0, unit: "byte" });
    });
    test("a negative or invalid size falls back to 0 bytes", () => {
        expect(sizeOf(-5)).toEqual({ size: 0, unit: "byte" });
        expect(sizeOf(Number.NaN)).toEqual({ size: 0, unit: "byte" });
    });
});
