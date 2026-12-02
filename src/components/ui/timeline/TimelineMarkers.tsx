import { TURNS, type Turn } from "@/data/timeline";
import { cn } from "@/lib/cn";
import { yearOf } from "@/lib/yearOf";
import {
    AXIS_HEIGHT,
    MARKER_CN,
    MARKER_LABEL_BASELINE,
    MARKER_RADIUS,
    MARKER_STROKE_WIDTH,
} from "./layout";

export const TimelineMarkers = ({
    today,
    getPositionOf,
    activeTurn,
    onPin,
    onHover,
}: {
    today: Date;
    getPositionOf: (year: number) => number;
    activeTurn: Turn | null;
    onPin: (turn: Turn) => void;
    onHover: (turn: Turn | null) => void;
}) => {
    return (
        <g>
            {TURNS.map((turn, index) => {
                const x = getPositionOf(
                    (yearOf(turn.start) + yearOf(turn.end ?? today)) / 2,
                );
                const isLit = turn === activeTurn;

                return (
                    <g
                        key={turn.name}
                        className={MARKER_CN.marker}
                        onClick={() => onPin(turn)}
                        onPointerEnter={() => onHover(turn)}
                        onPointerLeave={() => onHover(null)}
                    >
                        <circle
                            cx={x}
                            cy={AXIS_HEIGHT}
                            r={MARKER_RADIUS}
                            strokeWidth={MARKER_STROKE_WIDTH}
                            className={cn(
                                MARKER_CN.circle,
                                isLit
                                    ? MARKER_CN.circleLit
                                    : MARKER_CN.circleRest,
                            )}
                        />
                        <text
                            x={x}
                            y={AXIS_HEIGHT + MARKER_LABEL_BASELINE}
                            textAnchor="middle"
                            className={cn(
                                MARKER_CN.label,
                                isLit
                                    ? MARKER_CN.labelLit
                                    : MARKER_CN.labelRest,
                            )}
                        >
                            {index + 1}
                        </text>
                    </g>
                );
            })}
        </g>
    );
};
