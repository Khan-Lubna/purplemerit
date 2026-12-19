"use client";

import { useState } from "react";
import { Bell, Clock, Video, X } from "lucide-react";
import type { UpcomingCall } from "@/lib/bookings";
import { CallLobbyModal } from "@/components/bookings/call-lobby-modal";

type NotificationMode = "reminder" | "starting" | "ongoing" | "late";

const DEMO_CALL: UpcomingCall = {
    id: "notification-demo-call",
    name: "Kabir Singh",
    initials: "KS",
    dayLabel: "TODAY",
    dayNumber: 19,
    dateDetail: "Today",
    timeRange: "4:00 PM – 4:30 PM",
    callType: "Video",
    durationMinutes: 30,
    price: 1500,
    startsInLabel: "Starts in 30 min",
    startTime: "4:00 PM",
    isToday: true,
};

const NOTIFICATION_CONTENT: Record<
    NotificationMode,
    { title: string; message: string; action: string }
> = {
    reminder: {
        title: "Your call is coming up",
        message: "Your call with Kabir Singh starts in 30 minutes.",
        action: "Join call",
    },
    starting: {
        title: "Your call is starting",
        message: "It's time for your scheduled call with Kabir Singh.",
        action: "Join now",
    },
    ongoing: {
        title: "Call in progress",
        message: "Your call with Kabir Singh is currently ongoing.",
        action: "Join ongoing call",
    },
    late: {
        title: "Your call is waiting",
        message: "Kabir Singh is waiting. Join your ongoing call.",
        action: "Join call",
    },
};

export function CallNotificationDemo() {
    const [mode, setMode] = useState<NotificationMode | null>(null);
    const [lobbyOpen, setLobbyOpen] = useState(false);
    const [demoOpen, setDemoOpen] = useState(false);

    const notification = mode ? NOTIFICATION_CONTENT[mode] : null;

    return (
        <>
            <div className="fixed bottom-4 left-4 z-[60]">
                <button
                    type="button"
                    onClick={() => setDemoOpen((value) => !value)}
                    className="flex items-center gap-2 rounded-full border border-[#dedee3] bg-white px-3 py-2 text-[11px] font-semibold text-[#33333b] shadow-lg hover:bg-[#f7f7f8]"
                >
                    <Bell size={14} />
                    Notification demo
                </button>

                {demoOpen && (
                    <div className="mb-2 w-[230px] rounded-xl border border-[#e5e5e9] bg-white p-3 shadow-xl">
                        <p className="mb-2 text-[11px] font-semibold text-[#18171d]">
                            Trigger a call state
                        </p>
                        {(
                            [
                                ["reminder", "30-minute reminder"],
                                ["starting", "Call starting"],
                                ["ongoing", "Ongoing call"],
                                ["late", "Creator is late"],
                            ] as const
                        ).map(([value, label]) => (
                            <button
                                key={value}
                                type="button"
                                onClick={() => {
                                    setMode(value);
                                    setDemoOpen(false);
                                }}
                                className="block w-full rounded-lg px-2.5 py-2 text-left text-[11px] text-[#44444c] hover:bg-[#f4f4f5]"
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {notification && mode && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed right-4 top-20 z-[75] w-[min(360px,calc(100vw-32px))] rounded-[14px] border border-[#e5e5e9] bg-white p-4 shadow-[0_12px_40px_rgba(0,0,0,0.16)]"
                >
                    <div className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2eaff] text-[#7c3aed]">
                            <Video size={17} />
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="text-[12px] font-semibold text-[#18171d]">
                                {notification.title}
                            </p>
                            <p className="mt-1 text-[11px] leading-5 text-[#77777d]">
                                {notification.message}
                            </p>
                            <p className="mt-2 flex items-center gap-1 text-[10px] text-[#77777d]">
                                <Clock size={11} />
                                Today · 4:00 PM · Video · 30 min
                            </p>
                        </div>
                        <button
                            type="button"
                            aria-label="Dismiss notification"
                            onClick={() => setMode(null)}
                            className="rounded-full p-1 text-[#888] hover:bg-[#f4f4f5]"
                        >
                            <X size={15} />
                        </button>
                    </div>

                    <div className="mt-3 flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setMode(null)}
                            className="h-8 rounded-lg border border-[#dedee3] px-3 text-[10px] font-semibold text-[#55555c]"
                        >
                            Dismiss
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setMode(null);
                                setLobbyOpen(true);
                            }}
                            className="h-8 rounded-lg bg-[#18171d] px-3 text-[10px] font-semibold text-white hover:bg-[#333]"
                        >
                            {notification.action}
                        </button>
                    </div>
                </div>
            )}

            {lobbyOpen && (
                <CallLobbyModal
                    call={DEMO_CALL}
                    onClose={() => setLobbyOpen(false)}
                />
            )}
        </>
    );
}
