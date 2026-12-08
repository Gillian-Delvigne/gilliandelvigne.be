"use client";

import { useRef, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { Dialog, TARGET } from "./Dialog";
import Button from "./Button";
import { IconExpand } from "../icons/icons";

export const FullscreenDiagram = ({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) => {
    const fullRef = useRef<HTMLDialogElement>(null);
    const t = useTranslations("Media");
    return (
        <>
            <Button
                variant="quiet"
                aria-label={t("expand")}
                onClick={() => fullRef.current?.showModal()}
                className={cn(
                    TARGET,
                    "absolute top-4 right-4 hover:text-brand",
                )}
            >
                <IconExpand className="size-icon-md" />
            </Button>
            <Dialog
                variant="full"
                ref={fullRef}
                dialogLabel={title}
                closeLabel={t("expandedClose")}
            >
                <div className="flex-1 min-h-0 overflow-auto">{children}</div>
            </Dialog>
        </>
    );
};
