import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import type { TimelinePoint } from "@/lib/timeline";
import { TIMELINE_WIDTH, TIMELINE_HEIGHT } from "./layout";
import { percentageOf } from "@/lib/percentageOf";
import { MAX_SCORE } from "@/content/difficulty";
import { Dot } from "../Dot";

export interface Tooltip {
    point: TimelinePoint;
    x: number;
    y: number;
}

export const TimelineTooltip = ({
    tooltip,
    isTooltipVisible,
}: {
    tooltip: Tooltip | null;
    isTooltipVisible: boolean;
}) => {
    const t = useTranslations("About.timeline");
    if (!tooltip) return null;
    const { point, x, y } = tooltip;
    const left = percentageOf(x, TIMELINE_WIDTH);
    const top = percentageOf(y, TIMELINE_HEIGHT);
    const year = Math.floor(point.position);

    return (
        <div
            style={{ left: `${left}%`, top: `${top}%` }}
            className={cn(
                "-translate-x-1/2 -translate-y-full -mt-3.5 absolute pointer-events-none bg-surface w-max max-w-70 px-2.5 py-2 border border-(--line) rounded-lg font-mono font-medium text-2xs text-dim transition-opacity duration-(--dur-micro)",
                isTooltipVisible ? "opacity-100" : "opacity-0",
            )}
        >
            <span className="block font-sans font-semibold text-xs text-ink">
                {point.title}
            </span>
            <div>
                <span>
                    {t.rich("point", {
                        dot: () => <Dot />,
                        year,
                        score: point.score,
                        max: MAX_SCORE,
                    })}
                </span>
            </div>
        </div>
    );
};
