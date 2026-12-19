"use client";

import {
    useEffect,
    useRef,
    useState,
    type ClipboardEvent,
    type FormEvent,
    type KeyboardEvent,
} from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { AuthBackground } from "@/components/auth/auth-background";
import {
    DEVELOPMENT_LOGIN_OTP,
    LOGIN_OTP_LENGTH,
    LOGIN_OTP_RESEND_SECONDS,
    formatIndianMobile,
    resendLoginOtp,
    verifyLoginOtp,
} from "@/lib/login-otp";

type VerifyOtpFormProps = {
    mobileNumber: string;
};

const IS_DEVELOPMENT = process.env.NODE_ENV !== "production";

function formatCountdown(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function createEmptyOtp(): string[] {
    return Array.from({ length: LOGIN_OTP_LENGTH }, () => "");
}

export function VerifyOtpForm({ mobileNumber }: VerifyOtpFormProps) {
    const [otp, setOtp] = useState<string[]>(createEmptyOtp);
    const [secondsLeft, setSecondsLeft] = useState(LOGIN_OTP_RESEND_SECONDS);
    const [isVerifying, setIsVerifying] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

    const code = otp.join("");
    const isComplete = code.length === LOGIN_OTP_LENGTH;

    useEffect(() => {
        if (secondsLeft <= 0) return;

        const timeout = window.setTimeout(() => {
            setSecondsLeft((current) => (current <= 1 ? 0 : current - 1));
        }, 1000);

        return () => window.clearTimeout(timeout);
    }, [secondsLeft]);

    const clearFeedback = () => {
        setError(null);
        setStatusMessage(null);
    };

    const applyDigits = (startIndex: number, rawDigits: string) => {
        const digits = rawDigits.replace(/\D/g, "");
        if (!digits) return;

        const fillFromStart = digits.length >= LOGIN_OTP_LENGTH;
        const start = fillFromStart ? 0 : startIndex;
        const digitsToApply = digits.slice(0, LOGIN_OTP_LENGTH);

        setOtp((previous) => {
            const next = fillFromStart ? createEmptyOtp() : [...previous];

            for (
                let offset = 0;
                offset < digitsToApply.length &&
                start + offset < LOGIN_OTP_LENGTH;
                offset++
            ) {
                next[start + offset] = digitsToApply[offset];
            }

            return next;
        });

        const nextFocusIndex = Math.min(
            LOGIN_OTP_LENGTH - 1,
            start + digitsToApply.length
        );
        inputRefs.current[nextFocusIndex]?.focus();
    };

    const handleChange = (index: number, rawValue: string) => {
        const digits = rawValue.replace(/\D/g, "");
        clearFeedback();

        if (!digits) {
            setOtp((previous) => {
                const next = [...previous];
                next[index] = "";
                return next;
            });
            return;
        }

        if (digits.length > 1) {
            applyDigits(index, digits);
            return;
        }

        setOtp((previous) => {
            const next = [...previous];
            next[index] = digits;
            return next;
        });

        if (index < LOGIN_OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (
        index: number,
        event: KeyboardEvent<HTMLInputElement>
    ) => {
        if (event.key === "Backspace" && !otp[index] && index > 0) {
            event.preventDefault();
            inputRefs.current[index - 1]?.focus();
            return;
        }

        if (event.key === "ArrowLeft" && index > 0) {
            event.preventDefault();
            inputRefs.current[index - 1]?.focus();
            return;
        }

        if (event.key === "ArrowRight" && index < LOGIN_OTP_LENGTH - 1) {
            event.preventDefault();
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handlePaste = (
        index: number,
        event: ClipboardEvent<HTMLInputElement>
    ) => {
        event.preventDefault();

        const pastedDigits = event.clipboardData
            .getData("text")
            .replace(/\D/g, "");
        if (!pastedDigits) return;

        clearFeedback();
        applyDigits(index, pastedDigits);
    };

    const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!isComplete || isVerifying) return;

        setIsVerifying(true);
        clearFeedback();

        try {
            const result = await verifyLoginOtp({
                mobileNumber,
                code,
            });

            if (result.status === "verified-dev-mock") {
                setStatusMessage(result.message);
            } else {
                setError(result.message);
            }
        } finally {
            setIsVerifying(false);
        }
    };

    const handleResend = async () => {
        if (isResending || secondsLeft > 0) return;

        setIsResending(true);

        try {
            const result = await resendLoginOtp(mobileNumber);

            if (result.status === "invalid-mobile") {
                setError(result.message);
                return;
            }

            setOtp(createEmptyOtp());
            clearFeedback();
            setSecondsLeft(LOGIN_OTP_RESEND_SECONDS);
            inputRefs.current[0]?.focus();
        } finally {
            setIsResending(false);
        }
    };

    return (
        <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white px-4 py-8">
            <AuthBackground />

            <div className="relative z-10 mx-auto flex w-full max-w-[375px] flex-col items-center">
                {/* OTP verification card */}
                <section
                    style={{ width: "100%", maxWidth: "375px" }}
                    className="w-full overflow-hidden rounded-[16px] border border-[#e8e8e8] bg-white px-8 pb-7 pt-5 shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
                >
                    {/* Back */}
                    <Link
                        href={`/login?mobile=${encodeURIComponent(mobileNumber)}`}
                        aria-label="Go back to the mobile login screen"
                        className="-ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#33333b] transition hover:bg-[#f3f3f3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9]"
                    >
                        <ArrowLeft size={16} aria-hidden="true" />
                    </Link>

                    {/* Heading */}
                    <div className="mt-2">
                        <h1 className="text-[18px] font-semibold leading-6 text-[#33333b]">
                            Enter verification code
                        </h1>

                        <p className="mt-1.5 text-[13px] leading-5 text-[#77777d]">
                            We sent a 6-digit code to +91{" "}
                            {formatIndianMobile(mobileNumber)}.
                        </p>
                    </div>

                    <form onSubmit={handleVerify} noValidate>
                        <div
                            role="group"
                            aria-label="6-digit verification code"
                            className="mt-4 grid grid-cols-6 gap-2 sm:gap-[17px]"
                        >
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    ref={(element) => {
                                        inputRefs.current[index] = element;
                                    }}
                                    type="text"
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    maxLength={1}
                                    autoComplete={
                                        index === 0 ? "one-time-code" : "off"
                                    }
                                    name={`otp-digit-${index + 1}`}
                                    value={digit}
                                    onChange={(event) =>
                                        handleChange(index, event.target.value)
                                    }
                                    onKeyDown={(event) =>
                                        handleKeyDown(index, event)
                                    }
                                    onPaste={(event) =>
                                        handlePaste(index, event)
                                    }
                                    onFocus={(event) =>
                                        event.currentTarget.select()
                                    }
                                    disabled={isVerifying}
                                    aria-label={`Verification code digit ${index + 1} of ${LOGIN_OTP_LENGTH}`}
                                    aria-invalid={error ? true : undefined}
                                    aria-describedby={
                                        error ? "otp-error" : undefined
                                    }
                                    className={`h-[38px] w-full min-w-0 rounded-[8px] border bg-white text-center text-base font-medium leading-none text-[#33333b] outline-none transition focus:ring-1 disabled:cursor-not-allowed disabled:opacity-60 ${
                                        error
                                            ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                                            : "border-[#dedede] focus:border-[#999] focus:ring-[#ddd]"
                                    }`}
                                />
                            ))}
                        </div>

                        {error ? (
                            <p
                                id="otp-error"
                                role="alert"
                                className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-4 text-red-600"
                            >
                                <AlertTriangle
                                    size={12}
                                    className="mt-0.5 shrink-0"
                                    aria-hidden="true"
                                />
                                <span>{error}</span>
                            </p>
                        ) : null}

                        <p className="mt-3.5 text-center text-xs leading-5 text-[#55555c]">
                            {secondsLeft > 0 ? (
                                <>
                                    Didn&apos;t get a code? Resend in{" "}
                                    <span className="tabular-nums">
                                        {formatCountdown(secondsLeft)}
                                    </span>
                                </>
                            ) : (
                                <>
                                    Didn&apos;t get a code?{" "}
                                    <button
                                        type="button"
                                        onClick={handleResend}
                                        disabled={isResending}
                                        className="rounded-sm font-semibold text-[#33333b] underline underline-offset-2 transition hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        Resend code
                                    </button>
                                </>
                            )}
                        </p>

                        <button
                            type="submit"
                            disabled={!isComplete || isVerifying}
                            className="mt-4 h-8 w-full rounded-[8px] bg-[#333] text-[13px] font-medium text-white transition hover:bg-[#222] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#999] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#e5e5e7] disabled:text-[#a6a6aa]"
                        >
                            Verify
                        </button>

                        {statusMessage ? (
                            <p
                                role="status"
                                aria-live="polite"
                                className="mt-2.5 text-center text-[11px] leading-4 text-[#55555c]"
                            >
                                {statusMessage}
                            </p>
                        ) : null}
                    </form>
                </section>

                {IS_DEVELOPMENT ? (
                    <p className="mt-3 px-2 text-center text-[11px] leading-4 text-[#77777d]">
                        Development preview: SMS delivery and verification
                        aren&apos;t connected. Use code{" "}
                        <span className="font-semibold text-[#33333b]">
                            {DEVELOPMENT_LOGIN_OTP}
                        </span>{" "}
                        to test the UI.
                    </p>
                ) : null}
            </div>
        </main>
    );
}
