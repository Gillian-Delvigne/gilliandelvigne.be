"use client";

import { usePathname } from "next/navigation";

/* The address the visitor asked for, as typed: seeing it is how a typo gets
   spotted. A malformed escape (`%E0`) makes decodeURI throw: show it raw. */
const decode = (path: string): string => {
    try {
        return decodeURI(path);
    } catch {
        return path;
    }
};

const RequestedPath = ({ className }: { className?: string }) => (
    <p className={className}>{decode(usePathname())}</p>
);

export default RequestedPath;
