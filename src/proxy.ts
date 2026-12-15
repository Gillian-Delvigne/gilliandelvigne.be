import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { isDecodable } from "./lib/pathname";

export const config = {
    matcher: [
        // Pages: everything but internals and files (a dot in the path)
        "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
        // Files whose address carries an escape: only to check it decodes
        "/((?!api|trpc|_next|_vercel).*%.*\\..*)",
    ],
};

const handleI18n = createMiddleware(routing);

/* next-intl hands an undecodable address on to Next "which in turn responds
   with a 400"; but the 404 page wears the menu, whose usePathname would
   throw on it (500). Answer the 400 here, before any rendering. */
export const proxy = (request: NextRequest) => {
    const { pathname } = request.nextUrl;
    if (!isDecodable(pathname)) return new NextResponse(null, { status: 400 });
    if (pathname.includes(".")) return NextResponse.next();
    return handleI18n(request);
};
