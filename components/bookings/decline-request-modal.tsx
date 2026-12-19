"use client";

import { useState } from "react";
import { Wallet, X } from "lucide-react";
import type { BookingRequest } from "@/lib/bookings";
import { formatPrice } from "@/lib/bookings";
import { useDialogBehavior } from "@/lib/use-dialog";

export type DeclineRequestDetails = {
    reason: string;
    message: string;
    sendLink: boolean;
};

type DeclineRequestModalProps = {
    request: BookingRequest;
    onClose: () => void;
    onConfirm: (details: DeclineRequestDetails) => void;
};

const DECLINE_REASONS = [
    "I’m not available then",
    "Not something I offer",
    "Fully booked this week",
    "Other",
] as const;

export function DeclineRequestModal({
    request,
    onClose,
    onConfirm,
}: DeclineRequestModalProps) {
    useDialogBehavior(true, onClose);

    const [reason, setReason] = useState<string>(DECLINE_REASONS[0]);
    const [message, setMessage] = useState("");
    const [sendLink, setSendLink] = useState(true);

    const firstName = request.name.split(" ")[0];

    return (
        <div
            className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/45 p-4 backdrop-blur-[1px]"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="decline-request-title"
                className="my-auto w-full max-w-[520px] rounded-[18px] border border-[#e5e5e9] bg-white p-5 shadow-[0_26px_80px_rgba(0,0,0,0.28)] sm:p-6"
            >
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h2
                            id="decline-request-title"
                            className="text-[20px] font-semibold tracking-[-0.025em] text-[#18171d]"
                        >
                            Decline {firstName}’s request?
                        </h2>
                        <p className="mt-1 text-[11px] text-[#77777d]">
                            {request.dateLabel} · {request.startTime} ·{" "}
                            {request.callType} · {request.durationMinutes} min
                            · {formatPrice(request.price)}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close decline request dialog"
                        className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#77777d] transition hover:bg-[#f4f4f5] hover:text-[#18171d]"
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                </div>

                <div className="mt-5">
                    <p className="text-[11px] font-semibold text-[#33333b]">
                        Reason
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {DECLINE_REASONS.map((option) => {
                            const selected = reason === option;
                            return (
                                <button
                                    key={option}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => setReason(option)}
                                    className={`h-9 rounded-full border px-3.5 text-[11px] font-medium transition ${
                                        selected
                                            ? "border-[#18171d] bg-[#18171d] text-white"
                                            : "border-[#dedee3] bg-[#fafafa] text-[#33333b] hover:border-[#c4c4cb] hover:bg-white"
                                    }`}
                                >
                                    {option}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="mt-4">
                    <label
                        htmlFor="decline-message"
                        className="block text-[11px] font-semibold text-[#33333b]"
                    >
                        Message for {firstName}{" "}
                        <span className="font-normal text-[#77777d]">
                            (optional)
                        </span>
                    </label>
                    <p className="mt-0.5 text-[10px] text-[#77777d]">
                        {firstName} will see this. A short note on why helps.
                    </p>
                    <div className="relative mt-2">
                        <textarea
                            id="decline-message"
                            value={message}
                            onChange={(event) =>
                                setMessage(event.target.value.slice(0, 300))
                            }
                            maxLength={300}
                            rows={3}
                            placeholder={`e.g. “So sorry ${firstName}, I’m travelling that day — would love to chat another time!”`}
                            className="h-[94px] w-full resize-none rounded-[10px] border border-[#cfcfd6] bg-white p-3 pb-7 text-[12px] leading-5 text-[#18171d] outline-none transition placeholder:text-[#a0a0a8] focus:border-[#18171d] focus:ring-2 focus:ring-[#18171d]/10"
                        />
                        <span className="pointer-events-none absolute bottom-2.5 right-3 text-[10px] text-[#8a8a92]">
                            {message.length} / 300
                        </span>
                    </div>
                </div>

                <label className="mt-4 flex cursor-pointer items-start gap-2.5">
                    <input
                        type="checkbox"
                        checked={sendLink}
                        onChange={(event) =>
                            setSendLink(event.target.checked)
                        }
                        className="peer sr-only"
                    />
                    <span
                        className={`mt-0.5 flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[4px] border text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#18171d]/20 peer-focus-visible:ring-offset-2 ${
                            sendLink
                                ? "border-[#18171d] bg-[#18171d]"
                                : "border-[#bdbdc5] bg-white"
                        }`}
                    >
                        {sendLink ? (
                            <svg
                                width="11"
                                height="11"
                                viewBox="0 0 12 12"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M2.5 6.2L5 8.6L9.6 3.6"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        ) : null}
                    </span>
                    <span>
                        <span className="block text-[11px] font-semibold text-[#33333b]">
                            Send my booking link so {firstName} can pick
                            another time
                        </span>
                        <span className="mt-0.5 block text-[10px] text-[#77777d]">
                            They&apos;ll see your open times for the next 30
                            days.
                        </span>
                    </span>
                </label>

                <div className="mt-4 flex items-start gap-2.5 rounded-[10px] bg-[#f7f7f8] px-3.5 py-3 text-[11px] leading-4 text-[#55555c]">
                    <Wallet
                        size={14}
                        className="mt-0.5 shrink-0 text-[#55555c]"
                        aria-hidden="true"
                    />
                    <p>
                        {firstName} gets her{" "}
                        <span className="font-semibold text-[#33333b]">
                            {formatPrice(request.price)} back automatically
                        </span>
                        . The slot opens up for others.
                    </p>
                </div>

                <div className="mt-5 flex items-center justify-end gap-2.5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-10 rounded-[9px] border border-[#dedee3] bg-white px-5 text-[12px] font-semibold text-[#33333b] transition hover:bg-[#f7f7f8]"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={() =>
                            onConfirm({ reason, message, sendLink })
                        }
                        className="h-10 rounded-[9px] bg-[#ef4444] px-5 text-[12px] font-semibold text-white transition hover:bg-[#dc2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ef4444]/40 focus-visible:ring-offset-2"
                    >
                        Decline request
                    </button>
                </div>
            </div>
        </div>
    );
}
