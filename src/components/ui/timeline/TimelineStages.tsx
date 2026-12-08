import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import {
    STAGES,
    STAGE_ENTRIES,
    CAREER_START,
    TURNS,
    type Turn,
} from "@/data/timeline";
import { periodOf, messageOf, rowsOf } from "@/lib/timeline";
import { yearOf } from "@/lib/yearOf";
import {
    GUT,
    LANES,
    STAGE_PAD,
    TRAINING_ROW_OFFSET,
    TRAINING_ROW_GAP,
    TRAINING_LABEL_GAP,
    TRAINING_LABEL_BASELINE,
    TRAINING_PERIOD_GAP,
    TRAINING_STROKE_WIDTH,
    TRAINING_DASH,
    TRAINING_OPACITY,
    GUTTER_PAD,
    GUTTER_NAME_OFFSET,
    GUTTER_PERIOD_OFFSET,
    LABEL_BOX_HEIGHT,
    RECT_MARGIN,
    STAGE_LINE_WIDTH,
} from "./layout";

export const TimelineStages = ({
    today,
    getPositionOf,
    activeTurn,
}: {
    today: Date;
    getPositionOf: (year: number) => number;
    activeTurn: Turn | null;
}) => {
    const { start: pedaStart, end: pedaEnd } = periodOf(
        "pedagogy",
        STAGES,
        today,
    );
    const { start: devStart, end: devEnd } = periodOf(
        "development",
        STAGES,
        today,
    );
    const t = useTranslations("About.timeline");
    const workExperiences = STAGE_ENTRIES.filter(
        ([, stage]) => !stage.training,
    );
    const trainings = STAGE_ENTRIES.filter(
        ([, stage]) => stage.training && stage.start >= CAREER_START,
    );
    const studies = STAGE_ENTRIES.filter(
        ([, stage]) => stage.training && stage.start < CAREER_START,
    );
    const trainingRows = rowsOf(
        trainings.map(([, stage]) => ({
            start: stage.start.getTime(),
            end: (stage.end ?? today).getTime(),
        })),
    );

    const bothTurn = TURNS.find((turn) => turn.background);
    const rectTop = LANES.pedagogy.y + LANES.pedagogy.boxOffset - RECT_MARGIN;
    const rectBottom =
        LANES.development.y + LANES.development.boxOffset + LABEL_BOX_HEIGHT;

    return (
        <g>
            {/*Turn background rectangle */}
            {bothTurn && (
                <rect
                    x={getPositionOf(yearOf(bothTurn.start))}
                    y={rectTop}
                    width={
                        getPositionOf(yearOf(bothTurn.end ?? today)) -
                        getPositionOf(yearOf(bothTurn.start))
                    }
                    height={rectBottom - rectTop}
                    className={
                        activeTurn && activeTurn.background
                            ? "fill-(--band-lit) stroke-(--band-border)"
                            : "fill-(--band-rest) stroke-transparent"
                    }
                ></rect>
            )}
            {/* Pedagogy line */}
            <line
                x1={getPositionOf(
                    yearOf(pedaStart < CAREER_START ? CAREER_START : pedaStart),
                )}
                y1={LANES.pedagogy.y}
                x2={getPositionOf(yearOf(pedaEnd))}
                y2={LANES.pedagogy.y}
                className={LANES.pedagogy.stroke}
            />

            {/* Developement line */}
            <line
                x1={getPositionOf(yearOf(devStart))}
                y1={LANES.development.y}
                x2={getPositionOf(yearOf(devEnd))}
                y2={LANES.development.y}
                className={LANES.development.stroke}
            />

            {/* Stages (work experience lines, labels)  */}
            {workExperiences.map(([name, exp]) => {
                const lane = LANES[exp.field];
                const x1 = getPositionOf(yearOf(exp.start)) + STAGE_PAD;
                const x2 = getPositionOf(yearOf(exp.end ?? today)) - STAGE_PAD;
                const foWidth = x2 - x1;
                const isLit = activeTurn?.stages.includes(name);
                return (
                    <g key={name}>
                        <line
                            x1={x1}
                            x2={x2}
                            y1={lane.y}
                            y2={lane.y}
                            className={lane.stroke}
                            strokeWidth={STAGE_LINE_WIDTH}
                            strokeLinecap="round"
                            opacity={0.5}
                        ></line>
                        <foreignObject
                            x={x1}
                            y={lane.y + lane.boxOffset}
                            width={foWidth}
                            height={LABEL_BOX_HEIGHT}
                            className="overflow-visible"
                        >
                            <div className="flex flex-col">
                                <span
                                    className={cn(
                                        "font-sans font-medium text-xs leading-title text-balance transition-colors duration-(--dur-land)",
                                        isLit ? "text-warm" : "text-ink",
                                    )}
                                >
                                    {t(`stages.${name}.name`)}
                                </span>
                                <span className="text-dim font-mono text-2xs leading-ui text-nowrap">
                                    {t(`period`, messageOf(exp, today))}
                                </span>
                            </div>
                        </foreignObject>
                    </g>
                );
            })}

            {trainings.map(([name, training], index) => {
                const lane = LANES[training.field];
                const y =
                    lane.y +
                    TRAINING_ROW_OFFSET +
                    trainingRows[index] * TRAINING_ROW_GAP;
                const isLit = activeTurn?.stages.includes(name);
                return (
                    <g key={name}>
                        <line
                            x1={
                                getPositionOf(yearOf(training.start)) +
                                STAGE_PAD
                            }
                            x2={
                                getPositionOf(yearOf(training.end ?? today)) -
                                STAGE_PAD
                            }
                            y1={y}
                            y2={y}
                            className={cn(
                                "transition-colors duration-(--dur-land)",
                                isLit ? "stroke-warm" : lane.stroke,
                            )}
                            strokeWidth={TRAINING_STROKE_WIDTH}
                            strokeDasharray={TRAINING_DASH}
                            strokeLinecap="round"
                            opacity={TRAINING_OPACITY}
                        />
                        <text
                            x={
                                getPositionOf(yearOf(training.start)) -
                                TRAINING_LABEL_GAP
                            }
                            y={y + TRAINING_LABEL_BASELINE}
                            textAnchor="end"
                            className={cn(
                                "font-sans font-medium text-xs transition-colors duration-(--dur-land)",
                                isLit ? "fill-warm" : "fill-ink",
                            )}
                        >
                            {t(`stages.${name}.name`)}
                            <tspan
                                dx={TRAINING_PERIOD_GAP}
                                className="fill-dim font-mono text-2xs"
                            >
                                {t("period", messageOf(training, today))}
                            </tspan>
                        </text>
                    </g>
                );
            })}

            {studies.map(([name, study]) => {
                const lane = LANES[study.field];
                return (
                    <g key={name}>
                        <line
                            x1={GUT + GUTTER_PAD}
                            x2={getPositionOf(yearOf(CAREER_START)) - STAGE_PAD}
                            y1={lane.y}
                            y2={lane.y}
                            className={lane.stroke}
                            strokeWidth={TRAINING_STROKE_WIDTH}
                            strokeDasharray={TRAINING_DASH}
                            strokeLinecap="round"
                            opacity={TRAINING_OPACITY}
                        />
                        <text
                            x={GUT + GUTTER_PAD}
                            y={lane.y + GUTTER_NAME_OFFSET}
                            className="fill-ink font-sans font-medium text-xs"
                        >
                            {t(`stages.${name}.name`)}
                        </text>
                        <text
                            x={GUT + GUTTER_PAD}
                            y={lane.y + GUTTER_PERIOD_OFFSET}
                            className="fill-dim font-mono text-2xs"
                        >
                            {t("period", messageOf(study, today))}
                        </text>
                    </g>
                );
            })}

            {TURNS.map((turn) => (
                <g key={turn.name}>
                    {turn.fields.map((field) => (
                        <line
                            key={field}
                            x1={getPositionOf(yearOf(turn.start))}
                            x2={getPositionOf(yearOf(turn.end ?? today))}
                            y1={LANES[field].y}
                            y2={LANES[field].y}
                            className="stroke-warm transition-opacity duration-(--dur-land)"
                            strokeWidth={STAGE_LINE_WIDTH}
                            strokeLinecap="round"
                            opacity={activeTurn === turn ? 1 : 0}
                        ></line>
                    ))}
                </g>
            ))}
        </g>
    );
};
