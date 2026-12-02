import { describe, test, expect } from "vitest";
import { percentageOf } from "./percentageOf";

describe("percentageOf", () => {
    test("50%", () => {
        expect(percentageOf(540, 1080)).toBe(50);
    });
    test("25%", () => {
        expect(percentageOf(270, 1080)).toBe(25);
    });
    test("100%", () => {
        expect(percentageOf(1080, 1080)).toBe(100);
    });
    test("3,8888%", () => {
        expect(percentageOf(42, 1080)).toBeCloseTo(3.889, 3);
    });
});
