"use client";

import { useRef, useEffect, useActionState } from "react";
import { useTranslations } from "next-intl";
import type { ContactFormState } from "@/types/contact";
import HoneyPot from "../ui/HoneyPot";
import Field from "../ui/Field";
import Button from "../ui/Button";

export default function ContactForm({
    submitAction,
}: {
    submitAction: (
        state: ContactFormState,
        formData: FormData,
    ) => Promise<ContactFormState>;
}) {
    const [state, action, isPending] = useActionState<
        ContactFormState,
        FormData
    >(submitAction, {
        status: "initial",
    });
    const formRef = useRef<HTMLFormElement>(null);
    const t = useTranslations("Contact.form");
    const errors =
        state.status === "formatError" ? state.formatErrors : undefined;
    const inputs = state.status === "formatError" ? state.inputs : undefined;

    useEffect(() => {
        const ref = formRef.current;
        if (ref) {
            const firstError: HTMLInputElement | HTMLTextAreaElement | null =
                ref.querySelector('[aria-invalid="true"]');
            if (firstError) firstError.focus();
        }
    }, [state]);

    return (
        <div className="rounded-(--radius-card) border border-(--line) bg-surface p-5 shadow-(--shadow-card) sm:p-7">
            <form
                noValidate
                className="flex flex-col gap-5"
                action={action}
                ref={formRef}
            >
                <HoneyPot />
                <Field
                    type="text"
                    label={t("f-name.label")}
                    name="name"
                    required={true}
                    defaultValue={inputs?.name}
                    error={errors?.name}
                    autoFocus={true}
                />
                <Field
                    type="email"
                    label={t("f-email.label")}
                    name="email"
                    required={true}
                    defaultValue={inputs?.email}
                    error={errors?.email}
                />
                <Field
                    type="textarea"
                    label={t("f-message.label")}
                    name="message"
                    required={true}
                    hint={t("f-message.hint")}
                    defaultValue={inputs?.message}
                    error={errors?.message}
                />
                {/* The state sits beside the button, and wraps in its own column. */}
                <div className="mt-1 grid items-center gap-x-5 gap-y-3 sm:grid-cols-[auto_minmax(0,1fr)]">
                    <Button
                        type="submit"
                        variant="primary"
                        onClick={(e) => {
                            if (isPending) e.preventDefault();
                        }}
                        aria-disabled={isPending}
                        className="max-sm:w-full max-sm:justify-center"
                    >
                        {t("btn-action")}
                    </Button>
                    <p role="status" className="message-status">
                        {isPending && (
                            <span data-kind="pending">{t("pending")}</span>
                        )}
                        {state.status === "success" && (
                            <span data-kind="sent">{t("success-msg")}</span>
                        )}
                        {state.status === "sendingError" && (
                            <span data-kind="failed">{state.sendingError}</span>
                        )}
                    </p>
                </div>
            </form>
        </div>
    );
}
