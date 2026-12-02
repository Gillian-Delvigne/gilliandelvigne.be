import { useTranslations } from "next-intl";
import { TURNS, type Turn } from "@/data/timeline";
import { messageOf } from "@/lib/timeline";
import { TURN_CN } from "./layout";
import { IconBrowse, IconPin, IconPreview } from "@/components/icons/icons";
import { Hints, HINT_TAGS, type HintProps } from "../Hints";

interface TimelineTurnsProps {
    today: Date;
    pinned: Turn | null;
    onPin: (turn: Turn) => void;
    onHover: (turn: Turn | null) => void;
}

export const TimelineTurns = ({
    today,
    pinned,
    onPin,
    onHover,
}: TimelineTurnsProps) => {
    const t = useTranslations("About.timeline");

    const hints: HintProps[] = [
        {
            context: "mouse",
            icon: IconPreview,
            text: t.rich("hints.turns.mouse.preview"),
        },
        {
            context: "mouse",
            icon: IconPin,
            text: t.rich("hints.turns.mouse.pin"),
        },
        {
            context: "touch",
            icon: IconPin,
            text: t.rich("hints.turns.touch.pin"),
        },
        {
            context: "keyboard",
            icon: IconBrowse,
            text: t.rich("hints.turns.keyboard.browse", HINT_TAGS),
        },
        {
            context: "keyboard",
            icon: IconPin,
            text: t.rich("hints.turns.keyboard.pin", HINT_TAGS),
        },
    ];

    return (
        <div className="group/hints">
            <p
                id="turn-heading"
                className="mt-7 font-mono font-medium text-2xs tracking-label uppercase text-dim"
            >
                {t("turns.heading")}
            </p>
            <Hints hints={hints} />
            <ol
                aria-labelledby="turn-heading"
                className="mt-3 grid grid-cols-3 gap-7"
            >
                {TURNS.map((turn, index) => (
                    <li key={turn.name}>
                        <button
                            aria-pressed={turn === pinned}
                            className={TURN_CN.btn}
                            type="button"
                            onClick={() => onPin(turn)}
                            onPointerEnter={() => onHover(turn)}
                            onPointerLeave={() => onHover(null)}
                            onFocus={() => onHover(turn)}
                            onBlur={() => onHover(null)}
                        >
                            <span className={TURN_CN.nb}>{index + 1}</span>
                            <span className={TURN_CN.period}>
                                {t("period", messageOf(turn, today))}
                            </span>
                            <span className={TURN_CN.title}>
                                {t(`turns.${turn.name}.title`)}
                            </span>
                            <span className={TURN_CN.body}>
                                {t(`turns.${turn.name}.body`)}
                            </span>
                        </button>
                    </li>
                ))}
            </ol>
        </div>
    );
};
