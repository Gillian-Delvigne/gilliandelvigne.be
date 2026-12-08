import { cn } from "@/lib/cn";
import { rowsOf, shouldLightUp, type TimelinePoint } from "@/lib/timeline";
import { hitRadiiOf } from "@/lib/hitRadiiOf";
import { Link } from "@/i18n/navigation";
import {
    CIRCLE_HALF_WIDTH,
    CIRCLE_RADIUS,
    CIRCLE_ROW_STEP,
    HIT_RADIUS_MAX,
    HIT_RADIUS_MIN,
    LANES,
} from "./layout";
import { FIELDS } from "@/content/fields";
import type { Turn } from "@/data/timeline";

export const TimelinePoints = ({
    points,
    today,
    getPositionOf,
    activeTurn,
    onPointEnter,
    onPointLeave,
}: {
    points: TimelinePoint[];
    today: Date;
    getPositionOf: (year: number) => number;
    activeTurn: Turn | null;
    onPointEnter: (point: TimelinePoint, x: number, y: number) => void;
    onPointLeave: () => void;
}) => {
    return FIELDS.map((field) => {
        const lane = LANES[field];
        const direction = -Math.sign(lane.boxOffset);
        const lanePoints = points.filter((point) => point.field === field);
        const xs = lanePoints.map((point) => getPositionOf(point.position));
        const pointsRows = rowsOf(
            xs.map((x) => ({
                start: x - CIRCLE_HALF_WIDTH,
                end: x + CIRCLE_HALF_WIDTH,
            })),
        );
        const centers = xs.map((x, index) => ({
            x,
            y: lane.y + pointsRows[index] * CIRCLE_ROW_STEP * direction,
        }));
        const hitRadii = hitRadiiOf(centers, HIT_RADIUS_MIN, HIT_RADIUS_MAX);
        return (
            <g key={field}>
                {lanePoints.map((point, index) => {
                    const { x, y } = centers[index];
                    return (
                        <Link
                            key={point.slug}
                            href={{
                                pathname: "/portfolio/[slug]",
                                params: { slug: point.slug },
                            }}
                            tabIndex={-1}
                            aria-label={point.title}
                            className="group cursor-pointer"
                            onPointerEnter={() => onPointEnter(point, x, y)}
                            onPointerLeave={onPointLeave}
                        >
                            <circle
                                cx={x}
                                cy={y}
                                r={hitRadii[index]}
                                className="fill-transparent"
                            />
                            <circle
                                cx={x}
                                cy={y}
                                r={CIRCLE_RADIUS}
                                className={cn(
                                    "timeline-point transition-colors duration-(--dur-land) group-hover:fill-warm",
                                    activeTurn &&
                                        shouldLightUp(point, activeTurn, today)
                                        ? "fill-warm"
                                        : lane.fill,
                                )}
                            />
                        </Link>
                    );
                })}
            </g>
        );
    });
};
