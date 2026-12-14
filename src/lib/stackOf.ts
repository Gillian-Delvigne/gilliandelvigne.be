import type { Stack } from "@/data/site";
import { majorOf } from "./majorOf";

interface Dep {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
}

export const stackOf = (stack: Stack, pkg: Dep): string[] => {
    const deps = { ...pkg.devDependencies, ...pkg.dependencies };
    return Object.entries(stack).map(([name, depName]) => {
        const major = majorOf(deps[depName] ?? "");
        return major && major !== "0" ? `${name} ${major}` : name;
    });
};
