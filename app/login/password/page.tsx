import { Suspense } from "react";
import { AuthBackground } from "@/components/auth/auth-background";
import { PasswordForm } from "./password-form";

type PasswordPageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function PasswordPage({ searchParams }: PasswordPageProps) {
    return (
        <Suspense fallback={<PasswordPageFallback />}>
            <PasswordPageContent searchParams={searchParams} />
        </Suspense>
    );
}

async function PasswordPageContent({ searchParams }: PasswordPageProps) {
    const { email } = await searchParams;
    const emailValue = typeof email === "string" ? email : "";

    return <PasswordForm email={emailValue} />;
}

function PasswordPageFallback() {
    return (
        <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white px-4 py-8">
            <AuthBackground />

            <div
                aria-hidden="true"
                style={{ width: "100%", maxWidth: "375px" }}
                className="relative z-10 mx-auto h-[320px] w-full max-w-[375px] overflow-hidden rounded-[16px] border border-[#e8e8e8] bg-white shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
            />
        </main>
    );
}
