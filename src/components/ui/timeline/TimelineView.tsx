"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { TimelinePoint } from "@/lib/timeline";
import type { Turn } from "@/data/timeline";
import { positionOf } from "@/lib/positionOf";
import { yearOf } from "@/lib/yearOf";
import {
    TIMELINE_WIDTH,
    TIMELINE_HEIGHT,
    GUT,
    PAD,
    AXIS_START,
} from "./layout";
import { TimelineFieldLabels } from "./TimelineFieldLabels";
import { TimelineStages } from "./TimelineStages";
import { TimelinePoints } from "./TimelinePoints";
import { TimelineAxis } from "./TimelineAxis";
import { TimelineMarkers } from "./TimelineMarkers";
import { TimelineTurns } from "./TimelineTurns";
import { TimelineTooltip, type Tooltip } from "./TimelineTooltip";
import { IconOpen, IconPreview } from "@/components/icons/icons";
import { Hints, type HintProps } from "../Hints";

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

    const onPin = (turn: Turn) => {
        if (turn === pinnedTurn) return setPinnedTurn(null);
        setPinnedTurn(turn);
    };
    const onHover = (turn: Turn | null) => setHoveredTurn(turn);
    const activeTurn = hoveredTurn ?? pinnedTurn;

    const onPointEnter = (point: TimelinePoint, x: number, y: number) => {
        setIsTooltipVisible(true);
        setTooltip({ point, x, y });
    };
    const onPointLeave = () => {
        setIsTooltipVisible(false);
    };

    const pointHints: HintProps[] = [
        {
            context: "mouse",
            icon: IconPreview,
            text: t.rich("hints.points.mouse.preview"),
        },
        {
            context: "mouse",
            icon: IconOpen,
            text: t.rich("hints.points.mouse.open"),
        },
        {
            context: "touch",
            icon: IconOpen,
            text: t.rich("hints.points.touch.open"),
        },
    ];

    return (
        <div>
            <div className="group/hints">
                <Hints hints={pointHints} />
                <div className="rounded-card border border-(--line) p-8">
                    <div className="relative">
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
                                onPin={onPin}
                                onHover={onHover}
                            />
                        </svg>
                        <TimelineTooltip
                            tooltip={tooltip}
                            isTooltipVisible={isTooltipVisible}
                        />
                    </div>
                </div>
            </div>
            <TimelineTurns
                today={today}
                pinned={pinnedTurn}
                onPin={onPin}
                onHover={onHover}
            />
        </div>
    );
};
