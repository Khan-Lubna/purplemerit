"use client";

import {
    CalendarDays,
    Clock,
    Phone,
    Video,
    Wallet,
    X,
} from "lucide-react";
import type { BookingRequest, UpcomingCall } from "@/lib/bookings";
import { formatPrice } from "@/lib/bookings";
import { useDialogBehavior } from "@/lib/use-dialog";

type RequestDetailsPanelProps = {
    request: BookingRequest;
    onClose: () => void;
    onDecline: () => void;
    onAccept: () => void;
};

export function RequestDetailsPanel({
    request,
    onClose,
    onDecline,
    onAccept,
}: RequestDetailsPanelProps) {
    useDialogBehavior(true, onClose);
    const firstName = request.name.split(" ")[0];

    return (
        <div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px]"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <aside
                role="dialog"
                aria-modal="true"
                aria-labelledby="request-details-title"
                className="absolute right-0 top-0 flex h-full w-full max-w-[500px] flex-col bg-white shadow-[-16px_0_50px_rgba(0,0,0,0.18)] sm:rounded-l-[22px]"
            >
                <div className="flex items-start gap-3 border-b border-[#ececef] px-5 pb-5 pt-5 sm:px-6 sm:pt-6">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f4f4f5] text-[15px] font-semibold text-[#33333b]">
                        {request.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                            <h2
                                id="request-details-title"
                                className="text-[20px] font-semibold tracking-[-0.025em] text-[#18171d]"
                            >
                                {request.name}
                            </h2>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close booking details"
                                className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#77777d] transition hover:bg-[#f4f4f5] hover:text-[#18171d]"
                            >
                                <X size={18} aria-hidden="true" />
                            </button>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#77777d]">
                            {request.handle} · {request.fanSince}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#f4f4f5] px-2.5 py-1 text-[9px] font-medium text-[#55555c]">
                                {request.relationship}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#fff4df] px-2.5 py-1 text-[9px] font-medium text-[#b47415]">
                                <Clock size={10} aria-hidden="true" />
                                Respond in {request.respondIn}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                    <div className="space-y-5">
                        <div className="flex gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#f7f7f8] text-[#55555c]">
                                {request.callType === "Video" ? (
                                    <Video size={15} aria-hidden="true" />
                                ) : (
                                    <Phone size={15} aria-hidden="true" />
                                )}
                            </span>
                            <div>
                                <p className="text-[10px] text-[#77777d]">
                                    Call
                                </p>
                                <p className="mt-0.5 text-[13px] font-semibold text-[#18171d]">
                                    {request.callType} call ·{" "}
                                    {request.durationMinutes} min
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#f7f7f8] text-[#55555c]">
                                <CalendarDays
                                    size={15}
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <p className="text-[10px] text-[#77777d]">
                                    When
                                </p>
                                <p className="mt-0.5 text-[13px] font-semibold text-[#18171d]">
                                    {request.dateTimeLabel} IST
                                </p>
                                {request.slotNote ? (
                                    <p className="mt-1 text-[10px] leading-4 text-[#77777d]">
                                        {request.slotNote}
                                    </p>
                                ) : null}
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#f7f7f8] text-[#55555c]">
                                <Wallet size={15} aria-hidden="true" />
                            </span>
                            <div>
                                <p className="text-[10px] text-[#77777d]">
                                    Payment
                                </p>
                                <p className="mt-0.5 text-[13px] font-semibold text-[#18171d]">
                                    {formatPrice(request.price)} paid
                                </p>
                                <p className="mt-1 max-w-[330px] text-[10px] leading-4 text-[#77777d]">
                                    {request.paymentNote}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 rounded-[12px] bg-[#f7f7f8] p-4">
                        <p className="text-[11px] font-semibold text-[#33333b]">
                            Message from {firstName}
                        </p>
                        <p className="mt-2 text-[12px] leading-5 text-[#44444c]">
                            {request.messageFull}
                        </p>
                    </div>
                </div>

                <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#ececef] px-5 py-4 sm:px-6">
                    <button
                        type="button"
                        onClick={onDecline}
                        className="h-10 rounded-[9px] border border-[#e5484d] bg-white px-5 text-[12px] font-semibold text-[#d33a3e] transition hover:bg-[#fff5f5]"
                    >
                        Decline
                    </button>
                    <button
                        type="button"
                        onClick={onAccept}
                        className="h-10 rounded-[9px] bg-[#18171d] px-5 text-[12px] font-semibold text-white transition hover:bg-[#2b2a31]"
                    >
                        Accept
                    </button>
                </div>
            </aside>
        </div>
    );
}

type UpcomingDetailsPanelProps = {
    call: UpcomingCall;
    onClose: () => void;
    onCancel: () => void;
    onJoin: () => void;
};

export function UpcomingDetailsPanel({
    call,
    onClose,
    onCancel,
    onJoin,
}: UpcomingDetailsPanelProps) {
    useDialogBehavior(true, onClose);

    return (
        <div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px]"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <aside
                role="dialog"
                aria-modal="true"
                aria-labelledby="upcoming-details-title"
                className="absolute right-0 top-0 flex h-full w-full max-w-[500px] flex-col bg-white shadow-[-16px_0_50px_rgba(0,0,0,0.18)] sm:rounded-l-[22px]"
            >
                <div className="flex items-start gap-3 border-b border-[#ececef] px-5 pb-5 pt-5 sm:px-6 sm:pt-6">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f4f4f5] text-[15px] font-semibold text-[#33333b]">
                        {call.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                            <h2
                                id="upcoming-details-title"
                                className="text-[20px] font-semibold tracking-[-0.025em] text-[#18171d]"
                            >
                                {call.name}
                            </h2>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close call details"
                                className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#77777d] transition hover:bg-[#f4f4f5] hover:text-[#18171d]"
                            >
                                <X size={18} aria-hidden="true" />
                            </button>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#77777d]">
                            {call.dateDetail} · {call.timeRange}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#f4f4f5] px-2.5 py-1 text-[9px] font-medium text-[#55555c]">
                                Upcoming call
                            </span>
                            {call.startsInLabel ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#eaf8f0] px-2.5 py-1 text-[9px] font-medium text-[#188f58]">
                                    <Clock size={10} aria-hidden="true" />
                                    {call.startsInLabel}
                                </span>
                            ) : null}
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                    <div className="space-y-5">
                        <div className="flex gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#f7f7f8] text-[#55555c]">
                                {call.callType === "Video" ? (
                                    <Video size={15} aria-hidden="true" />
                                ) : (
                                    <Phone size={15} aria-hidden="true" />
                                )}
                            </span>
                            <div>
                                <p className="text-[10px] text-[#77777d]">
                                    Call
                                </p>
                                <p className="mt-0.5 text-[13px] font-semibold text-[#18171d]">
                                    {call.callType} call ·{" "}
                                    {call.durationMinutes} min
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#f7f7f8] text-[#55555c]">
                                <CalendarDays
                                    size={15}
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <p className="text-[10px] text-[#77777d]">
                                    When
                                </p>
                                <p className="mt-0.5 text-[13px] font-semibold text-[#18171d]">
                                    {call.dateDetail} · {call.timeRange} IST
                                </p>
                                <p className="mt-1 text-[10px] leading-4 text-[#77777d]">
                                    {call.isToday
                                        ? "You can join 10 minutes before the call."
                                        : "We'll remind you before the call starts."}
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#f7f7f8] text-[#55555c]">
                                <Wallet size={15} aria-hidden="true" />
                            </span>
                            <div>
                                <p className="text-[10px] text-[#77777d]">
                                    Payment
                                </p>
                                <p className="mt-0.5 text-[13px] font-semibold text-[#18171d]">
                                    {formatPrice(call.price)} paid
                                </p>
                                <p className="mt-1 text-[10px] leading-4 text-[#77777d]">
                                    You&apos;ll receive this after the call is
                                    completed.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#ececef] px-5 py-4 sm:px-6">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="h-10 rounded-[9px] border border-[#e5484d] bg-white px-5 text-[12px] font-semibold text-[#d33a3e] transition hover:bg-[#fff5f5]"
                    >
                        Cancel call
                    </button>
                    <button
                        type="button"
                        onClick={call.isToday ? onJoin : onClose}
                        className="h-10 rounded-[9px] bg-[#18171d] px-5 text-[12px] font-semibold text-white transition hover:bg-[#2b2a31]"
                    >
                        {call.isToday ? "Join call" : "Close"}
                    </button>
                </div>
            </aside>
        </div>
    );
}
