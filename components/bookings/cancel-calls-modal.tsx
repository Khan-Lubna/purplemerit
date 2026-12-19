"use client";

import { AlertTriangle, X } from "lucide-react";
import { useDialogBehavior } from "@/lib/use-dialog";

type CancelCallsModalProps = {
    title: string;
    description: string;
    confirmLabel: string;
    cancelLabel: string;
    onClose: () => void;
    onConfirm: () => void;
};

export function CancelCallsModal({
    title,
    description,
    confirmLabel,
    cancelLabel,
    onClose,
    onConfirm,
}: CancelCallsModalProps) {
    useDialogBehavior(true, onClose);

    return (
        <div
            className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/45 p-4 backdrop-blur-[1px]"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="cancel-calls-title"
                className="w-full max-w-[420px] rounded-[18px] border border-[#e5e5e9] bg-white p-5 shadow-[0_26px_80px_rgba(0,0,0,0.28)] sm:p-6"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#fef2f2] text-[#dc2626]">
                            <AlertTriangle
                                size={15}
                                aria-hidden="true"
                            />
                        </span>
                        <h2
                            id="cancel-calls-title"
                            className="text-[18px] font-semibold tracking-[-0.025em] text-[#18171d]"
                        >
                            {title}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close cancellation dialog"
                        className="-mr-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#77777d] transition hover:bg-[#f4f4f5] hover:text-[#18171d]"
                    >
                        <X size={16} aria-hidden="true" />
                    </button>
                </div>

                <p className="mt-3 text-[12px] leading-5 text-[#6f6f78]">
                    {description}
                </p>

                <div className="mt-4 rounded-[10px] bg-[#f7f7f8] px-3.5 py-3 text-[11px] leading-4 text-[#55555c]">
                    Everyone booked will be notified and refunded automatically.
                    Their slot opens up for others.
                </div>

                <div className="mt-5 flex items-center justify-end gap-2.5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-10 rounded-[9px] border border-[#dedee3] bg-white px-4 text-[12px] font-semibold text-[#33333b] transition hover:bg-[#f7f7f8]"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="h-10 rounded-[9px] bg-[#ef4444] px-4 text-[12px] font-semibold text-white transition hover:bg-[#dc2626]"
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
