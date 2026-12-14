import type { NavEntry } from "@/types/navigation";
import type pkg from "../../package.json";

export type Pkg = typeof pkg;
export type DepName = keyof Pkg["dependencies"] | keyof Pkg["devDependencies"];
export type Stack = Record<string, DepName>;

/**
 * Locale-invariant site metadata.
 *
 * Whatever changes with the locale — title, description, OG text — lives in
 * messages/{fr,en}.json and will be read by `generateMetadata` in T-033.
 */
export const SITE = {
    name: "Gillian Delvigne",
    author: "Gillian Delvigne",
    github: "https://github.com/Gillian-Delvigne",
    linkedin: "https://linkedin.com/in/gilliandelvigne",
    repo: "https://github.com/Gillian-Delvigne/gilliandelvigne.be",
    url: process.env.NEXT_PUBLIC_WEBSITE_URL ?? "http://localhost:3000",
    stack: {
        Next: "next",
        React: "react",
        Tailwind: "tailwindcss",
        Velite: "velite",
    } satisfies Stack,
} as const;

export const NAV = [
    { key: "home", href: "/" },
    { key: "portfolio", href: "/portfolio" },
    { key: "blog", href: "/blog" },
    { key: "about", href: "/about" },
    { key: "contact", href: "/contact" },
] as const satisfies readonly NavEntry[];
