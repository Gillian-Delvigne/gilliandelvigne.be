import { describe, test, expect } from "vitest";
import { hitRadiiOf } from "./hitRadiiOf";

describe("hitRadiiOf", () => {
    test("lone point", () => {
        expect(hitRadiiOf([{ x: 100, y: 70 }], 6, 15)).toEqual([15]);
    });
    test("half the gap", () => {
        expect(
            hitRadiiOf(
                [
                    { x: 100, y: 70 },
                    { x: 120, y: 70 },
                ],
                6,
                15,
            ),
        ).toEqual([10, 10]);
    });
    test("nearest neighbour", () => {
        expect(
            hitRadiiOf(
                [
                    { x: 0, y: 0 },
                    { x: 20, y: 0 },
                    { x: 44, y: 0 },
                ],
                6,
                15,
            ),
        ).toEqual([10, 10, 12]);
    });
    test("dodged neighbour", () => {
        expect(
            hitRadiiOf(
                [
                    { x: 100, y: 70 },
                    { x: 112, y: 86 },
                ],
                6,
                15,
            ),
        ).toEqual([10, 10]);
    });
    test("min", () => {
        expect(
            hitRadiiOf(
                [
                    { x: 100, y: 70 },
                    { x: 104, y: 70 },
                ],
                6,
                15,
            ),
        ).toEqual([6, 6]);
    });
    test("max", () => {
        expect(
            hitRadiiOf(
                [
                    { x: 100, y: 70 },
                    { x: 200, y: 70 },
                ],
                6,
                15,
            ),
        ).toEqual([15, 15]);
    });
});
