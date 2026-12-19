"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Smartphone } from "lucide-react";
import { AuthBackground } from "@/components/auth/auth-background";

type LoginMethod = "email" | "mobile";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function inferMethod(identifier: string): LoginMethod {
    if (!identifier) return "email";

    return EMAIL_PATTERN.test(identifier) ? "email" : "mobile";
}

type LoginFormProps = {
    initialIdentifier?: string;
};

export function LoginForm({ initialIdentifier = "" }: LoginFormProps) {
    const router = useRouter();
    const [method, setMethod] = useState<LoginMethod>(() =>
        inferMethod(initialIdentifier)
    );
    const [value, setValue] = useState(initialIdentifier);

    const isEmail = method === "email";
    const trimmedValue = value.trim();

    const isValid = isEmail
        ? EMAIL_PATTERN.test(trimmedValue)
        : /^\+?[0-9\s()-]{7,18}$/.test(trimmedValue) &&
        value.replace(/\D/g, "").length >= 7 &&
        value.replace(/\D/g, "").length <= 15;

    const hasValue = trimmedValue.length > 0;
    const emailError =
        isEmail && hasValue && !isValid
            ? "Please enter a valid email address."
            : null;
    const canSubmit = isEmail ? hasValue : isValid;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!isValid) return;

        const identifier = trimmedValue;

        router.push(`/login/password?email=${encodeURIComponent(identifier)}`);
    };

    const changeMethod = (nextMethod: LoginMethod) => {
        setMethod(nextMethod);
        setValue("");
    };

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-4 py-8">
            <AuthBackground />

            {/* Login card */}
            <section className="relative z-10 w-full max-w-[508px] overflow-hidden rounded-[22px] border border-[#e8e8e8] bg-white shadow-[0_5px_15px_rgba(0,0,0,0.10)]">

                {/* Main login content */}
                <div className="px-7 pb-7 pt-11 sm:px-11">

                    {/* Logo placeholder */}
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center">
                        <div
                            className="h-16 w-16 rounded-full"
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
                    <div className="mb-6 text-center">
                        <h1 className="text-[18px] font-semibold text-[#33333b]">
                            Welcome to Creators.app
                        </h1>

                        <p className="mt-2 text-sm text-[#77777d]">
                            Please sign in or sign up below.
                        </p>
                    </div>

                    {/* Email / Mobile selector */}

                    <div className="mb-5 grid grid-cols-2">
                        <button
                            type="button"
                            onClick={() => changeMethod("email")}
                            className={`flex justify-start pb-3 text-sm font-semibold transition-colors ${isEmail ? "text-[#33333b]" : "text-[#77777d]"
                                }`}
                        >
                            Email
                        </button>

                        <button
                            type="button"
                            onClick={() => changeMethod("mobile")}
                            className={`flex items-center justify-end gap-2 pb-3 text-sm font-semibold transition-colors ${!isEmail ? "text-[#33333b]" : "text-[#77777d]"
                                }`}
                        >
                            <Smartphone size={14} />
                            Use Mobile Number
                        </button>
                    </div>

                    {/* Input and Continue */}
                    <form onSubmit={handleSubmit} noValidate>
                        <input
                            id="identifier"
                            type={isEmail ? "email" : "tel"}
                            value={value}
                            onChange={(event) => setValue(event.target.value)}
                            placeholder={isEmail ? "you@email.com" : "Enter mobile number"}
                            autoComplete={isEmail ? "email" : "tel"}
                            aria-label={isEmail ? "Email address" : "Mobile number"}
                            aria-invalid={emailError ? true : undefined}
                            aria-describedby={emailError ? "identifier-error" : undefined}
                            required
                            className={`h-[52px] w-full rounded-[9px] border bg-white px-4 text-sm text-[#333] outline-none transition placeholder:text-[#888] ${
                                emailError
                                    ? "border-[#e5484d] focus:border-[#e5484d] focus:ring-2 focus:ring-[#f4c7c9]"
                                    : "border-[#dedede] focus:border-[#999] focus:ring-1 focus:ring-[#ddd]"
                            }`}
                        />

                        {emailError ? (
                            <p
                                id="identifier-error"
                                role="alert"
                                className="mt-3 flex items-start gap-1.5 text-xs leading-4 text-[#b42318]"
                            >
                                <AlertTriangle
                                    size={13}
                                    className="mt-0.5 shrink-0"
                                    aria-hidden="true"
                                />
                                <span>{emailError}</span>
                            </p>
                        ) : null}

                        <button
                            type="submit"
                            disabled={!canSubmit}
                            className={`${emailError ? "mt-4" : "mt-5"} h-[44px] w-full rounded-[9px] bg-[#18171d] text-sm font-medium text-white transition hover:bg-[#2b2a31] disabled:cursor-not-allowed disabled:bg-[#e5e5e7] disabled:text-[#a6a6aa]`}
                        >
                            {isEmail ? "Continue with Email" : "Continue with Mobile"}
                        </button>
                    </form>
                </div>

                {/* Social sign-in section */}
                <div className="border-t border-[#e9e9e9] px-7 pb-10 pt-7 sm:px-11">
                    <div className="space-y-3">

                        {/* Google */}

                        <button
                            type="button"
                            className="flex h-[39px] w-full items-center justify-center gap-3 rounded-[9px] border border-[#dedede] bg-white text-sm font-semibold text-[#33333b] transition hover:bg-[#f8f8f8]"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 48 48"
                                className="h-[19px] w-[19px]"
                                aria-hidden="true"
                            >
                                <path
                                    fill="#4285F4"
                                    d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-1.9 4.6-4 6v5h6.5c3.8-3.5 6.1-8.6 6.1-14.7z"
                                />
                                <path
                                    fill="#34A853"
                                    d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.5-5c-1.8 1.2-4.1 2-7 2-5.3 0-9.8-3.6-11.4-8.4H5.9v5.2C9.3 39.5 16 44 24 44z"
                                />
                                <path
                                    fill="#FBBC05"
                                    d="M12.6 27.8a12 12 0 0 1 0-7.6V15H5.9a20 20 0 0 0 0 18z"
                                />
                                <path
                                    fill="#EA4335"
                                    d="M24 11.8c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.8 29.5 4 24 4 16 4 9.3 8.5 5.9 15l6.7 5.2c1.6-4.8 6.1-8.4 11.4-8.4z"
                                />
                            </svg>
                            Sign in with Google
                        </button>

                        {/* Apple */}
                        <button
                            type="button"
                            className="flex h-[39px] w-full items-center justify-center gap-3 rounded-[9px] border border-[#dedede] bg-white text-sm font-semibold text-[#33333b] transition hover:bg-[#f8f8f8]"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 384 512"
                                className="h-[17px] w-[15px] fill-black"
                                aria-hidden="true"
                            >
                                <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.8-47.3-41.5-85.1-44.4-35.8-2.8-75 20.9-89.3 20.9-15.1 0-49.9-19.9-77.2-19.9C60.8 142.1 7.1 181.5 7.1 261.4c0 23.6 4.3 48 12.9 73.1 11.5 32.9 53 113.6 96.3 112.3 22.6-.5 38.6-16 71.9-16 32.3 0 46.9 16 72.1 16 43.7-.6 81.2-73.9 92.2-106.9-58.6-27.6-55.8-70.1-55.8-71.2zM267.5 107.5c27.5-32.7 25-62.5 24.2-73.2-24.3 1.4-52.4 16.5-68.4 34.8-17.6 19.6-28 43.8-25.8 70.9 26.3 2 50.3-11.5 70-32.5z" />
                            </svg>
                            Sign in with Apple
                        </button>

                    </div>
                </div>
            </section>
        </main>
    );
}
