import { Suspense } from "react";
import { AuthBackground } from "@/components/auth/auth-background";
import { normalizeIndianMobile } from "@/lib/login-otp";
import { LoginForm } from "./login-form";
import { MobileLoginForm } from "./mobile-login-form";

type LoginPageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
    return (
        <Suspense fallback={<LoginPageFallback />}>
            <LoginPageContent searchParams={searchParams} />
        </Suspense>
    );
}

async function LoginPageContent({ searchParams }: LoginPageProps) {
    const { email, method, mobile } = await searchParams;
    const initialEmail = typeof email === "string" ? email : "";
    const initialMobile = typeof mobile === "string" ? mobile : "";
    const showEmailLogin = Boolean(initialEmail) || method === "email";

    if (showEmailLogin) {
        return <LoginForm initialIdentifier={initialEmail} />;
    }

    return (
        <MobileLoginForm
            initialMobile={normalizeIndianMobile(initialMobile)}
        />
    );
}

function LoginPageFallback() {
    return (
        <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white px-4 py-8">
            <AuthBackground />

            <div
                aria-hidden="true"
                style={{ width: "100%", maxWidth: "375px" }}
                className="relative z-10 mx-auto h-[296px] w-full max-w-[375px] overflow-hidden rounded-[16px] border border-[#e8e8e8] bg-white shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
            />
        </main>
    );
}
