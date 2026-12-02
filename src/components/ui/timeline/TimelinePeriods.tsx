import type { KeyboardEvent, PointerEvent } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { messageOf, stagesOf, type TimelinePoint } from "@/lib/timeline";
import { TURNS, type Turn } from "@/data/timeline";
import { IconOpen } from "@/components/icons/icons";
import { CHIP_CN, PERIOD_CN } from "./layout";

const tabIdOf = (turn: Turn) => `period-tab-${turn.name}`;
const panelIdOf = (turn: Turn) => `period-panel-${turn.name}`;

interface TimelinePeriodsProps {
    points: TimelinePoint[];
    today: Date;
    selected: Turn;
    previewed: Turn | null;
    onSelect: (turn: Turn) => void;
    onPreview: (turn: Turn | null) => void;
}

export const TimelinePeriods = ({
    points,
    today,
    selected,
    previewed,
    onSelect,
    onPreview,
}: TimelinePeriodsProps) => {
    const t = useTranslations("About.timeline");
    const last = TURNS.length - 1;
    const projectsOf = (turn: Turn) =>
        points.filter((point) =>
            point.stages.some((stage) => turn.stages.includes(stage)),
        );

    const onKeyDown = (event: KeyboardEvent, index: number) => {
        const target = {
            ArrowRight: index === last ? 0 : index + 1,
            ArrowLeft: index === 0 ? last : index - 1,
            Home: 0,
            End: last,
        }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        onSelect(TURNS[target]);
        document.getElementById(tabIdOf(TURNS[target]))?.focus();
    };
    const onEnter = (event: PointerEvent, turn: Turn) => {
        if (event.pointerType === "mouse") onPreview(turn);
    };

    return (
        <div className="mt-8">
            <div
                role="tablist"
                aria-label={t("turns.heading")}
                className="grid grid-cols-3 gap-7 border-b border-(--line)"
            >
                {TURNS.map((turn, index) => (
                    <button
                        key={turn.name}
                        id={tabIdOf(turn)}
                        role="tab"
                        type="button"
                        aria-selected={turn === selected}
                        data-preview={turn === previewed || undefined}
                        aria-controls={panelIdOf(turn)}
                        tabIndex={turn === selected ? 0 : -1}
                        className={PERIOD_CN.tab}
                        onClick={() => onSelect(turn)}
                        onKeyDown={(event) => onKeyDown(event, index)}
                        onPointerEnter={(event) => onEnter(event, turn)}
                        onPointerLeave={() => onPreview(null)}
                    >
                        <span className="flex items-center gap-2.5">
                            <span className={PERIOD_CN.badge}>{index + 1}</span>
                            <span className="font-mono font-medium text-2xs text-dim">
                                {t("period", messageOf(turn, today))}
                            </span>
                        </span>
                        <span className={PERIOD_CN.title}>
                            {t(`turns.${turn.name}.title`)}
                        </span>
                    </button>
                ))}
            </div>
            <div className="grid pt-7">
                {TURNS.map((turn) => (
                    <div
                        key={turn.name}
                        id={panelIdOf(turn)}
                        role="tabpanel"
                        aria-labelledby={tabIdOf(turn)}
                        tabIndex={0}
                        className={cn(
                            PERIOD_CN.panel,
                            turn === selected
                                ? "opacity-100"
                                : "invisible translate-y-2 opacity-0",
                        )}
                    >
                        <div className="flex items-start justify-center gap-10">
                            <ul className="flex shrink-0 flex-col gap-4 text-sm leading-body">
                                {stagesOf(turn).map(([step, stage]) => (
                                    <li key={step} className="period-stage">
                                        <span
                                            aria-hidden="true"
                                            className="period-dot"
                                            data-field={stage.field}
                                            data-training={stage.training || undefined}
                                        />
                                        <span className="block font-semibold text-base text-ink">
                                            {t(`stages.${step}.name`)}
                                        </span>
                                        <span className="block text-dim">
                                            {t(`stages.${step}.role`)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                            <p className="max-w-(--measure-prose) text-base leading-body text-ink text-justify hyphens-auto">
                                {t(`turns.${turn.name}.story`)}
                            </p>
                        </div>
                        <ul className="mt-6 flex flex-wrap justify-center gap-2">
                            {projectsOf(turn).map((point) => (
                                <li key={point.slug}>
                                    <Link
                                        href={{
                                            pathname: "/portfolio/[slug]",
                                            params: { slug: point.slug },
                                        }}
                                        className={CHIP_CN}
                                    >
                                        {point.short ?? point.title}
                                        <IconOpen className="size-icon-xs text-brand" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    );
};
