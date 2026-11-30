"use client";

import { useState } from "react";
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

export const TimelineView = ({
    points,
    today,
}: {
    points: TimelinePoint[];
    today: Date;
}) => {
    const [pinnedTurn, setPinnedTurn] = useState<Turn | null>(null);
    const [hoveredTurn, setHoveredTurn] = useState<Turn | null>(null);
    const viewbox = `0 0 ${TIMELINE_WIDTH} ${TIMELINE_HEIGHT}`;
    const getPositionOf = (year: number) => {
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

    const onHover = (turn: Turn | null) => {
        setHoveredTurn(turn);
    };

    const activeTurn = hoveredTurn ?? pinnedTurn;

    return (
        <div>
            <svg viewBox={viewbox} xmlns="http://www.w3.org/2000/svg">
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
                />
                <TimelineAxis today={today} getPositionOf={getPositionOf} />
                <TimelineMarkers
                    today={today}
                    getPositionOf={getPositionOf}
                    activeTurn={activeTurn}
                    onPin={onPin}
                    onHover={onHover}
                />
            </svg>
            <TimelineTurns
                today={today}
                pinned={pinnedTurn}
                onPin={onPin}
                onHover={onHover}
            />
        </div>
    );
};
