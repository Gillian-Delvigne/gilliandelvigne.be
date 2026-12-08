"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { TimelinePoint } from "@/lib/timeline";
import { TURNS, type Turn } from "@/data/timeline";
import { positionOf } from "@/lib/positionOf";
import { yearOf } from "@/lib/yearOf";
import {
    TIMELINE_WIDTH,
    TIMELINE_HEIGHT,
    GUT,
    PAD,
    AXIS_START,
    CURTAIN_BOTTOM,
} from "./layout";
import { TimelineFieldLabels } from "./TimelineFieldLabels";
import { TimelineStages } from "./TimelineStages";
import { TimelinePoints } from "./TimelinePoints";
import { TimelineAxis } from "./TimelineAxis";
import { TimelineMarkers } from "./TimelineMarkers";
import { TimelinePeriods } from "./TimelinePeriods";
import { useTimelineIntro } from "./useTimelineIntro";
import { TimelineTooltip, type Tooltip } from "./TimelineTooltip";
import {
    IconBrowse,
    IconOpen,
    IconPin,
    IconPreview,
} from "@/components/icons/icons";
import { Hints, HINT_TAGS, type HintProps } from "../Hints";

export const TimelineView = ({
    points,
    today,
}: {
    points: TimelinePoint[];
    today: Date;
}) => {
    const t = useTranslations("About.timeline");
    const [pinnedTurn, setPinnedTurn] = useState<Turn | null>(null);
    const [hoveredTurn, setHoveredTurn] = useState<Turn | null>(null);
    const [tooltip, setTooltip] = useState<Tooltip | null>(null);
    const [isTooltipVisible, setIsTooltipVisible] = useState(false);
    const figureRef = useRef<HTMLDivElement>(null);
    const intro = useTimelineIntro({ figureRef });
    const viewbox = `0 0 ${TIMELINE_WIDTH} ${TIMELINE_HEIGHT}`;
    const getPositionOf = (year: number): number => {
        return (
            GUT +
            positionOf(
                year,
                AXIS_START,
                TIMELINE_WIDTH - GUT - PAD,
                yearOf(today),
            )
        );
    };

    const selectedTurn = pinnedTurn ?? TURNS[0];
    const activeTurn = hoveredTurn ?? (intro === "done" ? selectedTurn : null);

    const onPointEnter = (point: TimelinePoint, x: number, y: number) => {
        setIsTooltipVisible(true);
        setTooltip({ point, x, y });
    };
    const onPointLeave = () => {
        setIsTooltipVisible(false);
    };

    const figureHints: HintProps[] = [
        {
            context: "mouse",
            icon: IconPreview,
            text: t.rich("hints.figure.mouse.read"),
        },
        {
            context: "mouse",
            icon: IconPin,
            text: t.rich("hints.figure.mouse.choose"),
        },
        {
            context: "touch",
            icon: IconOpen,
            text: t.rich("hints.figure.touch.open"),
        },
        {
            context: "touch",
            icon: IconPin,
            text: t.rich("hints.figure.touch.choose"),
        },
        {
            context: "keyboard",
            icon: IconBrowse,
            text: t.rich("hints.figure.keyboard", HINT_TAGS),
        },
    ];

    return (
        <div className="group/hints" data-intro={intro}>
            <Hints hints={figureHints} />
            <div ref={figureRef} className="relative">
                <svg
                    viewBox={viewbox}
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                >
                    <TimelineFieldLabels today={today} />
                    <TimelineStages
                        today={today}
                        getPositionOf={getPositionOf}
                        activeTurn={activeTurn}
                    />
                    <TimelinePoints
                        points={points}
                        today={today}
                        getPositionOf={getPositionOf}
                        activeTurn={activeTurn}
                        onPointEnter={onPointEnter}
                        onPointLeave={onPointLeave}
                    />
                    <TimelineAxis
                        today={today}
                        getPositionOf={getPositionOf}
                    />
                    <TimelineMarkers
                        today={today}
                        getPositionOf={getPositionOf}
                        activeTurn={activeTurn}
                        onPin={setPinnedTurn}
                        onHover={setHoveredTurn}
                    />
                </svg>
                <div
                    aria-hidden="true"
                    className="timeline-curtain"
                    style={{
                        left: `${(GUT / TIMELINE_WIDTH) * 100}%`,
                        bottom: `${((TIMELINE_HEIGHT - CURTAIN_BOTTOM) / TIMELINE_HEIGHT) * 100}%`,
                    }}
                />
                <TimelineTooltip
                    tooltip={tooltip}
                    isTooltipVisible={isTooltipVisible}
                />
            </div>
            <TimelinePeriods
                points={points}
                today={today}
                selected={selectedTurn}
                previewed={hoveredTurn}
                onSelect={setPinnedTurn}
                onPreview={setHoveredTurn}
            />
        </div>
    );
};
