import Script from "next/script";
import { preconnect } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import type { Locale } from "@/content";

declare global {
    interface Window {
        turnstile?: {
            render: (
                container: string | HTMLElement,
                options: {
                    sitekey: string;
                    theme?: "light" | "dark" | "auto";
                    size?: "compact";
                    appearance?: "interaction-only";
                    language?: Locale;
                },
            ) => string;
            remove: (widgetId: string) => void;
        };
    }
}

export const Turnstile = () => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [ready, setReady] = useState(false);
    const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
    const locale = useLocale();
    preconnect("https://challenges.cloudflare.com");

    useEffect(() => {
        const el = containerRef.current;
        if (!ready || !el || !window.turnstile) return;

        const widgetId = window.turnstile.render(el, {
            sitekey: siteKey,
            theme: "dark",
            size: "compact",
            appearance: "interaction-only",
            language: locale,
        });

        return () => {
            window.turnstile?.remove(widgetId);
        };
    }, [siteKey, ready, locale]);

    return (
        <>
            <Script
                src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
                strategy="lazyOnload"
                onReady={() => {
                    setReady(true);
                }}
            />
            <div ref={containerRef}></div>
        </>
    );
};
