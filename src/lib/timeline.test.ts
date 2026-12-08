import { getProjects } from "@/content";
import { describe, expect, test } from "vitest";
import {
    TURNS,
    STAGES,
    DEV_START,
    PEDAGO_END,
    type Stage,
    type TurnName,
} from "@/data/timeline";
import type { Field } from "@/content/fields";
import {
    overlaps,
    periodOf,
    railsOf,
    rowsOf,
    shapeOf,
    shouldLightUp,
    stagesOf,
    toTimelinePoints,
    type TimelinePoint,
} from "./timeline";
import { yearOf } from "./yearOf";

describe("toTimelinePoints", () => {
    const projects = getProjects("fr");
    const points = toTimelinePoints(projects);

    test("one point per project", () => {
        expect(points).toHaveLength(projects.length);
    });

    test("the Elausys point", () => {
        const elausys = points.find((point) => point.slug === "elausys");
        expect(elausys).toMatchObject({
            field: "development",
            score: 18,
            title: "Elausys",
            stages: ["elausys"],
        });
        expect(elausys?.position).toBeCloseTo(2025.748, 3);
    });

    test("a project keeps the stages of its frontmatter", () => {
        const cpfb = points.find((point) => point.slug === "cpfb");
        expect(cpfb?.stages).toEqual(["freelance"]);
        expect(cpfb?.field).toBe("development");
    });

    test("a pedagogy project lands on the pedagogy field", () => {
        const pser = points.find((point) => point.slug === "pser");
        expect(pser?.field).toBe("pedagogy");
    });

    test("points are sorted from oldest to newest", () => {
        const positions = points.map((point) => point.position);
        expect(positions).toEqual(positions.toSorted((a, b) => a - b));
    });

    test("the projects given are left untouched", () => {
        const before = projects.map((project) => project.slug);
        toTimelinePoints(projects);
        expect(projects.map((project) => project.slug)).toEqual(before);
    });
});

describe("shouldLightUp", () => {
    const today = new Date("2026-11-25");
    const turn = (name: TurnName) => TURNS.find((t) => t.name === name)!;
    const pointOn = (date: string, field: Field): TimelinePoint => ({
        position: yearOf(new Date(date)),
        field,
        score: 0,
        title: "",
        slug: "",
        stages: ["freelance"],
    });

    test("a pedagogy point inside the first turn lights up", () => {
        expect(
            shouldLightUp(
                pointOn("2018-11-01", "pedagogy"),
                turn("code"),
                today,
            ),
        ).toBe(true);
    });

    test("a point inside the period but on another field stays off", () => {
        expect(
            shouldLightUp(
                pointOn("2018-11-01", "development"),
                turn("code"),
                today,
            ),
        ).toBe(false);
    });

    test("a point on the right field but outside the period stays off", () => {
        expect(
            shouldLightUp(
                pointOn("2025-06-01", "development"),
                turn("both"),
                today,
            ),
        ).toBe(false);
    });

    test("a turn without an end lasts until today", () => {
        expect(
            shouldLightUp(
                pointOn("2026-06-01", "development"),
                turn("fulltime"),
                today,
            ),
        ).toBe(true);
        expect(
            shouldLightUp(
                pointOn("2027-06-01", "development"),
                turn("fulltime"),
                today,
            ),
        ).toBe(false);
    });

    test("a point on the shared boundary lights up both turns", () => {
        const boundary = pointOn("2023-09-01", "development");
        expect(shouldLightUp(boundary, turn("both"), today)).toBe(true);
        expect(shouldLightUp(boundary, turn("fulltime"), today)).toBe(true);
    });
});

describe("shapeOf", () => {
    test("Van In/De Boeck", () => {
        expect(shapeOf(STAGES["van-in"])).toBe("range");
    });
    test("Freelance", () => {
        expect(shapeOf(STAGES["freelance"])).toBe("since");
    });
    test("Technobel", () => {
        expect(shapeOf(STAGES["technobel"])).toBe("single");
    });
});

describe("periodOf", () => {
    const today = new Date("2026-11-26");

    test("the pedagogy line runs from the first start to the last end", () => {
        expect(periodOf("pedagogy", STAGES, today)).toStrictEqual({
            start: STAGES.education.start,
            end: PEDAGO_END,
        });
    });

    test("the development line runs until today", () => {
        expect(periodOf("development", STAGES, today)).toStrictEqual({
            start: DEV_START,
            end: today,
        });
    });

    test("the order of the stages does not matter", () => {
        const reversed = Object.fromEntries(
            Object.entries(STAGES).toReversed(),
        ) as typeof STAGES;
        expect(periodOf("pedagogy", reversed, today)).toStrictEqual(
            periodOf("pedagogy", STAGES, today),
        );
        expect(periodOf("development", reversed, today)).toStrictEqual(
            periodOf("development", STAGES, today),
        );
    });

    test("the stages given are left untouched", () => {
        periodOf("development", STAGES, today);
        expect(STAGES.freelance.end).toBeNull();
        expect(STAGES["42-belgium"].end).toBeNull();
    });
});

describe("overlaps", () => {
    const today = new Date("2026-11-27");

    test("Elausys runs inside the freelance years", () => {
        expect(overlaps(STAGES.elausys, STAGES.freelance, today)).toBe(true);
        expect(overlaps(STAGES.freelance, STAGES.elausys, today)).toBe(true);
    });

    test("a stage that starts the day the previous one ends does not overlap", () => {
        expect(overlaps(STAGES["van-in"], STAGES["red-cross"], today)).toBe(
            false,
        );
    });

    test("an open stage lasts until today", () => {
        expect(overlaps(STAGES["42-belgium"], STAGES.technobel, today)).toBe(
            true,
        );
    });
});

describe("rowsOf", () => {
    const today = new Date("2026-11-27");
    const intervalOf = (stage: Stage) => ({
        start: stage.start.getTime(),
        end: (stage.end ?? today).getTime(),
    });

    test("two overlapping trainings take two rows", () => {
        expect(
            rowsOf([STAGES["42-belgium"], STAGES.technobel].map(intervalOf)),
        ).toEqual([0, 1]);
    });

    test("stages that follow each other share a row", () => {
        expect(
            rowsOf([STAGES["van-in"], STAGES["red-cross"]].map(intervalOf)),
        ).toEqual([0, 0]);
    });

    test("the order given does not change the rows", () => {
        expect(
            rowsOf([STAGES.technobel, STAGES["42-belgium"]].map(intervalOf)),
        ).toEqual([1, 0]);
    });

    test("a row freed by an ended stage is used again", () => {
        expect(
            rowsOf(
                [STAGES["van-in"], STAGES.editorial, STAGES["red-cross"]].map(
                    intervalOf,
                ),
            ),
        ).toEqual([0, 0, 0]);
        expect(
            rowsOf(
                [
                    STAGES["ulb-cpfb"],
                    STAGES.freelance,
                    STAGES["42-belgium"],
                ].map(intervalOf),
            ),
        ).toEqual([0, 1, 0]);
    });

    test("plain numbers, as for points on the timeline", () => {
        expect(
            rowsOf([
                { start: 0, end: 10 },
                { start: 5, end: 15 },
                { start: 10, end: 20 },
            ]),
        ).toEqual([0, 1, 0]);
    });
});

describe("railsOf", () => {
    const groups: Field[][][] = [
        [["pedagogy"], ["pedagogy"]],
        [["pedagogy"], ["pedagogy"], ["pedagogy"]],
        [["pedagogy", "development"], ["pedagogy"], ["development"]],
        [["development"], ["development"], ["development"], ["development"]],
        [["development"]],
    ];
    const rails = railsOf(groups);

    test("keeps the shape of the groups", () => {
        expect(rails.map((group) => group.length)).toEqual([2, 3, 3, 4, 1]);
    });
    test("pedagogy starts on the first row", () => {
        expect(rails[0][0].pedagogy).toBe("start");
    });
    test("development starts on the header of the first period that holds it", () => {
        expect(rails[1][2].development).toBe("none");
        expect(rails[2][0].development).toBe("start");
    });
    test("both lanes run side by side through the shared period", () => {
        expect(rails[2][1]).toEqual({
            pedagogy: "through",
            development: "through",
        });
    });
    test("pedagogy merges at the end of the period of its last stage", () => {
        expect(rails[2][2].pedagogy).toBe("merge");
        expect(rails[3][0].pedagogy).toBe("none");
    });
    test("development ends on the last row", () => {
        expect(rails[4][0].development).toBe("end");
    });
});

describe("stagesOf", () => {
    test("lists the stages of a period in order of their start", () => {
        const fulltime = TURNS.find((turn) => turn.name === "fulltime")!;
        expect(stagesOf(fulltime).map(([step]) => step)).toEqual([
            "42-belgium",
            "elausys",
            "technobel",
        ]);
    });
});
