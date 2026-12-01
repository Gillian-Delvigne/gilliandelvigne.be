import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Context = "mouse" | "touch" | "keyboard";

export interface HintProps {
    context: Context;
    icon: ComponentType<{ className?: string }>;
    text: ReactNode;
}

const KBD_CN =
    "font-mono font-semibold text-2xs leading-none px-1 py-0.5 border border-b-2 border-(--line-abs) rounded-sm text-ink";

const KbdKey = ({ children }: { children: ReactNode }) => (
    <kbd className={KBD_CN}>{children}</kbd>
);

export const HINT_TAGS = {
    kbd: (children: ReactNode) => <KbdKey>{children}</KbdKey>,
};

const classesOf: Record<Context, string> = {
    mouse: "pointer-fine:group-not-has-focus-visible/hints:inline-flex",
    touch: "pointer-coarse:inline-flex",
    keyboard: "group-has-focus-visible/hints:inline-flex",
};

const Hint = ({ context, icon: Icon, text }: HintProps) => {
    return (
        <span
            className={cn(
                "hidden items-center gap-1.5 text-nowrap",
                classesOf[context],
            )}
        >
            <Icon className="size-icon-xs text-brand" />
            <span className="font-mono font-medium text-2xs leading-none text-dim">
                {text}
            </span>
        </span>
    );
};

export const Hints = ({ hints }: { hints: HintProps[] }) => {
    return (
        <div
            className="flex flex-nowrap justify-start gap-4 max-lg:flex-wrap py-4"
            aria-hidden="true"
        >
            {hints.map((hint, index) => (
                <Hint key={index} {...hint} />
            ))}
        </div>
    );
};
