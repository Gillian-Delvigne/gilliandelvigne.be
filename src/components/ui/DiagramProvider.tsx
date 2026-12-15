"use client";

import { createContext, use, type ReactNode } from "react";
import type {
    DiagramData,
    DiagramName,
    DiagramTable,
} from "@/diagrams/types";

/* A page hands its diagrams over once; every place that draws one reads it
   here by name, so that no diagram travels twice to the browser. */
const DiagramContext = createContext<DiagramTable>({});

export const DiagramProvider = ({
    diagrams,
    children,
}: {
    diagrams: DiagramTable;
    children: ReactNode;
}) => <DiagramContext value={diagrams}>{children}</DiagramContext>;

export const useDiagram = (name: DiagramName): DiagramData => {
    const diagram = use(DiagramContext)[name];
    if (!diagram) throw new Error(`Diagram ${name} is not in this page's table`);
    return diagram;
};
