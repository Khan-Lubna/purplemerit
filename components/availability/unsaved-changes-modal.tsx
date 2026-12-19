"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useDialogBehavior } from "@/lib/use-dialog";

type UnsavedChangesModalProps = {
    onClose: () => void;
    onDiscard: () => void;
    onSaveAndLeave: () => Promise<void>;
};

export function UnsavedChangesModal({
    onClose,
    onDiscard,
    onSaveAndLeave,
}: UnsavedChangesModalProps) {
    useDialogBehavior(true, onClose);
    const [isSaving, setIsSaving] = useState(false);

    const handleSaveAndLeave = async () => {
        if (isSaving) return;
        setIsSaving(true);
        try {
            await onSaveAndLeave();
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[75] flex items-center justify-center overflow-y-auto bg-black/45 p-4 backdrop-blur-[1px]"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isSaving) {
                    onClose();
                }
            }}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="unsaved-title"
                className="w-full max-w-[420px] rounded-[18px] bg-white p-5 shadow-[0_24px_70px_rgba(0,0,0,0.25)] sm:p-6"
            >
                <div className="flex items-start justify-between gap-3">
                    <h2
                        id="unsaved-title"
                        className="text-[18px] font-semibold tracking-[-0.025em] text-[#18171d]"
                    >
                        Save changes to availability?
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSaving}
                        aria-label="Close unsaved changes dialog"
                        className="-mr-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#77777d] transition hover:bg-[#f4f4f5] disabled:opacity-50"
                    >
                        <X size={16} aria-hidden="true" />
                    </button>
                </div>

                <p className="mt-2 text-[12px] leading-5 text-[#6f6f78]">
                    You changed your weekly hours. If you leave now, these
                    changes won&apos;t be saved.
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={onDiscard}
                        disabled={isSaving}
                        className="h-10 rounded-[9px] border border-[#dedee3] bg-white text-[12px] font-semibold text-[#33333b] transition hover:bg-[#f7f7f8] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Discard
                    </button>
                    <button
                        type="button"
                        onClick={handleSaveAndLeave}
                        disabled={isSaving}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-[9px] bg-[#18171d] text-[12px] font-semibold text-white transition hover:bg-[#2b2a31] disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        {isSaving ? "Saving…" : "Save and leave"}
                    </button>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    disabled={isSaving}
                    className="mx-auto mt-3 block rounded-sm px-2 py-1 text-[12px] font-semibold text-[#33333b] transition hover:underline disabled:opacity-50"
                >
                    Keep editing
                </button>
            </div>
        </div>
    );
}
