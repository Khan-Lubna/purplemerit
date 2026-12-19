"use client";

import { useEffect, useRef } from "react";
import { TriangleAlert } from "lucide-react";

type UploadFailedModalProps = {
    onCancel: () => void;
    onTryAgain: () => void;
};

export function UploadFailedModal({
    onCancel,
    onTryAgain,
}: UploadFailedModalProps) {
    const dialogRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    useEffect(() => {
        dialogRef.current?.focus();
    }, []);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onCancel();
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onCancel]);

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-white/10">
            <div
                className="flex min-h-full items-center justify-center p-4"
                onMouseDown={(event) => {
                    if (event.target === event.currentTarget) onCancel();
                }}
            >
                <div
                    ref={dialogRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="upload-failed-title"
                    aria-describedby="upload-failed-description"
                    tabIndex={-1}
                    className="my-auto w-full max-w-[440px] rounded-[20px] bg-white p-5 shadow-[0_24px_70px_rgba(0,0,0,0.22)] outline-none sm:p-8"
                >
                    <h2
                        id="upload-failed-title"
                        className="text-center text-[22px] font-semibold leading-[30px] text-[#353241]"
                    >
                        Upload failed
                    </h2>

                    <p
                        id="upload-failed-description"
                        className="mt-3 text-center text-[13px] leading-5 text-[#5f5f69]"
                    >
                        Check your connection and try again.
                    </p>

                    <div className="mt-5 flex aspect-square w-full flex-col items-center justify-center rounded-[12px] bg-[#f1f0ec] px-4 text-center">
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#353241]">
                            <TriangleAlert
                                size={26}
                                strokeWidth={1.75}
                                aria-hidden="true"
                            />
                        </span>
                        <p className="mt-4 text-[14px] leading-5 text-[#353241]">
                            Upload failed
                        </p>
                    </div>

                    <div className="mt-5 grid grid-cols-[minmax(0,1fr)_minmax(0,1.34fr)] gap-4">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="h-12 rounded-[8px] text-[14px] font-medium text-[#5f5f69] transition hover:bg-[#f7f7f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9]"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={onTryAgain}
                            className="h-12 rounded-[8px] bg-[#18171d] text-[16px] font-medium text-white transition hover:bg-[#2c2b33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#999] focus-visible:ring-offset-2"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
