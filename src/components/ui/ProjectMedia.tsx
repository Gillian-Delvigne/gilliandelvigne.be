"use client";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { cn } from "@/lib/cn";
import type { Project } from "@/content/projects";
import { useLocale, useTranslations } from "next-intl";
import Button from "./Button";
import {
    IconChevronLeft,
    IconChevronRight,
    IconExpand,
    IconGallery,
    IconPlay,
} from "../icons/icons";
import { Dialog, TARGET } from "./Dialog";
import { Dot } from "./Dot";
import { DiagramArt, type DiagramPlace } from "./Diagram";
import type { DiagramName } from "@/diagrams/types";

const DemoPlayer = dynamic(
    () => import("./DemoPlayer").then((m) => m.DemoPlayer),
    { ssr: false },
);

type Gallery = NonNullable<NonNullable<Project["media"]>["gallery"]>;
type Item = Gallery[number];

/* Velite has checked every diagram name of the gallery. */
const diagram = (item: Item, place: DiagramPlace): ReactNode =>
    item.kind === "diagram" ? (
        <DiagramArt name={item.src as DiagramName} place={place} />
    ) : null;

/* The strip keeps five places on wide screens, three on narrow ones, whatever
   the number of media (decision of 2026-12-04): thumbnails keep one size on
   every project. Past the last place, it opens on the rest of the gallery. */
const PLACES = { wide: 5, narrow: 3 } as const;

const STAGE =
    "relative overflow-hidden bg-(--sunk) border border-(--line-soft) aspect-video rounded-md col-span-full cursor-pointer";

const FRAME =
    "relative block aspect-video w-full overflow-hidden bg-(--sunk) border transition-colors duration-(--dur-micro) hover:border-(--brand-border) cursor-pointer";

const PICTURE =
    "object-cover transition-[filter] duration-(--dur-micro) group-hover:brightness-115";

const Badge = ({ children }: { children: ReactNode }) => (
    <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-sm bg-bg/85 px-1.5 py-0.5 font-mono text-2xs font-medium text-ink">
        {children}
    </span>
);

const More = ({ count, className }: { count: number; className: string }) => (
    <span
        aria-hidden="true"
        className={cn(
            "absolute inset-0 grid place-items-center bg-bg/75 font-mono text-lg font-semibold text-ink",
            className,
        )}
    >
        +{count}
    </span>
);

export const ProjectMedia = ({
    title,
    gallery,
}: {
    title: string;
    gallery: Gallery;
}) => {
    const galleryRef = useRef<HTMLDialogElement>(null);
    const fullRef = useRef<HTMLDialogElement>(null);
    const [index, setIndex] = useState<number>(0);
    const [open, setOpen] = useState(false);
    const t = useTranslations("Media");
    const locale = useLocale();
    if (gallery.length === 0) return null;

    const total = gallery.length;
    const current = gallery[index];
    const isFirst = index === 0;
    const isLast = index === total - 1;

    const next = (): void => {
        if (index < total - 1) setIndex(index + 1);
    };

    const previous = (): void => {
        if (index > 0) setIndex(index - 1);
    };

    const handleArrowKeys = (event: KeyboardEvent<HTMLDialogElement>): void => {
        if (event.key === "ArrowRight") next();
        else if (event.key === "ArrowLeft") previous();
    };

    const openAt = (at: number): void => {
        setIndex(at);
        setOpen(true);
        galleryRef.current?.showModal();
    };

    const openFullscreen = (): void => {
        fullRef.current?.showModal();
    };

    const picture = (item: Item, sizes: string, eager = false): ReactNode => {
        if (item.kind === "diagram") return null;
        const src = item.kind === "video" ? item.poster : item.src;
        return (
            <Image
                src={src}
                alt=""
                placeholder="blur"
                fill
                sizes={sizes}
                className={PICTURE}
                loading={eager ? "eager" : undefined}
                fetchPriority={eager ? "high" : undefined}
            />
        );
    };

    const shown = Math.min(total, PLACES.wide);

    return (
        <section className="mt-10">
            <button
                type="button"
                onClick={() => openAt(0)}
                aria-label={t("open", { total })}
                className={cn(FRAME, "group rounded-card border-(--line)")}
            >
                {gallery[0].kind === "diagram"
                    ? diagram(gallery[0], "lead")
                    : picture(
                          gallery[0],
                          "(min-width: 64rem) 58vw, 100vw",
                          true,
                      )}
                {gallery[0].kind === "video" && (
                    <span className="absolute top-1/2 left-1/2 grid size-13 -translate-1/2 place-items-center rounded-full border border-(--line) bg-bg/75 text-ink backdrop-blur-sm transition-colors duration-(--dur-micro) group-hover:border-(--brand-border) group-hover:text-brand">
                        <IconPlay className="size-icon-md" />
                    </span>
                )}
                {total > 1 && (
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-2 rounded-md border border-(--line) bg-bg/80 px-3 py-1.5 text-sm font-medium text-ink backdrop-blur-sm transition-colors duration-(--dur-micro) group-hover:border-(--brand-border) group-hover:text-brand">
                        <IconGallery className="size-icon-sm" />
                        {t("gallery")}{" "}
                        <span className="font-mono text-xs text-dim">
                            {total}
                        </span>
                    </span>
                )}
            </button>

            {total > 1 && (
                <ul className="mt-2 grid grid-cols-3 gap-2 md:grid-cols-5">
                    {gallery.slice(0, shown).map((item, at) => {
                        const moreWide =
                            total > PLACES.wide && at === PLACES.wide - 1;
                        const moreNarrow =
                            total > PLACES.narrow && at === PLACES.narrow - 1;
                        const rest = total - at;
                        return (
                            <li
                                key={at}
                                className={cn(
                                    at >= PLACES.narrow && "max-md:hidden",
                                )}
                            >
                                <button
                                    type="button"
                                    onClick={() => openAt(at)}
                                    aria-label={
                                        moreWide || moreNarrow
                                            ? t("more", {
                                                  caption: item.caption,
                                                  count: rest - 1,
                                              })
                                            : t("openItem", {
                                                  caption: item.caption,
                                              })
                                    }
                                    className={cn(
                                        FRAME,
                                        "group rounded-md border-(--line-soft)",
                                    )}
                                >
                                    {item.kind === "diagram"
                                        ? diagram(item, "thumb")
                                        : picture(
                                              item,
                                              "(min-width: 64rem) 11vw, 31vw",
                                          )}
                                    {item.kind === "video" && (
                                        <Badge>
                                            <IconPlay className="size-2.5" />
                                            <span className="sr-only">
                                                {t("video")}
                                            </span>
                                            {item.duration}
                                        </Badge>
                                    )}
                                    {moreWide && (
                                        <More
                                            count={rest - 1}
                                            className="max-md:hidden"
                                        />
                                    )}
                                    {moreNarrow && (
                                        <More
                                            count={rest - 1}
                                            className="md:hidden"
                                        />
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}

            <Dialog
                variant={"panel"}
                ref={galleryRef}
                dialogLabel={t.rich("galleryTitle", {
                    dot: () => <Dot />,
                    project: title,
                })}
                closeLabel={t("close")}
                onKeyDown={handleArrowKeys}
                onClose={() => setOpen(false)}
            >
                <figure className="grid grid-cols-media max-md:grid-cols-1 gap-4">
                    {current.kind === "video" ? (
                        <div className={cn(STAGE, "cursor-auto")}>
                            {open && (
                                <DemoPlayer
                                    key={index}
                                    src={current.src}
                                    poster={current.poster.src}
                                    lang={locale}
                                />
                            )}
                        </div>
                    ) : (
                        <button
                            type="button"
                            className={STAGE}
                            onClick={openFullscreen}
                        >
                            {current.kind === "capture" ? (
                                <Image
                                    src={current.src}
                                    alt=""
                                    placeholder="blur"
                                    fill
                                    className="object-contain"
                                    sizes="(min-width: 67.5rem) 59.75rem, (min-width: 48rem) calc(100vw - 7.75rem), calc(100vw - 4rem)"
                                ></Image>
                            ) : (
                                diagram(current, "scene")
                            )}
                        </button>
                    )}
                    <span className="flex items-center text-sm gap-3 col-start-2 row-start-2 max-md:col-start-1 max-md:justify-center">
                        {current.kind !== "video" && (
                            <>
                                <Button
                                    variant="quiet"
                                    aria-label={t("expand")}
                                    onClick={openFullscreen}
                                    className={TARGET}
                                >
                                    <IconExpand className="size-icon-md" />
                                </Button>
                                <span
                                    aria-hidden="true"
                                    className="w-px h-icon-md bg-(--line) mx-2"
                                />
                            </>
                        )}
                        <Button
                            className={TARGET}
                            variant="quiet"
                            onClick={previous}
                            aria-label={t("previous")}
                            aria-disabled={isFirst}
                        >
                            <IconChevronLeft className="size-icon-md" />
                        </Button>
                        <span
                            aria-hidden="true"
                            className="text-dim font-mono text-center"
                        >
                            {t("counter", { current: index + 1, total })}
                        </span>
                        <span className="sr-only" aria-live="polite">
                            {t("counterLabel", { current: index + 1, total })}
                        </span>
                        <Button
                            className={TARGET}
                            variant="quiet"
                            onClick={next}
                            aria-label={t("next")}
                            aria-disabled={isLast}
                        >
                            <IconChevronRight className="size-icon-md" />
                        </Button>
                    </span>
                    {/* Every caption sits in the same cell, only the current one
                        visible: the cell keeps the height of the longest, so the
                        centred dialog does not jump from one media to the next. */}
                    <figcaption
                        aria-hidden
                        className="grid items-center text-sm text-dim col-start-1 max-md:row-start-3 max-md:text-center max-md:min-h-12"
                    >
                        {gallery.map((item, at) => (
                            <span
                                key={at}
                                className={cn(
                                    "[grid-area:1/1]",
                                    at !== index && "invisible",
                                )}
                            >
                                {item.caption}
                            </span>
                        ))}
                    </figcaption>
                </figure>
            </Dialog>
            <Dialog
                variant="full"
                ref={fullRef}
                dialogLabel={t.rich("fullTitle", {
                    dot: () => <Dot />,
                    project: title,
                    current: index + 1,
                    total,
                })}
                closeLabel={t("expandedClose")}
            >
                <div className="relative flex-1 min-h-0 overflow-auto">
                    {current.kind === "capture" ? (
                        <Image
                            src={current.src}
                            alt=""
                            placeholder="blur"
                            className="h-full w-auto max-w-none mx-auto"
                            sizes="(min-width: 75rem) calc(100vw - 10.75rem), 300vw"
                        ></Image>
                    ) : (
                        diagram(current, "fullscreen")
                    )}
                </div>
            </Dialog>
        </section>
    );
};
