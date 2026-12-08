import { useEffect, useState, type RefObject } from "react";
import { INTRO } from "./layout";

export type Intro = "pending" | "playing" | "done";

const isRevealedBySafety = (figure: HTMLElement): boolean =>
    figure
        .querySelector(".timeline-curtain")
        ?.getAnimations()
        .some((animation) => Number(animation.currentTime) >= INTRO.safety) ??
    false;

export const useTimelineIntro = ({
    figureRef,
}: {
    figureRef: RefObject<HTMLElement | null>;
}): Intro => {
    const [intro, setIntro] = useState<Intro>("pending");

    useEffect(() => {
        const figure = figureRef.current;
        if (!figure) return;

        const timers: number[] = [];
        const later = (ms: number, run: () => void) => {
            timers.push(window.setTimeout(run, ms));
        };

        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
            later(0, () => setIntro("done"));
            return () => timers.forEach(clearTimeout);
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                observer.disconnect();
                if (isRevealedBySafety(figure)) return setIntro("done");
                setIntro("playing");
                later(INTRO.duration, () => setIntro("done"));
            },
            { threshold: INTRO.threshold },
        );
        observer.observe(figure);

        return () => {
            observer.disconnect();
            timers.forEach(clearTimeout);
        };
    }, [figureRef]);

    return intro;
};
