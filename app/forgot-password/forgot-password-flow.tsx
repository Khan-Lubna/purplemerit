"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AuthBackground } from "@/components/auth/auth-background";
import {
    requestPasswordReset,
    type PasswordResetRequestResult,
} from "@/lib/password-reset";

type ForgotPasswordFlowProps = {
    email: string;
};

type FlowStep = "request" | "inbox";

export function ForgotPasswordFlow({ email }: ForgotPasswordFlowProps) {
    const router = useRouter();
    const [step, setStep] = useState<FlowStep>("request");
    const [feedback, setFeedback] = useState<PasswordResetRequestResult | null>(
        null
    );
    const [isSending, setIsSending] = useState(false);
    const [isResending, setIsResending] = useState(false);

    const normalizedEmail = email.trim();
    const loginHref = normalizedEmail
        ? `/login?email=${encodeURIComponent(normalizedEmail)}`
        : "/login";

    const handleBack = () => {
        router.push(loginHref);
    };

    const handleSendResetLink = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!normalizedEmail || isSending) return;

        setIsSending(true);
        setFeedback(null);

        try {
            const result = await requestPasswordReset(normalizedEmail);
            setFeedback(result);

            if (result.status === "backend-unavailable") {
                setStep("inbox");
            }
        } finally {
            setIsSending(false);
        }
    };

    const handleResendLink = async () => {
        if (isResending) return;

        setIsResending(true);

        try {
            const result = await requestPasswordReset(normalizedEmail);
            setFeedback(
                result.status === "backend-unavailable"
                    ? {
                          status: result.status,
                          message:
                              "Resend isn't connected yet, so no reset email was sent.",
                      }
                    : result
            );
        } finally {
            setIsResending(false);
        }
    };

    return (
        <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white px-4 py-8">
            <AuthBackground />

            {step === "request" ? (
                <section
                    style={{ width: "100%", maxWidth: "375px" }}
                    className="relative z-10 mx-auto w-full max-w-[375px] overflow-hidden rounded-[16px] border border-[#e8e8e8] bg-white px-8 pb-5 pt-4 shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
                >
                    {/* Back */}
                    <button
                        type="button"
                        onClick={handleBack}
                        aria-label="Go back to the login screen"
                        className="-ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#33333b] transition hover:bg-[#f3f3f3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9]"
                    >
                        <ArrowLeft size={16} aria-hidden="true" />
                    </button>

                    {/* Email summary */}
                    <div className="mt-2 flex h-9 w-full items-center justify-between gap-3 rounded-[8px] bg-[#f5f5f5] px-3.5">
                        <p
                            className="min-w-0 flex-1 truncate text-[13px] text-[#33333b]"
                            title={normalizedEmail || undefined}
                        >
                            <span className="sr-only">Email: </span>
                            {normalizedEmail || "No email provided"}
                        </p>

                        <Link
                            href={loginHref}
                            className="shrink-0 text-xs font-semibold text-[#33333b] transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9]"
                        >
                            Edit
                        </Link>
                    </div>

                    {/* Heading */}
                    <div className="mt-4">
                        <h1 className="text-[18px] font-semibold leading-6 text-[#33333b]">
                            Reset your password
                        </h1>

                        <p className="mt-1.5 text-[13px] leading-5 text-[#77777d]">
                            We&apos;ll send a reset link to the email above.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSendResetLink}
                        noValidate
                        className="mt-4 w-full"
                    >
                        <button
                            type="submit"
                            disabled={!normalizedEmail || isSending}
                            className="h-[30px] w-full rounded-[8px] bg-[#333] text-[13px] font-medium text-white transition hover:bg-[#222] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#999] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#e5e5e7] disabled:text-[#a6a6aa]"
                        >
                            Send Reset Link
                        </button>

                        {!normalizedEmail ? (
                            <p className="mt-2 text-center text-[11px] leading-4 text-[#77777d]">
                                No email address was provided. Use Edit to return
                                to Log In and enter your email.
                            </p>
                        ) : null}

                        {feedback &&
                        feedback.status === "invalid-email" &&
                        normalizedEmail ? (
                            <p
                                role="alert"
                                className="mt-2 text-center text-[11px] leading-4 text-red-600"
                            >
                                {feedback.message}
                            </p>
                        ) : null}
                    </form>
                </section>
            ) : (
                <section
                    style={{ width: "100%", maxWidth: "375px" }}
                    className="relative z-10 mx-auto w-full max-w-[375px] overflow-hidden rounded-[16px] border border-[#e8e8e8] bg-white px-8 pb-5 pt-5 shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
                >
                    <div>
                        <h1 className="text-[18px] font-semibold leading-6 text-[#33333b]">
                            Check your inbox
                        </h1>

                        <p className="mt-1.5 text-[13px] leading-5 text-[#77777d]">
                            We&apos;ve sent a password reset link to{" "}
                            {normalizedEmail}.
                        </p>
                    </div>

                    <Link
                        href={loginHref}
                        className="mt-4 flex h-[30px] w-full items-center justify-center rounded-[8px] bg-[#333] text-[13px] font-medium text-white transition hover:bg-[#222] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#999] focus-visible:ring-offset-2"
                    >
                        Back to Log In
                    </Link>

                    <p className="mt-2.5 text-center text-xs leading-4 text-[#77777d]">
                        Didn&apos;t get it?{" "}
                        <button
                            type="button"
                            onClick={handleResendLink}
                            disabled={isResending}
                            className="rounded-sm font-medium text-[#33333b] underline underline-offset-2 transition hover:text-[#000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Resend link
                        </button>
                    </p>

                    {feedback?.message ? (
                        <p
                            role="status"
                            aria-live="polite"
                            className="mt-2 text-center text-[11px] leading-4 text-[#77777d]"
                        >
                            {feedback.message}
                        </p>
                    ) : null}
                </section>
            )}
        </main>
    );
}
