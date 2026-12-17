"use server";

import * as z from "zod";
import { getTranslations } from "next-intl/server";
import { type Locale, isLocale } from "@/content";
import type {
    ContactInfo,
    ContactFormState,
    ContactErrorCode,
    TurnstileVerdict,
} from "@/types/contact";
import { ContactData } from "@/lib/validation";
import sendEmail from "@/lib/email";
import { logger } from "@/lib/logger";
import { isString } from "@/lib/isString";

export default async function handleSubmit(
    locale: Locale,
    state: ContactFormState,
    formData: FormData,
): Promise<ContactFormState> {
    if (!isLocale(locale)) return { status: "initial" };

    const t = await getTranslations({
        locale: locale,
        namespace: "Contact.form",
    });
    const {
        site,
        name,
        email,
        message,
        "cf-turnstile-response": token,
    } = Object.fromEntries(formData);

    const inputs = {
        name: name ? name.toString().trim() : "",
        email: email ? email.toString().trim() : "",
        message: message ? message.toString().trim() : "",
    };

    const result = ContactData.safeParse({
        name,
        email,
        message,
    });

    if (site) return { status: "success" };
    if (result.success) {
        const cfResult = await validateTurnstileToken(token);
        try {
            if (cfResult.outcome === "failed") {
                return {
                    status: "turnstileError",
                    inputs,
                    turnstileError: t("turnstile-msg"),
                };
            }
            await sendEmail(result.data);
            return { status: "success" };
        } catch (err) {
            logger("ERROR", "Error: ", err);
            return {
                status: "sendingError",
                inputs,
                // The address only travels in the reply to a failed send:
                // it never sits in the static page, the bundle or the messages.
                sendingError: t("error-msg", {
                    email: process.env.TO_EMAIL ?? "",
                }),
            };
        }
    }
    const zodErrors = z.flattenError(result.error, (issue) => {
        const code = issue.message as ContactErrorCode;
        if (issue.code === "too_big")
            return t(`errors.${code}`, { max: issue.maximum as number });
        return t(`errors.${code}`);
    });
    const errors: Partial<Record<keyof ContactInfo, string>> = {};
    for (const [key, value] of Object.entries(zodErrors.fieldErrors) as [
        keyof ContactInfo,
        string[],
    ][]) {
        errors[key] = value[0];
    }
    return {
        status: "formatError",
        inputs,
        formatErrors: errors,
    };
}

// Codes that blame my configuration, not the visitor.
const CONFIG_CODES = ["missing-input-secret", "invalid-input-secret"];

const validateTurnstileToken = async (
    token: FormDataEntryValue | undefined,
): Promise<TurnstileVerdict> => {
    const url = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
    if (!isString(token))
        return { outcome: "failed", codes: ["missing-input-response"] };
    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                secret: process.env.TURNSTILE_SECRET_KEY ?? "",
                response: token,
            }),
            signal: AbortSignal.timeout(7000),
        });
        if (!response.ok) {
            logger("ERROR", "Turnstile validation error:", {
                source: "http",
                code: response.status,
            });
            return {
                outcome: "fail-open",
                reason: { source: "http", code: response.status },
            };
        }
        const result = await response.json();
        if (typeof result.success !== "boolean") {
            logger("ERROR", "Turnstile: unexpected response body", result);
            return {
                outcome: "fail-open",
                reason: { source: "http", code: response.status },
            };
        }

        if (result.success === true) return { outcome: "verified" };

        const codes: string[] = Array.isArray(result["error-codes"])
            ? result["error-codes"]
            : [];
        if (codes.some((code) => CONFIG_CODES.includes(code))) {
            logger("ERROR", "Turnstile validation error:", {
                source: "config",
                codes,
            });
            return {
                outcome: "fail-open",
                reason: { source: "config", codes },
            };
        }
        logger("DEBUG", "TURNSTILE", codes);
        return { outcome: "failed", codes };
    } catch (error) {
        logger("ERROR", "Turnstile validation error:", error);
        return {
            outcome: "fail-open",
            reason: { source: "network", error: error },
        };
    }
};
