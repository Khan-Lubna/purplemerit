import { Suspense } from "react";
import { AuthBackground } from "@/components/auth/auth-background";
import { ForgotPasswordFlow } from "./forgot-password-flow";

type ForgotPasswordPageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function ForgotPasswordPage({
    searchParams,
}: ForgotPasswordPageProps) {
    return (
        <Suspense fallback={<ForgotPasswordPageFallback />}>
            <ForgotPasswordPageContent searchParams={searchParams} />
        </Suspense>
    );
}

async function ForgotPasswordPageContent({
    searchParams,
}: ForgotPasswordPageProps) {
    const { email } = await searchParams;
    const emailValue = typeof email === "string" ? email : "";

    return <ForgotPasswordFlow email={emailValue} />;
}

function ForgotPasswordPageFallback() {
    return (
        <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white px-4 py-8">
            <AuthBackground />

            <div
                aria-hidden="true"
                style={{ width: "100%", maxWidth: "375px" }}
                className="relative z-10 mx-auto h-[224px] w-full max-w-[375px] overflow-hidden rounded-[16px] border border-[#e8e8e8] bg-white shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
            />
        </main>
    );
}
