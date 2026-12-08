import { CAREER_START } from "@/data/timeline";
import type { Field } from "@/content/fields";
import { yearOf } from "@/lib/yearOf";

export const TIMELINE_WIDTH = 1080;
export const TIMELINE_HEIGHT = 308;
export const GUT = 150;
export const PAD = 20;
export const STAGE_LINE_WIDTH = 3;
export const AXIS_HEIGHT = 270;
export const CIRCLE_RADIUS = 5;
export const CIRCLE_MARGIN = 2;
export const CIRCLE_HALF_WIDTH = CIRCLE_RADIUS + CIRCLE_MARGIN / 2;
export const CIRCLE_ROW_STEP = 10;
export const HIT_RADIUS_MIN = 6;
export const HIT_RADIUS_MAX = 15;
export const AXIS_START = Math.floor(yearOf(CAREER_START));
export const TICK_LENGTH = 4;
export const TICK_LABEL_OFFSET = 20;
export const LINE_TITLE_OFFSET = 2;
export const LINE_SUBTITLE_OFFSET = 12;
export const STAGE_PAD = 4;
export const LABEL_NAME_SIZE = 12.8;
export const LABEL_NAME_LEADING = 1.15;
export const LABEL_NAME_LINES = 2;
export const LABEL_PERIOD_SIZE = 10.24;
export const LABEL_PERIOD_LEADING = 1.45;
export const LABEL_GAP = 8;
export const RECT_MARGIN = 15;
export const LABEL_BOX_HEIGHT =
    LABEL_NAME_LINES * LABEL_NAME_SIZE * LABEL_NAME_LEADING +
    LABEL_PERIOD_SIZE * LABEL_PERIOD_LEADING;

export interface Lane {
    y: number;
    fill: string;
    stroke: string;
    boxOffset: number;
}
export const LANES: Record<Field, Lane> = {
    pedagogy: {
        y: 70,
        fill: "fill-ink",
        stroke: "stroke-ink",
        boxOffset: -(LABEL_BOX_HEIGHT + LABEL_GAP),
    },
    development: {
        y: 150,
        fill: "fill-brand",
        stroke: "stroke-brand",
        boxOffset: LABEL_GAP,
    },
};
export const TRAINING_ROW_OFFSET = 64;
export const TRAINING_ROW_GAP = 18;
export const TRAINING_LABEL_GAP = 8;
export const TRAINING_LABEL_BASELINE = 4;
export const TRAINING_PERIOD_GAP = 6;
export const TRAINING_STROKE_WIDTH = 2.5;
export const TRAINING_DASH = "2 5";
export const TRAINING_OPACITY = 0.6;
export const GUTTER_PAD = 2;
export const GUTTER_NAME_OFFSET = 24;
export const GUTTER_PERIOD_OFFSET = 38;
export const MARKER_RADIUS = 9;
export const MARKER_STROKE_WIDTH = 1.2;
export const MARKER_LABEL_BASELINE = 3.5;
export const INTRO = {
    threshold: 0.5,
    duration: 850,
    safety: 3000,
};
export const CURTAIN_BOTTOM = AXIS_HEIGHT - MARKER_RADIUS;
export const MARKER_CN = {
    marker: "cursor-pointer",
    circle: "transition-colors duration-(--dur-land)",
    circleRest: "fill-bg stroke-(--line-abs)",
    circleLit: "fill-(--warm-surface) stroke-warm",
    label: "font-mono font-semibold text-2xs pointer-events-none transition-colors duration-(--dur-land)",
    labelRest: "fill-dim",
    labelLit: "fill-warm",
};
export const PERIOD_CN = {
    tab: "group relative -mb-px flex flex-col gap-2 border-b-2 pb-3 text-left cursor-pointer transition-colors duration-(--dur-micro) ease-(--ease-out) focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-4 focus-visible:rounded-sm border-transparent not-aria-selected:hover:border-(--line) after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-warm after:transition-transform after:duration-(--dur-land) after:ease-(--ease-out) aria-selected:after:scale-x-100",
    badge: "period-badge grid size-5 shrink-0 place-items-center rounded-full border font-mono font-semibold text-2xs transition-colors duration-(--dur-land) group-aria-selected:border-warm group-aria-selected:text-warm group-not-aria-selected:border-(--line-abs) group-not-aria-selected:text-dim group-hover:border-warm group-hover:text-warm group-data-preview:border-warm group-data-preview:text-warm",
    title: "period-title block font-semibold text-sm leading-ui transition-colors duration-(--dur-land) group-aria-selected:text-ink group-not-aria-selected:text-dim group-hover:text-ink group-data-preview:text-ink",
    panel: "period-panel col-start-1 row-start-1 focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-4 focus-visible:rounded-sm",
};
export const CHIP_CN =
    "inline-flex min-h-9 items-center gap-1.5 rounded-md border border-(--line) px-3 py-1.5 font-medium text-sm text-ink transition-colors duration-(--dur-micro) hover:border-(--brand-border) focus-visible:outline-2 focus-visible:outline-brand pointer-coarse:min-h-(--size-target)";
export const CONTACT_CN =
    "inline-flex items-center gap-1.5 text-brand underline decoration-(--brand-border) underline-offset-3 focus-visible:outline-2 focus-visible:outline-brand pointer-coarse:min-h-(--size-target)";
