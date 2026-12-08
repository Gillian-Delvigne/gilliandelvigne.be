import type { Project } from "@/content";
import type { ProjectKey } from "../../.velite/project-keys";
import { FIELD_OF, FIELDS, type Field } from "@/content/fields";
import { yearOf } from "./yearOf";
import { PROFILES } from "@/content/difficulty";
import {
    STAGE_ENTRIES,
    type Turn,
    type Stage,
    type Step,
    type Period,
} from "@/data/timeline";

export interface TimelinePoint {
    position: number; // yearOf project date
    field: Field; // Field in fields (by category)
    score: number; // Calculated from PROFILES
    title: Project["title"]; // from project frontmatter
    slug: Project["slug"]; // from project frontmatter
    stages: Project["stages"]; // from project frontmatter
    short?: Project["short"];
}
type Shape = "range" | "since" | "single";
export type Rail = "none" | "start" | "through" | "end" | "merge";
type Interval = { start: number; end: number };

export const toTimelinePoints = (projects: Project[]): TimelinePoint[] => {
    const projectByDate = projects.toSorted((a, b) =>
        a.date.localeCompare(b.date),
    );
    return projectByDate.map((project) => ({
        position: yearOf(new Date(project.date)),
        field: FIELD_OF[project.category],
        score: Object.values(
            PROFILES[project.translationKey as ProjectKey],
        ).reduce<number>((score, curr) => score + curr, 0),
        title: project.title,
        slug: project.slug,
        stages: project.stages,
        short: project.short,
    }));
};

export const shouldLightUp = (
    point: TimelinePoint,
    turn: Turn,
    today: Date,
): boolean => {
    return (
        turn.fields.includes(point.field) &&
        yearOf(turn.start) <= point.position &&
        point.position <= yearOf(turn.end ?? today)
    );
};

export const shapeOf = (period: Period): Shape => {
    if (period.end === null) return "since";
    if (period.start.getUTCFullYear() === period.end.getUTCFullYear())
        return "single";
    return "range";
};

export const periodOf = (
    field: Field,
    stages: Record<Step, Stage>,
    today: Date,
): { start: Date; end: Date } => {
    const filteredStages = Object.values(stages).filter(
        (stage) => stage.field === field,
    );
    const ascStages = filteredStages.toSorted(
        (a, b) => a.start.getTime() - b.start.getTime(),
    );
    const descStages = filteredStages
        .map((stage) => ({
            ...stage,
            end: stage.end ?? today,
        }))
        .toSorted((a, b) => b.end.getTime() - a.end.getTime());
    return { start: ascStages[0].start, end: descStages[0].end };
};

export const messageOf = (
    period: Period & { training?: boolean },
    today: Date,
): { training: "true" | "false"; shape: Shape; start: number; end: number } => {
    return {
        training: period.training ? "true" : "false",
        shape: shapeOf(period),
        start: period.start.getUTCFullYear(),
        end: (period.end ?? today).getUTCFullYear(),
    };
};

export const overlaps = (a: Stage, b: Stage, today: Date): boolean =>
    a.start < (b.end ?? today) && b.start < (a.end ?? today);

export const rowsOf = (intervals: Interval[]): number[] => {
    const order = intervals
        .map((_, index) => index)
        .toSorted((a, b) => intervals[a].start - intervals[b].start);
    const rowEnds: number[] = [];
    const rows: number[] = [];
    for (const index of order) {
        const interval = intervals[index];
        const free = rowEnds.findIndex((end) => end <= interval.start);
        const row = free === -1 ? rowEnds.length : free;
        rowEnds[row] = interval.end;
        rows[index] = row;
    }
    return rows;
};

export const railsOf = (groups: Field[][][]): Record<Field, Rail>[][] => {
    const rows = groups.flatMap((group, groupIndex) =>
        group.map((fields) => ({ fields, groupIndex })),
    );
    const spanOf = (lane: Field) => {
        const first = rows.findIndex((row) => row.fields.includes(lane));
        const lastGroup = rows.findLast((row) =>
            row.fields.includes(lane),
        )?.groupIndex;
        const last = rows.findLastIndex((row) => row.groupIndex === lastGroup);
        return { first, last };
    };
    const railAt = (lane: Field, index: number): Rail => {
        const { first, last } = spanOf(lane);
        if (first === -1 || index < first || index > last) return "none";
        if (index === first) return "start";
        if (index === last) return last === rows.length - 1 ? "end" : "merge";
        return "through";
    };
    const rails = rows.map(
        (_, index) =>
            Object.fromEntries(
                FIELDS.map((lane) => [lane, railAt(lane, index)]),
            ) as Record<Field, Rail>,
    );
    return groups.map((_, groupIndex) =>
        rails.filter((_, index) => rows[index].groupIndex === groupIndex),
    );
};

export const stagesOf = (turn: Turn): [Step, Stage][] =>
    STAGE_ENTRIES.filter(([step]) => turn.stages.includes(step)).toSorted(
        ([, a], [, b]) => a.start.getTime() - b.start.getTime(),
    );
