import { Suspense } from "react";
import { AuthBackground } from "@/components/auth/auth-background";
import { CreatePasswordForm } from "./create-password-form";

type CreatePasswordPageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function CreatePasswordPage({
    searchParams,
}: CreatePasswordPageProps) {
    return (
        <Suspense fallback={<CreatePasswordPageFallback />}>
            <CreatePasswordPageContent searchParams={searchParams} />
        </Suspense>
    );
}

async function CreatePasswordPageContent({
    searchParams,
}: CreatePasswordPageProps) {
    const { email } = await searchParams;
    const emailValue = typeof email === "string" ? email : "";

    return <CreatePasswordForm email={emailValue} />;
}

function CreatePasswordPageFallback() {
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
