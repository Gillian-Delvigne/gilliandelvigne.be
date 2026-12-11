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
        <>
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
                    className="resize-y min-h-40"
                    defaultValue={inputs?.message}
                    error={errors?.message}
                />
                <Button
                    type="submit"
                    variant="primary"
                    onClick={(e) => {
                        if (isPending) e.preventDefault();
                    }}
                    aria-disabled={isPending}
                    data-busy={isPending ? "" : undefined}
                    className="m-auto text-center"
                >
                    {t("btn-action")}
                </Button>
            </form>

            <p role="status" className="message-status">
                {isPending && <span data-kind="pending">{t("pending")}</span>}
                {state.status === "success" && (
                    <span data-kind="sent">{t("success-msg")}</span>
                )}
                {state.status === "sendingError" && (
                    <span data-kind="failed">{state.sendingError}</span>
                )}
            </p>
        </>
    );
}
