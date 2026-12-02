import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import {
    messageOf,
    railsOf,
    type Rail,
    type TimelinePoint,
} from "@/lib/timeline";
import { STAGE_ENTRIES, TURNS, type Stage, type Step } from "@/data/timeline";
import { FIELDS, type Field } from "@/content/fields";
import { IconOpen } from "@/components/icons/icons";

type Entry = [Step, Stage];

const LEGEND_CN: Record<Field, string> = {
    pedagogy: "bg-ink",
    development: "bg-brand",
};

const CHIP_CN =
    "inline-flex min-h-9 items-center gap-1.5 rounded-md border border-(--line) px-3 py-1.5 font-medium text-sm text-ink transition-colors duration-(--dur-micro) hover:border-(--brand-border) focus-visible:outline-2 focus-visible:outline-brand pointer-coarse:min-h-(--size-target)";

const CONTACT_CN =
    "inline-flex items-center gap-1.5 text-brand underline decoration-(--brand-border) underline-offset-3 focus-visible:outline-2 focus-visible:outline-brand pointer-coarse:min-h-(--size-target)";

const byStart = ([, a]: Entry, [, b]: Entry): number =>
    a.start.getTime() - b.start.getTime();

const CareerStage = ({
    entry: [step, stage],
    rails,
    points,
    today,
    quiet,
}: {
    entry: Entry;
    rails: Record<Field, Rail>;
    points: TimelinePoint[];
    today: Date;
    quiet?: boolean;
}) => {
    const t = useTranslations("About.timeline");
    const projects = points.filter((point) => point.stages.includes(step));

    return (
        <li
            className="career-row"
            data-pedagogy={rails.pedagogy}
            data-development={rails.development}
        >
            <span
                aria-hidden="true"
                className="career-dot"
                data-field={stage.field}
                data-training={stage.training || undefined}
            />
            <p className="flex flex-wrap items-baseline gap-x-2.5">
                <span
                    className={cn(
                        "text-base leading-6",
                        quiet ? "font-medium text-dim" : "font-semibold",
                    )}
                >
                    {t(`stages.${step}.name`)}
                </span>
                <span className="font-mono font-medium text-xs leading-4 text-dim">
                    {t("period", messageOf(stage, today))}
                </span>
            </p>
            <p className="mt-1 text-sm leading-body text-dim">
                {t(`stages.${step}.description`)}
            </p>
            {projects.length > 0 && (
                <ul className="mt-3 ml-4 flex flex-wrap gap-2">
                    {projects.map((point) => (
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
            )}
            {rails.pedagogy === "merge" && (
                <span aria-hidden="true" className="career-merge" />
            )}
        </li>
    );
};

export const TimelineList = ({
    points,
    today,
}: {
    points: TimelinePoint[];
    today: Date;
}) => {
    const t = useTranslations("About.timeline");
    const inPeriods = new Set(TURNS.flatMap((turn) => turn.stages));
    const prologue = STAGE_ENTRIES.filter(
        ([step]) => !inPeriods.has(step),
    ).toSorted(byStart);
    const periods = TURNS.map((turn) => ({
        turn,
        stages: STAGE_ENTRIES.filter(([step]) =>
            turn.stages.includes(step),
        ).toSorted(byStart),
    }));
    const todayFields = TURNS[TURNS.length - 1].fields;
    const rails = railsOf([
        prologue.map(([, stage]) => [stage.field]),
        ...periods.map(({ turn, stages }) => [
            turn.fields,
            ...stages.map(([, stage]) => [stage.field]),
        ]),
        [todayFields],
    ]);
    const endRails = rails[rails.length - 1][0];

    return (
        <section
            aria-labelledby="career-heading"
            className="lg:sr-only lg:focus-within:not-sr-only"
        >
            <h2 id="career-heading" className="sr-only">
                {t("list.heading")}
            </h2>
            <p
                aria-hidden="true"
                className="mb-2 flex gap-4.5 font-mono font-medium text-xs text-dim"
            >
                {FIELDS.map((field) => (
                    <span
                        key={field}
                        className="inline-flex items-center gap-2"
                    >
                        <span className={cn("h-0.5 w-4", LEGEND_CN[field])} />
                        {t(`field.${field}.title`)}
                    </span>
                ))}
            </p>
            <div className="relative">
                <ol>
                    {prologue.map((entry, index) => (
                        <CareerStage
                            key={entry[0]}
                            entry={entry}
                            rails={rails[0][index]}
                            points={points}
                            today={today}
                            quiet
                        />
                    ))}
                    {periods.map(({ turn, stages }, index) => {
                        const [headRails, ...stageRails] = rails[index + 1];
                        return (
                            <li key={turn.name} className="career-period">
                                <div
                                    className="career-row career-head"
                                    data-pedagogy={headRails.pedagogy}
                                    data-development={headRails.development}
                                >
                                    <span
                                        aria-hidden="true"
                                        className="career-badge font-mono font-semibold text-2xs"
                                        data-field={turn.fields[0]}
                                    >
                                        {index + 1}
                                    </span>
                                    <p className="font-mono font-medium text-xs leading-4 text-dim">
                                        {t("period", messageOf(turn, today))}
                                    </p>
                                    <h3 className="career-title mt-0.5 mb-1.5 font-semibold text-lg leading-6.5 tracking-title">
                                        {t(`turns.${turn.name}.title`)}
                                    </h3>
                                    <p className="text-sm leading-body text-dim">
                                        {t(`turns.${turn.name}.body`)}
                                    </p>
                                </div>
                                <ol>
                                    {stages.map((entry, stageIndex) => (
                                        <CareerStage
                                            key={entry[0]}
                                            entry={entry}
                                            rails={stageRails[stageIndex]}
                                            points={points}
                                            today={today}
                                        />
                                    ))}
                                </ol>
                            </li>
                        );
                    })}
                    <li
                        className="career-row career-end"
                        data-pedagogy={endRails.pedagogy}
                        data-development={endRails.development}
                    >
                        <span
                            aria-hidden="true"
                            className="career-dot"
                            data-field={todayFields[0]}
                            data-now=""
                        />
                        <p className="font-semibold text-base leading-6">
                            {t("list.today")}
                        </p>
                        <p className="mt-1 text-sm text-dim">
                            {t("list.ask")}{" "}
                            <Link href="/contact" className={CONTACT_CN}>
                                {t("list.contact")}
                                <IconOpen className="size-icon-xs" />
                            </Link>
                        </p>
                    </li>
                </ol>
                <span aria-hidden="true" className="career-curtain" />
            </div>
        </section>
    );
};
