"use client";

import { Mic, PhoneOff, Video, X } from "lucide-react";
import type { UpcomingCall } from "@/lib/bookings";
import { useDialogBehavior } from "@/lib/use-dialog";

type CallLobbyModalProps = {
    call: UpcomingCall;
    onClose: () => void;
};

export function CallLobbyModal({ call, onClose }: CallLobbyModalProps) {
    useDialogBehavior(true, onClose);

    return (
        <div
            className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-[2px]"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="call-lobby-title"
                className="my-auto w-full max-w-[430px] rounded-[20px] bg-[#18171d] p-5 text-white shadow-[0_26px_80px_rgba(0,0,0,0.4)] sm:p-6"
            >
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-white/45">
                            Call lobby
                        </p>
                        <h2
                            id="call-lobby-title"
                            className="mt-1 text-[18px] font-semibold tracking-[-0.02em]"
                        >
                            {call.name}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Leave call lobby"
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/75 transition hover:bg-white/15 hover:text-white"
                    >
                        <X size={16} aria-hidden="true" />
                    </button>
                </div>

                <div className="mt-4 flex h-48 flex-col items-center justify-center rounded-[14px] border border-white/10 bg-white/[0.04]">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-[22px] font-semibold">
                        {call.initials}
                    </span>
                    <p className="mt-3 text-[12px] font-medium text-white/80">
                        Waiting for {call.name.split(" ")[0]} to join…
                    </p>
                    <p className="mt-1 text-[10px] text-white/45">
                        {call.dateDetail} · {call.timeRange} · {call.callType}
                    </p>
                </div>

                <div className="mt-3 flex items-center justify-center gap-2 text-[10px] text-white/55">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1">
                        <Video size={12} aria-hidden="true" />
                        Camera ready
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1">
                        <Mic size={12} aria-hidden="true" />
                        Mic ready
                    </span>
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[9px] bg-[#ef4444] text-[12px] font-semibold text-white transition hover:bg-[#dc2626]"
                >
                    <PhoneOff size={14} aria-hidden="true" />
                    Leave lobby
                </button>
            </div>
        </div>
    );
}
