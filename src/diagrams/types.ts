/* The diagrams' types, without their data: a type import is erased, so a client
   component can use them without shipping generated.ts. */
import type { diagrams } from "./generated";

export type DiagramName = keyof typeof diagrams;

export interface DiagramData {
    title: string;
    desc: string;
    svg: string;
    width: number;
}

export type DiagramTable = Partial<Record<DiagramName, DiagramData>>;
