import type messages from "../../messages/fr.json";
import type { Locale } from "@/content";
import type { getPathname } from "@/i18n/navigation";

export type NavKeys = keyof (typeof messages)["Nav"];
import type { ComponentProps } from "react";
import type { Link } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";

export type Href = Parameters<typeof getPathname>[0]["href"];
export type Hrefs = Partial<Record<Locale, Href>>;

/* A breadcrumb may point at a dynamic route ("/blog/[category]"), which then
   requires the object form. So we reuse exactly the type <Link> accepts rather
   than maintaining an approximate copy of it. */
export type Crumb = {
    label: string;
    href: ComponentProps<typeof Link>["href"];
};

export interface NavEntry {
    key: NavKeys;
    href: StaticPathname;
}

export interface NavItem {
    href: StaticPathname;
    label: string;
    dek: string;
}
