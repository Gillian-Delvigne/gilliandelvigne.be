import type { KeyboardEvent, PointerEvent } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { messageOf } from "@/lib/timeline";
import { TURNS, type Turn } from "@/data/timeline";
import { IconBrowse, IconOpen } from "@/components/icons/icons";
import { Hints, HINT_TAGS } from "../Hints";
import { CONTACT_CN, PERIOD_CN } from "./layout";

const tabIdOf = (turn: Turn) => `period-tab-${turn.name}`;
const panelIdOf = (turn: Turn) => `period-panel-${turn.name}`;

interface TimelinePeriodsProps {
    today: Date;
    selected: Turn;
    onSelect: (turn: Turn) => void;
    onPreview: (turn: Turn | null) => void;
}

export const TimelinePeriods = ({
    today,
    selected,
    onSelect,
    onPreview,
}: TimelinePeriodsProps) => {
    const t = useTranslations("About.timeline");
    const last = TURNS.length - 1;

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
        <div className="group/hints mt-14">
            <div className="relative">
                <p
                    id="period-heading"
                    className="font-mono font-medium text-2xs tracking-label uppercase text-dim"
                >
                    {t("turns.heading")}
                </p>
                <div className="absolute top-1/2 right-0 -translate-y-1/2">
                    <Hints
                        hints={[
                            {
                                context: "keyboard",
                                icon: IconBrowse,
                                text: t.rich("hints.tabs.keyboard", HINT_TAGS),
                            },
                        ]}
                    />
                </div>
            </div>
            <div
                role="tablist"
                aria-labelledby="period-heading"
                className="mt-4 grid grid-cols-3 gap-7"
            >
                {TURNS.map((turn, index) => (
                    <button
                        key={turn.name}
                        id={tabIdOf(turn)}
                        role="tab"
                        type="button"
                        aria-selected={turn === selected}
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
            <div className="mt-10 grid">
                {TURNS.map((turn, index) => (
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
                                : "invisible opacity-0",
                        )}
                    >
                        <p className="text-lg leading-body text-ink">
                            {t(`turns.${turn.name}.story`)}
                        </p>
                        {index === last && (
                            <div className="mt-6 text-sm text-dim">
                                <p>{t("cta.ask")}</p>
                                <Link
                                    href="/contact"
                                    className={cn(CONTACT_CN, "mt-1.5")}
                                >
                                    {t("cta.contact")}
                                    <IconOpen className="size-icon-xs" />
                                </Link>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};
