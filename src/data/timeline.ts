import type { Field } from "@/content/fields";

export const CAREER_START = new Date("2011-09-01");
export const DEV_START = new Date("2021-05-30");
export const PEDAGO_END = new Date("2023-09-01");

export type Step =
    | "education"
    | "editorial"
    | "van-in"
    | "mediasset"
    | "red-cross"
    | "ulb-cpfb"
    | "freelance"
    | "42-belgium"
    | "elausys"
    | "technobel";

export interface Period {
    start: Date;
    end: Date | null;
}

export interface Stage extends Period {
    training?: boolean;
    field: Field;
}

export type TurnName = "code" | "both" | "fulltime";

export interface Turn {
    name: TurnName;
    fields: Field[];
    start: Date;
    end: Date | null;
    stages: Step[];
    background?: boolean;
}

export const STAGES: Record<Step, Stage> = {
    education: {
        field: "pedagogy",
        start: new Date("2006-09-15"),
        end: CAREER_START,
        training: true,
    },
    editorial: {
        field: "pedagogy",
        start: CAREER_START,
        end: new Date("2013-07-01"),
    },
    "van-in": {
        field: "pedagogy",
        start: new Date("2013-07-01"),
        end: new Date("2016-01-31"),
    },
    mediasset: {
        field: "pedagogy",
        start: new Date("2016-02-01"),
        end: new Date("2017-09-01"),
    },
    "red-cross": {
        field: "pedagogy",
        start: new Date("2017-09-01"),
        end: new Date("2020-05-31"),
    },
    "ulb-cpfb": {
        field: "pedagogy",
        start: new Date("2020-07-01"),
        end: PEDAGO_END,
    },
    freelance: {
        field: "development",
        start: DEV_START,
        end: null,
    },
    "42-belgium": {
        field: "development",
        start: new Date("2023-10-09"),
        end: null,
        training: true,
    },
    elausys: {
        field: "development",
        start: new Date("2025-10-01"),
        end: new Date("2026-03-31"),
    },
    technobel: {
        field: "development",
        start: new Date("2026-05-01"),
        end: new Date("2026-10-31"),
        training: true,
    },
} as const;

export const STAGE_ENTRIES = Object.entries(STAGES) as [Step, Stage][];

export const TURNS: Turn[] = [
    {
        name: "code",
        fields: ["pedagogy"],
        start: STAGES["van-in"].start,
        end: DEV_START,
        stages: ["van-in", "mediasset", "red-cross"],
    },
    {
        name: "both",
        fields: ["pedagogy", "development"],
        start: DEV_START,
        end: STAGES["ulb-cpfb"].end,
        background: true,
        stages: ["ulb-cpfb", "freelance"],
    },
    {
        name: "fulltime",
        fields: ["development"],
        start: PEDAGO_END,
        end: null,
        stages: ["elausys", "42-belgium", "technobel"],
    },
];
