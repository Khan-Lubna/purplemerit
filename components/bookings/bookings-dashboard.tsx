"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
    Bell,
    CalendarDays,
    Check,
    ChevronRight,
    Clock,
    History,
    MoreHorizontal,
    Phone,
    Radio,
    Sparkles,
    TrendingUp,
    Video,
    Wallet,
    X,
} from "lucide-react";
import { AppShell } from "@/components/shared/app-shell";
import { CallLobbyModal } from "@/components/bookings/call-lobby-modal";
import { CancelCallsModal } from "@/components/bookings/cancel-calls-modal";
import { DeclineRequestModal } from "@/components/bookings/decline-request-modal";
import {
    RequestDetailsPanel,
    UpcomingDetailsPanel,
} from "@/components/bookings/booking-details-panel";
import {
    INITIAL_BOOKING_REQUESTS,
    INITIAL_UPCOMING_CALLS,
    formatPrice,
    upcomingCallFromRequest,
    type BookingRequest,
    type UpcomingCall,
} from "@/lib/bookings";
import { formatTime } from "@/lib/availability";
import { useDialogBehavior } from "@/lib/use-dialog";

const METRICS = [
    { label: "Total live streams", value: "1,000" },
    { label: "Total video calls", value: "1,000" },
    { label: "Total audio calls", value: "1,000" },
    { label: "Total bookings", value: "1,000" },
] as const;

const REQUEST_ORDER = INITIAL_BOOKING_REQUESTS.map((request) => request.id);

function sortRequests(requests: BookingRequest[]): BookingRequest[] {
    return [...requests].sort((a, b) => {
        const aIndex = REQUEST_ORDER.indexOf(a.id);
        const bIndex = REQUEST_ORDER.indexOf(b.id);
        return (
            (aIndex === -1 ? REQUEST_ORDER.length : aIndex) -
            (bIndex === -1 ? REQUEST_ORDER.length : bIndex)
        );
    });
}

function formatOpensAt(startTime: string): string {
    const match = startTime.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return "10 min before";
    let hours = Number(match[1]) % 12;
    if (match[3].toUpperCase() === "PM") hours += 12;
    const minutes = hours * 60 + Number(match[2]) - 10;
    return formatTime((minutes + 1440) % 1440);
}

type ToastState = {
    id: number;
    message: string;
    onUndo?: () => void;
};

export function BookingsDashboard() {
    const [requests, setRequests] = useState<BookingRequest[]>(() =>
        INITIAL_BOOKING_REQUESTS.map((request) => ({ ...request }))
    );
    const [upcoming, setUpcoming] = useState<UpcomingCall[]>(() =>
        INITIAL_UPCOMING_CALLS.map((call) => ({ ...call }))
    );

    const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
        null
    );
    const [selectedUpcomingId, setSelectedUpcomingId] = useState<string | null>(
        null
    );
    const [declineTargetId, setDeclineTargetId] = useState<string | null>(null);
    const [cancelAllOpen, setCancelAllOpen] = useState(false);
    const [cancelSingleId, setCancelSingleId] = useState<string | null>(null);
    const [lobbyCall, setLobbyCall] = useState<UpcomingCall | null>(null);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    const [pastCallsOpen, setPastCallsOpen] = useState(false);
    const [toast, setToast] = useState<ToastState | null>(null);

    const toastTimer = useRef<number | null>(null);
    const toastIdRef = useRef(0);

    useEffect(() => {
        return () => {
            if (toastTimer.current) window.clearTimeout(toastTimer.current);
        };
    }, []);

    const showToast = (message: string, onUndo?: () => void) => {
        const id = ++toastIdRef.current;
        setToast({ id, message, onUndo });
        if (toastTimer.current) window.clearTimeout(toastTimer.current);
        toastTimer.current = window.setTimeout(() => {
            setToast((current) => (current?.id === id ? null : current));
        }, 6500);
    };

    const handleAccept = (requestId: string) => {
        const request = requests.find((item) => item.id === requestId);
        if (!request) return;

        const newCall = upcomingCallFromRequest(request);
        setRequests((previous) =>
            previous.filter((item) => item.id !== requestId)
        );
        setUpcoming((previous) =>
            [...previous, newCall].sort(
                (a, b) => a.dayNumber - b.dayNumber
            )
        );
        setSelectedRequestId(null);
        setOpenMenuId(null);

        showToast(
            `Request accepted · ${request.name}’s call is on your calendar`,
            () => {
                setUpcoming((previous) =>
                    previous.filter((call) => call.id !== newCall.id)
                );
                setRequests((previous) =>
                    sortRequests([...previous, request])
                );
            }
        );
    };

    const handleConfirmDecline = () => {
        if (!declineTargetId) return;
        const request = requests.find((item) => item.id === declineTargetId);
        if (!request) {
            setDeclineTargetId(null);
            return;
        }

        const firstName = request.name.split(" ")[0];
        setRequests((previous) =>
            previous.filter((item) => item.id !== request.id)
        );
        setDeclineTargetId(null);
        setSelectedRequestId(null);
        setOpenMenuId(null);

        showToast(
            `Request declined · ${firstName} is refunded ${formatPrice(
                request.price
            )}`,
            () => {
                setRequests((previous) =>
                    sortRequests([...previous, request])
                );
            }
        );
    };

    const handleCancelSingleCall = () => {
        if (!cancelSingleId) return;
        const target = upcoming.find((call) => call.id === cancelSingleId);
        if (!target) {
            setCancelSingleId(null);
            return;
        }
        const snapshot = upcoming;
        setUpcoming((previous) =>
            previous.filter((call) => call.id !== target.id)
        );
        setCancelSingleId(null);
        setSelectedUpcomingId(null);
        setOpenMenuId(null);
        showToast(
            `Call cancelled · ${target.name} is refunded ${formatPrice(
                target.price
            )}`,
            () => {
                setUpcoming(snapshot);
            }
        );
    };

    const handleCancelAllCalls = () => {
        const snapshot = upcoming;
        if (snapshot.length === 0) return;
        const count = snapshot.length;
        setUpcoming([]);
        setCancelAllOpen(false);
        setSelectedUpcomingId(null);
        setOpenMenuId(null);
        showToast(
            `All upcoming calls cancelled · ${count} refund${
                count === 1 ? " is" : "s are"
            } on the way`,
            () => {
                setUpcoming(snapshot);
            }
        );
    };

    const selectedRequest = selectedRequestId
        ? requests.find((request) => request.id === selectedRequestId) ?? null
        : null;
    const selectedUpcoming = selectedUpcomingId
        ? upcoming.find((call) => call.id === selectedUpcomingId) ?? null
        : null;
    const declineTarget = declineTargetId
        ? requests.find((request) => request.id === declineTargetId) ?? null
        : null;
    const cancelSingleTarget = cancelSingleId
        ? upcoming.find((call) => call.id === cancelSingleId) ?? null
        : null;

    const nextCall = upcoming[0] ?? null;

    return (
        <AppShell active="bookings" bookingsHref="/bookings/dashboard">
            <div className="mx-auto w-full max-w-[1180px] px-5 py-6 sm:px-8 lg:px-10 lg:py-8">
                <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                        <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.03em] text-[#18171d] sm:text-[34px]">
                            Bookings
                        </h1>
                        <p className="mt-1.5 text-[13px] text-[#6f6f78]">
                            Manage 1:1 call requests from fans and brands, and
                            your upcoming calls.
                        </p>
                    </div>

                    <Link
                        href="/bookings/availability"
                        className="inline-flex h-10 w-fit items-center gap-2 rounded-[9px] border border-[#dedee3] bg-white px-4 text-[12px] font-semibold text-[#33333b] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:border-[#cfcfd6] hover:bg-[#fafafa]"
                    >
                        <CalendarDays size={15} aria-hidden="true" />
                        Manage availability &amp; Pricing
                    </Link>
                </header>

                <section className="mt-6 grid grid-cols-2 gap-3.5 xl:grid-cols-4">
                    {METRICS.map((metric) => (
                        <div
                            key={metric.label}
                            className="rounded-[13px] border border-[#e7e7ea] bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                        >
                            <div className="rounded-[9px] bg-[#f7f7f8] px-3 pb-3 pt-2.5">
                                <div className="flex items-center gap-1.5 text-[10px] font-medium text-[#77777d]">
                                    <Radio
                                        size={13}
                                        className="text-[#7c3aed]"
                                        aria-hidden="true"
                                    />
                                    {metric.label}
                                </div>
                                <p className="mt-1.5 text-[19px] font-semibold leading-tight tracking-[-0.02em] text-[#18171d]">
                                    {metric.value}
                                </p>
                            </div>
                            <p className="mt-3 flex items-center gap-1 text-[10px] text-[#77777d]">
                                <TrendingUp
                                    size={13}
                                    className="text-[#16a34a]"
                                    aria-hidden="true"
                                />
                                <span className="font-semibold text-[#16a34a]">
                                    +12
                                </span>
                                from last week
                            </p>
                        </div>
                    ))}
                </section>

                <div className="mt-5 grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_358px]">
                    <div className="min-w-0">
                        <div className="mb-1 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setPastCallsOpen(true)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#33333b] transition hover:underline"
                            >
                                Past calls
                                <ChevronRight
                                    size={12}
                                    aria-hidden="true"
                                />
                            </button>
                        </div>

                        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                            <div className="flex items-center gap-2">
                                <h2 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#33333b]">
                                    Needs your response
                                </h2>
                                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f1f1f3] px-1.5 text-[9px] font-semibold text-[#55555c]">
                                    {requests.length}
                                </span>
                            </div>
                            <p className="text-[10px] text-[#8a8a92]">
                                Unanswered requests expire after 48h, or 2h
                                before the call
                            </p>
                        </div>

                        <div className="space-y-3">
                            {requests.map((request) => (
                                <article
                                    key={request.id}
                                    className="rounded-[14px] border border-[#e5e5e9] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f4f4f5] text-[11px] font-semibold text-[#33333b]">
                                            {request.initials}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                                <h3 className="text-[14px] font-semibold tracking-[-0.01em] text-[#18171d]">
                                                    {request.name}
                                                </h3>
                                                <span className="inline-flex items-center gap-1 text-[10px] text-[#77777d]">
                                                    {request.callType ===
                                                    "Video" ? (
                                                        <Video
                                                            size={11}
                                                            aria-hidden="true"
                                                        />
                                                    ) : (
                                                        <Phone
                                                            size={11}
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                    {request.callType} ·{" "}
                                                    {request.durationMinutes}{" "}
                                                    min
                                                </span>
                                            </div>
                                            <p className="mt-0.5 text-[10px] text-[#77777d]">
                                                {request.handle} ·{" "}
                                                {request.relationship}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 flex-col items-end gap-1">
                                            <span className="text-[14px] font-semibold text-[#18171d]">
                                                {formatPrice(request.price)}
                                            </span>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#fff4df] px-2 py-0.5 text-[9px] font-medium text-[#b47415]">
                                                <Clock
                                                    size={10}
                                                    aria-hidden="true"
                                                />
                                                Respond in {request.respondIn}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-3 sm:pl-11">
                                        <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#33333b]">
                                            <CalendarDays
                                                size={12}
                                                className="text-[#55555c]"
                                                aria-hidden="true"
                                            />
                                            {request.dateTimeLabel}
                                        </p>
                                        {request.slotNote ? (
                                            <p className="mt-1.5 inline-flex items-start gap-1.5 text-[10px] leading-4 text-[#77777d]">
                                                <Clock
                                                    size={10}
                                                    className="mt-0.5 shrink-0"
                                                    aria-hidden="true"
                                                />
                                                <span>{request.slotNote}</span>
                                            </p>
                                        ) : null}
                                    </div>

                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 sm:pl-11">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSelectedRequestId(
                                                    request.id
                                                )
                                            }
                                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#33333b] transition hover:underline"
                                        >
                                            View details
                                            <ChevronRight
                                                size={12}
                                                aria-hidden="true"
                                            />
                                        </button>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDeclineTargetId(
                                                        request.id
                                                    )
                                                }
                                                className="h-8 rounded-[8px] border border-[#dedee3] bg-white px-4 text-[11px] font-semibold text-[#33333b] transition hover:bg-[#fafafa]"
                                            >
                                                Decline
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleAccept(request.id)
                                                }
                                                className="h-8 rounded-[8px] bg-[#18171d] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2b2a31]"
                                            >
                                                Accept
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}

                            {requests.length === 0 ? (
                                <div className="rounded-[14px] border border-dashed border-[#e1e1e5] bg-[#fafafa] px-5 py-8 text-center">
                                    <p className="text-[13px] font-semibold text-[#33333b]">
                                        You&apos;re all caught up
                                    </p>
                                    <p className="mt-1 text-[11px] text-[#77777d]">
                                        New fan and brand requests will show up
                                        here.
                                    </p>
                                </div>
                            ) : null}
                        </div>

                        <div className="mb-2.5 mt-6 flex items-center gap-2">
                            <h2 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#33333b]">
                                Upcoming
                            </h2>
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f1f1f3] px-1.5 text-[9px] font-semibold text-[#55555c]">
                                {upcoming.length}
                            </span>
                        </div>

                        <div className="overflow-visible rounded-[14px] border border-[#e5e5e9] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                            {upcoming.length === 0 ? (
                                <div className="px-5 py-8 text-center">
                                    <p className="text-[13px] font-semibold text-[#33333b]">
                                        No upcoming calls
                                    </p>
                                    <p className="mt-1 text-[11px] text-[#77777d]">
                                        Accepted requests and new bookings will
                                        appear here.
                                    </p>
                                </div>
                            ) : (
                                upcoming.map((call, index) => (
                                    <div
                                        key={call.id}
                                        className={`flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center ${
                                            index < upcoming.length - 1
                                                ? "border-b border-[#ececef]"
                                                : ""
                                        }`}
                                    >
                                        <div
                                            className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-[10px] leading-none ${
                                                call.isToday
                                                    ? "bg-[#18171d] text-white"
                                                    : "bg-[#f4f4f5] text-[#33333b]"
                                            }`}
                                        >
                                            <span
                                                className={`text-[8px] font-semibold uppercase tracking-wide ${
                                                    call.isToday
                                                        ? "text-white/70"
                                                        : "text-[#77777d]"
                                                }`}
                                            >
                                                {call.dayLabel}
                                            </span>
                                            <span className="mt-1 text-[13px] font-semibold">
                                                {call.dayNumber}
                                            </span>
                                        </div>

                                        <span className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f4f4f5] text-[10px] font-semibold text-[#33333b] sm:flex">
                                            {call.initials}
                                        </span>

                                        <div className="min-w-0 flex-1">
                                            <p className="text-[13px] font-semibold text-[#18171d]">
                                                {call.name}
                                            </p>
                                            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] text-[#77777d]">
                                                {call.callType === "Video" ? (
                                                    <Video
                                                        size={11}
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <Phone
                                                        size={11}
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                <span>
                                                    {call.timeRange} ·{" "}
                                                    {call.callType} ·{" "}
                                                    {call.durationMinutes} min
                                                    · {formatPrice(call.price)}
                                                </span>
                                            </p>
                                        </div>

                                        <div className="relative flex items-center gap-2 self-end sm:self-auto">
                                            {call.startsInLabel ? (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-[#eaf8f0] px-2.5 py-1 text-[9px] font-medium text-[#188f58]">
                                                    <Clock
                                                        size={10}
                                                        aria-hidden="true"
                                                    />
                                                    {call.startsInLabel}
                                                </span>
                                            ) : null}

                                            {call.isToday ? (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setOpenMenuId(null);
                                                        setLobbyCall(call);
                                                    }}
                                                    className="inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-[#18171d] px-3 text-[11px] font-semibold text-white transition hover:bg-[#2b2a31]"
                                                >
                                                    <Video
                                                        size={12}
                                                        aria-hidden="true"
                                                    />
                                                    Join
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setOpenMenuId(null);
                                                        setSelectedUpcomingId(
                                                            call.id
                                                        );
                                                    }}
                                                    className="h-8 rounded-[8px] border border-[#dedee3] bg-white px-3 text-[11px] font-semibold text-[#33333b] transition hover:bg-[#fafafa]"
                                                >
                                                    Details
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                aria-label={`More actions for ${call.name}`}
                                                aria-haspopup="menu"
                                                aria-expanded={
                                                    openMenuId === call.id
                                                }
                                                onClick={() =>
                                                    setOpenMenuId((current) =>
                                                        current === call.id
                                                            ? null
                                                            : call.id
                                                    )
                                                }
                                                className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#77777d] transition hover:bg-[#f7f7f8] hover:text-[#18171d]"
                                            >
                                                <MoreHorizontal
                                                    size={16}
                                                    aria-hidden="true"
                                                />
                                            </button>

                                            {openMenuId === call.id ? (
                                                <>
                                                    <button
                                                        type="button"
                                                        aria-label="Close action menu"
                                                        className="fixed inset-0 z-20 cursor-default"
                                                        onClick={() =>
                                                            setOpenMenuId(null)
                                                        }
                                                    />
                                                    <div
                                                        role="menu"
                                                        className="absolute right-0 top-full z-30 mt-1 w-40 rounded-[10px] border border-[#e4e4e8] bg-white py-1 shadow-[0_12px_30px_rgba(0,0,0,0.14)]"
                                                    >
                                                        <button
                                                            type="button"
                                                            role="menuitem"
                                                            onClick={() => {
                                                                setOpenMenuId(
                                                                    null
                                                                );
                                                                setSelectedUpcomingId(
                                                                    call.id
                                                                );
                                                            }}
                                                            className="flex h-8 w-full items-center px-3 text-left text-[11px] font-medium text-[#33333b] hover:bg-[#f7f7f8]"
                                                        >
                                                            View details
                                                        </button>
                                                        <button
                                                            type="button"
                                                            role="menuitem"
                                                            onClick={() => {
                                                                setOpenMenuId(
                                                                    null
                                                                );
                                                                setCancelSingleId(
                                                                    call.id
                                                                );
                                                            }}
                                                            className="flex h-8 w-full items-center px-3 text-left text-[11px] font-medium text-[#d33a3e] hover:bg-[#fff5f5]"
                                                        >
                                                            Cancel call
                                                        </button>
                                                    </div>
                                                </>
                                            ) : null}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="mt-5 flex justify-center">
                            <button
                                type="button"
                                disabled={upcoming.length === 0}
                                onClick={() => setCancelAllOpen(true)}
                                className="h-9 rounded-[8px] bg-[#ef4444] px-5 text-[11px] font-semibold text-white transition hover:bg-[#dc2626] disabled:cursor-not-allowed disabled:bg-[#e5e5e7] disabled:text-[#a6a6aa]"
                            >
                                Cancel all upcoming calls
                            </button>
                        </div>
                    </div>

                    <aside className="space-y-3.5">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-[14px] border border-[#e7e7ea] bg-white p-4">
                                <div className="flex items-center gap-1.5 text-[10px] text-[#77777d]">
                                    <Bell size={13} aria-hidden="true" />
                                    Needs your response
                                </div>
                                <p className="mt-2 text-[22px] font-semibold leading-none tracking-[-0.03em] text-[#18171d]">
                                    {String(requests.length).padStart(2, "0")}
                                </p>
                                <p className="mt-2 text-[10px] leading-4 text-[#8a8a92]">
                                    {requests.length} from fans · 0 from brands
                                </p>
                            </div>
                            <div className="rounded-[14px] border border-[#e7e7ea] bg-white p-4">
                                <div className="flex items-center gap-1.5 text-[10px] text-[#77777d]">
                                    <CalendarDays
                                        size={13}
                                        aria-hidden="true"
                                    />
                                    Upcoming this week
                                </div>
                                <p className="mt-2 text-[22px] font-semibold leading-none tracking-[-0.03em] text-[#18171d]">
                                    {String(upcoming.length).padStart(2, "0")}
                                </p>
                                <p className="mt-2 text-[10px] leading-4 text-[#8a8a92]">
                                    {nextCall
                                        ? `Next: ${nextCall.dateDetail}, ${nextCall.startTime}`
                                        : "No calls scheduled"}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-[14px] border border-[#e7e7ea] bg-white p-4">
                            <div className="flex items-center gap-1.5 text-[10px] text-[#77777d]">
                                <Wallet size={13} aria-hidden="true" />
                                Earned from calls · Oct
                            </div>
                            <p className="mt-2 text-[22px] font-semibold leading-none tracking-[-0.03em] text-[#18171d]">
                                ₹24,300
                            </p>
                            <p className="mt-2 text-[10px] text-[#8a8a92]">
                                <span className="font-semibold text-[#16a34a]">
                                    +18%
                                </span>{" "}
                                vs September
                            </p>
                        </div>

                        {nextCall ? (
                            <div className="rounded-[16px] bg-[#18171d] p-4 text-white shadow-[0_10px_30px_rgba(0,0,0,0.12)]">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-[9px] font-medium text-white/80">
                                        Next call
                                    </span>
                                    <span className="text-[10px] text-white/55">
                                        {nextCall.isToday &&
                                        nextCall.startsInLabel
                                            ? nextCall.startsInLabel.replace(
                                                  "Starts in ",
                                                  "in "
                                              )
                                            : nextCall.dateDetail}
                                    </span>
                                </div>

                                <div className="mt-4 flex items-center gap-3">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-semibold">
                                        {nextCall.initials}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="truncate text-[13px] font-semibold">
                                            {nextCall.name}
                                        </p>
                                        <p className="mt-0.5 truncate text-[10px] text-white/55">
                                            {nextCall.dateDetail} ·{" "}
                                            {nextCall.startTime} ·{" "}
                                            {nextCall.callType} ·{" "}
                                            {nextCall.durationMinutes} min
                                        </p>
                                    </div>
                                </div>

                                {nextCall.isToday ? (
                                    <button
                                        type="button"
                                        onClick={() => setLobbyCall(nextCall)}
                                        className="mt-4 h-9 w-full rounded-[8px] bg-white text-[11px] font-semibold text-[#18171d] transition hover:bg-white/90"
                                    >
                                        Join call
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled
                                        className="mt-4 h-9 w-full cursor-not-allowed rounded-[8px] bg-white/10 text-[11px] font-medium text-white/55"
                                    >
                                        Opens at {formatOpensAt(nextCall.startTime)}
                                    </button>
                                )}
                                <p className="mt-2.5 text-[9px] leading-4 text-white/45">
                                    {nextCall.isToday
                                        ? `Check your camera and mic in the lobby before ${nextCall.name.split(" ")[0]} joins.`
                                        : "You can join 10 minutes before the call."}
                                </p>
                            </div>
                        ) : (
                            <div className="rounded-[16px] bg-[#18171d] p-4 text-white">
                                <p className="text-[12px] font-semibold">
                                    No upcoming calls
                                </p>
                                <p className="mt-1 text-[10px] leading-4 text-white/50">
                                    When someone books a call, it&apos;ll show
                                    up here.
                                </p>
                            </div>
                        )}

                        <div className="flex items-center gap-2.5 rounded-[14px] border border-[#e7e7ea] bg-white px-4 py-3">
                            <Sparkles
                                size={15}
                                className="shrink-0 text-[#6d28d9]"
                                aria-hidden="true"
                            />
                            <p className="min-w-0 flex-1 text-[10px] leading-4 text-[#55555c]">
                                <span className="font-semibold text-[#33333b]">
                                    Your AI agent spoke with 2 brands
                                </span>{" "}
                                — Zomato and Lenskart
                            </p>
                            <button
                                type="button"
                                onClick={() =>
                                    showToast(
                                        "Brand call summaries are coming soon in this prototype."
                                    )
                                }
                                className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-semibold text-[#33333b] hover:underline"
                            >
                                View all
                                <ChevronRight
                                    size={11}
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                    </aside>
                </div>
            </div>

            {selectedRequest ? (
                <RequestDetailsPanel
                    request={selectedRequest}
                    onClose={() => setSelectedRequestId(null)}
                    onDecline={() =>
                        setDeclineTargetId(selectedRequest.id)
                    }
                    onAccept={() => handleAccept(selectedRequest.id)}
                />
            ) : null}

            {selectedUpcoming ? (
                <UpcomingDetailsPanel
                    call={selectedUpcoming}
                    onClose={() => setSelectedUpcomingId(null)}
                    onCancel={() => setCancelSingleId(selectedUpcoming.id)}
                    onJoin={() => {
                        const target = selectedUpcoming;
                        setSelectedUpcomingId(null);
                        setLobbyCall(target);
                    }}
                />
            ) : null}

            {declineTarget ? (
                <DeclineRequestModal
                    key={declineTarget.id}
                    request={declineTarget}
                    onClose={() => setDeclineTargetId(null)}
                    onConfirm={handleConfirmDecline}
                />
            ) : null}

            {cancelSingleTarget ? (
                <CancelCallsModal
                    title={`Cancel ${cancelSingleTarget.name}’s call?`}
                    description={`This will cancel your ${cancelSingleTarget.dateDetail} call at ${cancelSingleTarget.startTime}. ${cancelSingleTarget.name} will be notified.`}
                    confirmLabel="Cancel call"
                    cancelLabel="Keep call"
                    onClose={() => setCancelSingleId(null)}
                    onConfirm={handleCancelSingleCall}
                />
            ) : null}

            {cancelAllOpen ? (
                <CancelCallsModal
                    title="Cancel all upcoming calls?"
                    description={`This will cancel all ${upcoming.length} upcoming call${
                        upcoming.length === 1 ? "" : "s"
                    }. Your fans and brands will be notified.`}
                    confirmLabel="Cancel all calls"
                    cancelLabel="Keep calls"
                    onClose={() => setCancelAllOpen(false)}
                    onConfirm={handleCancelAllCalls}
                />
            ) : null}

            {lobbyCall ? (
                <CallLobbyModal
                    call={lobbyCall}
                    onClose={() => setLobbyCall(null)}
                />
            ) : null}

            {pastCallsOpen ? (
                <PastCallsModal onClose={() => setPastCallsOpen(false)} />
            ) : null}

            {toast ? (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed bottom-6 left-1/2 z-[90] flex max-w-[calc(100vw-32px)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-[12px] bg-[#1c9b62] px-5 py-3 text-[12px] font-medium text-white shadow-[0_12px_30px_rgba(0,0,0,0.22)]"
                >
                    <Check
                        size={15}
                        strokeWidth={3}
                        className="shrink-0"
                        aria-hidden="true"
                    />
                    <span>{toast.message}</span>
                    {toast.onUndo ? (
                        <button
                            type="button"
                            onClick={() => {
                                const undo = toast.onUndo;
                                setToast(null);
                                if (toastTimer.current) {
                                    window.clearTimeout(toastTimer.current);
                                }
                                undo?.();
                            }}
                            className="font-semibold underline underline-offset-2"
                        >
                            Undo
                        </button>
                    ) : null}
                </div>
            ) : null}
        </AppShell>
    );
}

const PAST_CALLS = [
    {
        id: "past-1",
        name: "Neha Gupta",
        date: "Mon, Sep 28 · 5:00 PM",
        callType: "Video",
        duration: 30,
        price: 1500,
    },
    {
        id: "past-2",
        name: "Arjun Verma",
        date: "Fri, Sep 25 · 11:00 AM",
        callType: "Voice",
        duration: 15,
        price: 800,
    },
    {
        id: "past-3",
        name: "Zomato",
        date: "Wed, Sep 23 · 3:00 PM",
        callType: "Video",
        duration: 30,
        price: 2500,
    },
] as const;

function PastCallsModal({ onClose }: { onClose: () => void }) {
    useDialogBehavior(true, onClose);

    return (
        <div
            className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/45 p-4 backdrop-blur-[1px]"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="past-calls-title"
                className="w-full max-w-[440px] rounded-[18px] border border-[#e5e5e9] bg-white p-5 shadow-[0_26px_80px_rgba(0,0,0,0.28)] sm:p-6"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f4f4f5] text-[#55555c]">
                            <History size={15} aria-hidden="true" />
                        </span>
                        <div>
                            <h2
                                id="past-calls-title"
                                className="text-[17px] font-semibold tracking-[-0.02em] text-[#18171d]"
                            >
                                Past calls
                            </h2>
                            <p className="text-[10px] text-[#77777d]">
                                Recently completed calls
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close past calls"
                        className="-mr-1 -mt-1 flex h-8 w-8 items-center justify-center rounded-full text-[#77777d] hover:bg-[#f4f4f5] hover:text-[#18171d]"
                    >
                        <X size={17} aria-hidden="true" />
                    </button>
                </div>

                <div className="mt-4 divide-y divide-[#ececef] rounded-[12px] border border-[#ececef]">
                    {PAST_CALLS.map((call) => (
                        <div
                            key={call.id}
                            className="flex items-center gap-3 p-3.5"
                        >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f4f4f5] text-[11px] font-semibold text-[#33333b]">
                                {call.name.charAt(0)}
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-[12px] font-semibold text-[#18171d]">
                                    {call.name}
                                </p>
                                <p className="mt-0.5 flex items-center gap-1 text-[10px] text-[#77777d]">
                                    {call.callType === "Video" ? (
                                        <Video
                                            size={10}
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Phone
                                            size={10}
                                            aria-hidden="true"
                                        />
                                    )}
                                    {call.date} · {call.callType} ·{" "}
                                    {call.duration} min
                                </p>
                            </div>
                            <span className="text-[11px] font-semibold text-[#18171d]">
                                {formatPrice(call.price)}
                            </span>
                        </div>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={onClose}
                    className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[9px] bg-[#18171d] text-[12px] font-semibold text-white hover:bg-[#2b2a31]"
                >
                    Done
                </button>
            </div>
        </div>
    );
}
