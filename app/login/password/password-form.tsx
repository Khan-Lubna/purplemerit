"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { AuthBackground } from "@/components/auth/auth-background";

type PasswordFormProps = {
    email: string;
};

export function PasswordForm({ email }: PasswordFormProps) {
    const router = useRouter();
    const [password, setPassword] = useState("");
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const canSubmit = password.length > 0;
    const editHref = email ? `/login?email=${encodeURIComponent(email)}` : "/login";
    const forgotHref = email
        ? `/forgot-password?email=${encodeURIComponent(email)}`
        : "/forgot-password";

    const handleBack = () => {
        if (window.history.length > 1) {
            router.back();
            return;
        }

        router.push(editHref);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!canSubmit) return;

        // Authentication is intentionally not connected in this assignment.
        setError("Incorrect password. Try again or reset it.");
    };

    return (
        <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white px-4 py-8">
            <AuthBackground />

            {/* Password card */}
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
                        title={email || undefined}
                    >
                        <span className="sr-only">Email: </span>
                        {email || "No email provided"}
                    </p>

                    <Link
                        href={editHref}
                        className="shrink-0 text-xs font-semibold text-[#33333b] transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9]"
                    >
                        Edit
                    </Link>
                </div>

                {/* Heading */}
                <div className="mt-4">
                    <h1 className="text-[18px] font-semibold leading-6 text-[#33333b]">
                        Enter your password
                    </h1>

                    <p className="mt-1.5 text-[13px] leading-5 text-[#77777d]">
                        Welcome back! Enter your password to continue.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-3.5 w-full">
                    <label htmlFor="password" className="sr-only">
                        Password
                    </label>

                    <div className="relative w-full">
                        <input
                            id="password"
                            name="password"
                            type={isPasswordVisible ? "text" : "password"}
                            value={password}
                            onChange={(event) => {
                                setPassword(event.target.value);
                                setError(null);
                            }}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            required
                            aria-invalid={error ? true : undefined}
                            aria-describedby={error ? "password-error" : undefined}
                            className={`h-[34px] w-full rounded-[8px] border bg-white px-3.5 pr-10 text-[13px] text-[#333] outline-none transition placeholder:text-[#888] ${
                                error
                                    ? "border-[#e5484d] focus:border-[#e5484d] focus:ring-2 focus:ring-[#f4c7c9]"
                                    : "border-[#dedede] focus:border-[#999] focus:ring-1 focus:ring-[#ddd]"
                            }`}
                        />

                        <button
                            type="button"
                            onClick={() => setIsPasswordVisible((visible) => !visible)}
                            aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                            aria-pressed={isPasswordVisible}
                            aria-controls="password"
                            title={isPasswordVisible ? "Hide password" : "Show password"}
                            className="absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-r-[8px] text-[#77777d] transition hover:text-[#33333b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c9c9c9]"
                        >
                            {isPasswordVisible ? (
                                <EyeOff size={16} aria-hidden="true" />
                            ) : (
                                <Eye size={16} aria-hidden="true" />
                            )}
                        </button>
                    </div>

                    {error ? (
                        <p
                            id="password-error"
                            role="alert"
                            className="mt-2 flex items-start gap-1.5 text-[11px] leading-4 text-[#b42318]"
                        >
                            <AlertTriangle
                                size={12}
                                className="mt-0.5 shrink-0"
                                aria-hidden="true"
                            />
                            <span>{error}</span>
                        </p>
                    ) : null}

                    <div className="mt-2 flex justify-end">
                        <Link
                            href={forgotHref}
                            className="text-xs font-medium text-[#55555c] transition hover:text-[#33333b] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9]"
                        >
                            Forgot password?
                        </Link>
                    </div>

                    <button
                        type="submit"
                        disabled={!canSubmit}
                        className="mt-3.5 h-[30px] w-full rounded-[8px] bg-[#18171d] text-[13px] font-medium text-white transition hover:bg-[#2b2a31] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#999] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#e5e5e7] disabled:text-[#a6a6aa]"
                    >
                        Log In
                    </button>
                </form>
            </section>
        </main>
    );
}
