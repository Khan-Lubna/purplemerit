import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthBackground } from "@/components/auth/auth-background";
import {
    isValidIndianMobile,
    normalizeIndianMobile,
} from "@/lib/login-otp";
import { VerifyOtpForm } from "./verify-otp-form";

type VerifyOtpPageProps = {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function VerifyOtpPage({ searchParams }: VerifyOtpPageProps) {
    return (
        <Suspense fallback={<VerifyOtpPageFallback />}>
            <VerifyOtpPageContent searchParams={searchParams} />
        </Suspense>
    );
}

async function VerifyOtpPageContent({ searchParams }: VerifyOtpPageProps) {
    const { mobile } = await searchParams;
    const rawMobile = typeof mobile === "string" ? mobile : "";
    const mobileNumber = normalizeIndianMobile(rawMobile);

    if (!isValidIndianMobile(mobileNumber)) {
        redirect("/login");
    }

    return <VerifyOtpForm mobileNumber={mobileNumber} />;
}

function VerifyOtpPageFallback() {
    return (
        <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white px-4 py-8">
            <AuthBackground />

            <div
                aria-hidden="true"
                style={{ width: "100%", maxWidth: "375px" }}
                className="relative z-10 mx-auto h-[270px] w-full max-w-[375px] overflow-hidden rounded-[16px] border border-[#e8e8e8] bg-white shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
            />
        </main>
    );
}
