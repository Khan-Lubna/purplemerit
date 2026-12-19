"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail } from "lucide-react";
import { AuthBackground } from "@/components/auth/auth-background";
import {
    formatIndianMobile,
    isValidIndianMobile,
    normalizeIndianMobile,
    sendLoginOtp,
} from "@/lib/login-otp";

type MobileLoginFormProps = {
    initialMobile?: string;
};

export function MobileLoginForm({ initialMobile = "" }: MobileLoginFormProps) {
    const router = useRouter();
    const [mobileDigits, setMobileDigits] = useState(() =>
        normalizeIndianMobile(initialMobile)
    );
    const [isTouched, setIsTouched] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isValid = isValidIndianMobile(mobileDigits);
    const showValidationMessage =
        isTouched && mobileDigits.length > 0 && !isValid;

    const handleMobileChange = (value: string) => {
        setMobileDigits(normalizeIndianMobile(value));
        setSubmitError(null);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsTouched(true);

        if (!isValid || isSubmitting) return;

        setIsSubmitting(true);
        setSubmitError(null);

        try {
            const result = await sendLoginOtp(mobileDigits);

            if (result.status === "invalid-mobile") {
                setSubmitError(result.message);
                return;
            }

            router.push(
                `/login/verify-otp?mobile=${encodeURIComponent(mobileDigits)}`
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white px-4 py-8">
            <AuthBackground />

            {/* Mobile number login card */}
            <section
                style={{ width: "100%", maxWidth: "375px" }}
                className="relative z-10 mx-auto w-full max-w-[375px] overflow-hidden rounded-[16px] border border-[#e8e8e8] bg-white px-8 pb-5 pt-7 shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
            >
                {/* Circular logo placeholder */}
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center">
                    <div
                        className="h-12 w-12 rounded-full"
                        aria-hidden="true"
                        style={{
                            backgroundColor: "#f5f5f5",
                            backgroundImage: `
        linear-gradient(45deg, #e5e5e5 25%, transparent 25%),
        linear-gradient(-45deg, #e5e5e5 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, #e5e5e5 75%),
        linear-gradient(-45deg, transparent 75%, #e5e5e5 75%)
      `,
                            backgroundSize: "8px 8px",
                            backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0",
                        }}
                    />
                </div>

                {/* Heading */}
                <div className="text-center">
                    <h1 className="text-[18px] font-semibold leading-6 text-[#33333b]">
                        Welcome to Creators.app
                    </h1>

                    <p className="mt-1.5 text-[13px] leading-5 text-[#77777d]">
                        Please sign in or sign up below.
                    </p>
                </div>

                <form onSubmit={handleSubmit} noValidate>
                    <div className="mt-3 flex items-center justify-between gap-3">
                        <label
                            htmlFor="mobile-number"
                            className="text-[13px] font-semibold leading-5 text-[#33333b]"
                        >
                            Mobile number
                        </label>

                        <Link
                            href="/login?method=email"
                            className="inline-flex items-center gap-1.5 rounded-sm text-[13px] font-semibold leading-5 text-[#33333b] transition hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9] focus-visible:ring-offset-2"
                        >
                            <Mail size={14} aria-hidden="true" />
                            Use Email
                        </Link>
                    </div>

                    <div className="mt-3 flex h-[38px] w-full items-center rounded-[8px] border border-[#dedede] bg-white px-3.5 transition focus-within:border-[#999] focus-within:ring-1 focus-within:ring-[#ddd]">
                        <span
                            className="shrink-0 text-[13px] text-[#33333b]"
                            aria-hidden="true"
                        >
                            +91
                        </span>
                        <input
                            id="mobile-number"
                            name="mobile"
                            type="tel"
                            inputMode="numeric"
                            autoComplete="tel-national"
                            value={formatIndianMobile(mobileDigits)}
                            onChange={(event) =>
                                handleMobileChange(event.target.value)
                            }
                            onBlur={() => setIsTouched(true)}
                            placeholder="00000 00000"
                            required
                            aria-invalid={
                                showValidationMessage ? true : undefined
                            }
                            aria-describedby={
                                showValidationMessage || submitError
                                    ? "mobile-number-error"
                                    : undefined
                            }
                            className="ml-1.5 h-full w-full min-w-0 bg-transparent text-[13px] text-[#33333b] outline-none placeholder:text-[#888]"
                        />
                    </div>

                    {showValidationMessage || submitError ? (
                        <p
                            id="mobile-number-error"
                            role="alert"
                            className="mt-1.5 text-[11px] leading-4 text-red-600"
                        >
                            {submitError ??
                                "Enter a valid 10-digit mobile number starting with 6–9."}
                        </p>
                    ) : null}

                    <button
                        type="submit"
                        disabled={!isValid || isSubmitting}
                        className="mt-4 h-8 w-full rounded-[8px] bg-[#333] text-[13px] font-medium text-white transition hover:bg-[#222] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#999] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#e5e5e7] disabled:text-[#a6a6aa]"
                    >
                        Send Code
                    </button>
                </form>
            </section>
        </main>
    );
}
