"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    ArrowUpRight,
    Check,
    ChevronDown,
    Globe,
    Loader2,
    Plus,
    ShieldCheck,
    X,
} from "lucide-react";
import { AddUnavailableDaysModal } from "@/components/availability/add-unavailable-days-modal";
import { CopyHoursModal } from "@/components/availability/copy-hours-modal";
import { TimeSelect } from "@/components/availability/time-select";
import { UnsavedChangesModal } from "@/components/availability/unsaved-changes-modal";
import { AppShell } from "@/components/shared/app-shell";
import {
    DAY_NAMES,
    INITIAL_UNAVAILABLE_RANGES,
    INITIAL_WEEKLY_AVAILABILITY,
    RECOMMENDED_BOOKING_RULES,
    TIME_OPTIONS,
    TIMEZONE_OPTIONS,
    formatDateRangeBadge,
    formatTimeRange,
    slotId,
    type BookingRules,
    type DayName,
    type TimeSlot,
    type UnavailableRange,
    type WeeklyAvailability,
} from "@/lib/availability";
import {
    BOOKING_PAGE_URL,
    BOOKINGS_SETUP_STORAGE_KEY,
} from "@/lib/bookings";

function cloneInitialWeekly(): WeeklyAvailability {
    const next = {} as WeeklyAvailability;
    DAY_NAMES.forEach((day) => {
        next[day] = {
            enabled: INITIAL_WEEKLY_AVAILABILITY[day].enabled,
            slots: INITIAL_WEEKLY_AVAILABILITY[day].slots.map((slot) => ({
                ...slot,
            })),
        };
    });
    return next;
}

function cloneInitialRanges(): UnavailableRange[] {
    return INITIAL_UNAVAILABLE_RANGES.map((range) => ({ ...range }));
}

const INITIAL_CALL_PRICES = {
    video: 1500,
    voice: 800,
};

function buildSnapshot(
    weekly: WeeklyAvailability,
    timezone: string,
    unavailableRanges: UnavailableRange[],
    rules: BookingRules,
    prices: { video: number; voice: number }
): string {
    return JSON.stringify({
        weekly: DAY_NAMES.map((day) => [
            day,
            weekly[day].enabled,
            weekly[day].slots.map((slot) => [slot.start, slot.end]),
        ]),
        timezone,
        unavailableRanges: unavailableRanges.map((range) => [
            range.startDate,
            range.endDate,
            range.note,
        ]),
        rules: [
            rules.breakMinutes,
            rules.noticeHours,
            rules.bookAheadDays,
        ],
        prices,
    });
}

function findSuggestedSlot(slots: TimeSlot[]): { start: number; end: number } {
    const lastEnd = slots.reduce(
        (latest, current) => Math.max(latest, current.end),
        0
    );
    const preferredStart = Math.max(
        8 * 60,
        Math.ceil((lastEnd + 30) / 60) * 60
    );

    const candidates = [
        preferredStart,
        ...TIME_OPTIONS.filter((time) => time >= 8 * 60 && time <= 22 * 60),
    ];

    for (const start of candidates) {
        for (const duration of [120, 90, 60, 30]) {
            if (start + duration > 23 * 60 + 30) continue;
            const overlaps = slots.some(
                (slot) =>
                    start < slot.end && start + duration > slot.start
            );
            if (!overlaps) {
                return { start, end: start + duration };
            }
        }
    }

    return { start: 19 * 60, end: 21 * 60 };
}

function makeSlot(start: number, end: number): TimeSlot {
    return { id: slotId(), start, end };
}

export function AvailabilityScreen() {
    const router = useRouter();
    const [weekly, setWeekly] = useState<WeeklyAvailability>(cloneInitialWeekly);
    const [timezone, setTimezone] = useState("Asia/Kolkata");
    const [unavailableRanges, setUnavailableRanges] = useState<
        UnavailableRange[]
    >(cloneInitialRanges);
    const [rules, setRules] = useState<BookingRules>({
        ...RECOMMENDED_BOOKING_RULES,
    });
    const [prices, setPrices] = useState(INITIAL_CALL_PRICES);
    const [activeTab, setActiveTab] = useState<"availability" | "pricing">(
        "availability"
    );

    const [savedSnapshot, setSavedSnapshot] = useState(() =>
        buildSnapshot(
            cloneInitialWeekly(),
            "Asia/Kolkata",
            cloneInitialRanges(),
            RECOMMENDED_BOOKING_RULES,
            INITIAL_CALL_PRICES
        )
    );
    const [hasSaved, setHasSaved] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [savedToast, setSavedToast] = useState(false);
    const toastTimer = useRef<number | null>(null);
    const [copiedLink, setCopiedLink] = useState(false);
    const copiedTimer = useRef<number | null>(null);

    const [editingDay, setEditingDay] = useState<DayName | null>(null);
    const [draftSlot, setDraftSlot] = useState({ start: 19 * 60, end: 21 * 60 });
    const [slotError, setSlotError] = useState<string | null>(null);

    const [copySourceDay, setCopySourceDay] = useState<DayName | null>(null);
    const [addUnavailableOpen, setAddUnavailableOpen] = useState(false);

    const [leaveModalOpen, setLeaveModalOpen] = useState(false);
    const pendingHref = useRef("/bookings");

    const currentSnapshot = useMemo(
        () => buildSnapshot(weekly, timezone, unavailableRanges, rules, prices),
        [weekly, timezone, unavailableRanges, rules, prices]
    );
    const isDirty = currentSnapshot !== savedSnapshot;

    useEffect(() => {
        return () => {
            if (toastTimer.current) window.clearTimeout(toastTimer.current);
            if (copiedTimer.current) window.clearTimeout(copiedTimer.current);
        };
    }, []);

    useEffect(() => {
        if (!isDirty) return;
        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = "";
        };
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () =>
            window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [isDirty]);

    const guardNavigation = (href: string): boolean => {
        if (!isDirty) return false;
        pendingHref.current = href;
        setLeaveModalOpen(true);
        return true;
    };

    const persistAvailability = async (showToast: boolean) => {
        if (isSaving) return;
        const snapshotAtSave = currentSnapshot;
        setIsSaving(true);
        if (showToast) setSavedToast(false);

        await new Promise<void>((resolve) => {
            window.setTimeout(resolve, 750);
        });

        setSavedSnapshot(snapshotAtSave);
        setHasSaved(true);
        setIsSaving(false);
        try {
            window.localStorage.setItem(
                BOOKINGS_SETUP_STORAGE_KEY,
                "true"
            );
        } catch {
            // Storage can be unavailable in restrictive browser contexts.
        }

        if (showToast) {
            setSavedToast(true);
            if (toastTimer.current) window.clearTimeout(toastTimer.current);
            toastTimer.current = window.setTimeout(() => {
                setSavedToast(false);
            }, 4500);
        }
    };

    const handleDiscardAndLeave = () => {
        setLeaveModalOpen(false);
        router.push(pendingHref.current);
    };

    const handleSaveAndLeave = async () => {
        await persistAvailability(false);
        setLeaveModalOpen(false);
        router.push(pendingHref.current);
    };

    const handleToggleDay = (day: DayName) => {
        setWeekly((previous) => {
            const current = previous[day];
            if (current.enabled) {
                return {
                    ...previous,
                    [day]: { ...current, enabled: false },
                };
            }
            const slots =
                current.slots.length > 0
                    ? current.slots
                    : [makeSlot(10 * 60, 18 * 60)];
            return {
                ...previous,
                [day]: { enabled: true, slots },
            };
        });
        if (editingDay === day) {
            setEditingDay(null);
            setSlotError(null);
        }
    };

    const openSlotEditor = (day: DayName) => {
        setEditingDay(day);
        setDraftSlot(findSuggestedSlot(weekly[day].slots));
        setSlotError(null);
    };

    const handleConfirmSlot = () => {
        if (!editingDay) return;
        if (draftSlot.end <= draftSlot.start) {
            setSlotError("End time must be after start time.");
            return;
        }
        const daySlots = weekly[editingDay].slots;
        const overlaps = daySlots.some(
            (slot) =>
                draftSlot.start < slot.end && draftSlot.end > slot.start
        );
        if (overlaps) {
            setSlotError("This time overlaps with an existing slot.");
            return;
        }

        setWeekly((previous) => ({
            ...previous,
            [editingDay]: {
                enabled: true,
                slots: [
                    ...previous[editingDay].slots,
                    makeSlot(draftSlot.start, draftSlot.end),
                ].sort((a, b) => a.start - b.start),
            },
        }));
        setEditingDay(null);
        setSlotError(null);
    };

    const handleRemoveSlot = (day: DayName, slotToRemove: string) => {
        setWeekly((previous) => ({
            ...previous,
            [day]: {
                ...previous[day],
                slots: previous[day].slots.filter(
                    (slot) => slot.id !== slotToRemove
                ),
            },
        }));
        if (editingDay === day) setSlotError(null);
    };

    const handleCopyDays = (targetDays: DayName[]) => {
        if (!copySourceDay) return;
        const sourceSlots = weekly[copySourceDay].slots;
        setWeekly((previous) => {
            const next: WeeklyAvailability = { ...previous };
            targetDays.forEach((day) => {
                next[day] = {
                    enabled: true,
                    slots: sourceSlots.map((slot) =>
                        makeSlot(slot.start, slot.end)
                    ),
                };
            });
            return next;
        });
        setCopySourceDay(null);
    };

    const handleAddUnavailable = (range: UnavailableRange) => {
        setUnavailableRanges((previous) => [...previous, range]);
        setAddUnavailableOpen(false);
    };

    const handleRemoveUnavailable = (id: string) => {
        setUnavailableRanges((previous) =>
            previous.filter((range) => range.id !== id)
        );
    };

    const editingSlots = editingDay ? weekly[editingDay].slots : [];
    const usedTimes = new Set(
        TIME_OPTIONS.filter((time) =>
            editingSlots.some(
                (slot) => time >= slot.start && time <= slot.end
            )
        )
    );

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(`https://${BOOKING_PAGE_URL}`);
        } catch {
            // Clipboard access can be blocked by browser permissions.
        }
        setCopiedLink(true);
        if (copiedTimer.current) window.clearTimeout(copiedTimer.current);
        copiedTimer.current = window.setTimeout(() => {
            setCopiedLink(false);
        }, 2000);
    };

    const openBookingPage = () => {
        window.open(
            `https://${BOOKING_PAGE_URL}`,
            "_blank",
            "noopener,noreferrer"
        );
    };

    const saveDisabled = isSaving || (hasSaved && !isDirty);

    return (
        <AppShell
            active="bookings"
            bookingsHref="/bookings"
            beforeNavigate={guardNavigation}
        >
            <div className="mx-auto w-full max-w-[1180px] px-5 pb-28 pt-6 sm:px-8 lg:px-10 lg:pb-24 lg:pt-8">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                        <Link
                            href="/bookings"
                            onClick={(event) => {
                                if (guardNavigation("/bookings")) {
                                    event.preventDefault();
                                }
                            }}
                            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#55555c] transition hover:text-[#18171d]"
                        >
                            <ArrowLeft size={14} aria-hidden="true" />
                            Bookings
                        </Link>
                        <h1 className="mt-2 text-[30px] font-semibold leading-tight tracking-[-0.03em] text-[#18171d] sm:text-[34px]">
                            Availability
                        </h1>
                        <p className="mt-1.5 text-[13px] text-[#6f6f78]">
                            Set when people can book you, and what your calls
                            cost.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <label className="relative flex h-[38px] min-w-[172px] items-center rounded-[9px] border border-[#dedee3] bg-white pl-9 pr-8">
                            <span className="sr-only">Timezone</span>
                            <Globe
                                size={14}
                                className="pointer-events-none absolute left-3 text-[#55555c]"
                                aria-hidden="true"
                            />
                            <select
                                value={timezone}
                                onChange={(event) =>
                                    setTimezone(event.target.value)
                                }
                                aria-label="Timezone"
                                className="h-full w-full appearance-none bg-transparent text-[12px] font-medium text-[#33333b] outline-none"
                            >
                                {TIMEZONE_OPTIONS.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown
                                size={14}
                                className="pointer-events-none absolute right-3 text-[#55555c]"
                                aria-hidden="true"
                            />
                        </label>

                        <button
                            type="button"
                            onClick={() => void persistAvailability(true)}
                            disabled={saveDisabled}
                            className="inline-flex h-[38px] min-w-[146px] items-center justify-center gap-2 rounded-[9px] bg-[#18171d] px-4 text-[12px] font-semibold text-white transition hover:bg-[#2b2a31] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18171d]/30 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#e5e5e7] disabled:text-[#a6a6aa]"
                        >
                            {isSaving ? (
                                <>
                                    <Loader2
                                        size={14}
                                        className="animate-spin"
                                        aria-hidden="true"
                                    />
                                    Saving…
                                </>
                            ) : (
                                "Save availability"
                            )}
                        </button>
                    </div>
                </div>

                <div className="mt-6 flex w-full gap-6 border-b border-[#e7e7ea]">
                    <button
                        type="button"
                        onClick={() => setActiveTab("availability")}
                        className={`relative pb-3 text-[13px] font-semibold transition ${activeTab === "availability"
                            ? "text-[#18171d]"
                            : "text-[#888891] hover:text-[#33333b]"
                            }`}
                    >
                        Availability
                        {activeTab === "availability" && (
                            <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-[#18171d]" />
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab("pricing")}
                        className={`relative pb-3 text-[13px] font-semibold transition ${activeTab === "pricing"
                            ? "text-[#18171d]"
                            : "text-[#888891] hover:text-[#33333b]"
                            }`}
                    >
                        Pricing
                        {activeTab === "pricing" && (
                            <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-[#18171d]" />
                        )}
                    </button>
                </div>

                {activeTab === "availability" ? (
                    <div className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_358px]">
                        <section className="rounded-[16px] border border-[#e7e7ea] bg-white p-5 sm:p-7">
                            <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#18171d]">
                                Weekly hours
                            </h2>
                            <p className="mt-1 max-w-[635px] text-[11px] leading-[1.6] text-[#77777d]">
                                Set when you&apos;re free. Fans and brands book from
                                these hours — you approve every request. Brand
                                calls follow your AI agent&apos;s hours while
                                it&apos;s on.
                            </p>

                            <div className="mt-5">
                                {DAY_NAMES.map((day, dayIndex) => {
                                    const dayState = weekly[day];
                                    const isEditing = editingDay === day;

                                    return (
                                        <div
                                            key={day}
                                            className={`py-3 ${dayIndex < DAY_NAMES.length - 1
                                                ? "border-b border-[#ececef]"
                                                : ""
                                                }`}
                                        >
                                            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start">
                                                <div className="flex h-8 shrink-0 items-center sm:w-[136px]">
                                                    <label className="flex cursor-pointer items-center gap-3">
                                                        <input
                                                            type="checkbox"
                                                            checked={
                                                                dayState.enabled
                                                            }
                                                            onChange={() =>
                                                                handleToggleDay(day)
                                                            }
                                                            aria-label={day}
                                                            className="peer sr-only"
                                                        />
                                                        <span className="flex h-5 w-5 items-center justify-center rounded-[5px] border border-[#d4d4db] bg-white text-transparent transition peer-checked:border-[#18171d] peer-checked:bg-[#18171d] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#18171d]/20 peer-focus-visible:ring-offset-2">
                                                            <Check
                                                                size={13}
                                                                aria-hidden="true"
                                                            />
                                                        </span>
                                                        <span
                                                            className={`text-[13px] font-semibold ${dayState.enabled
                                                                ? "text-[#18171d]"
                                                                : "text-[#a0a0a8]"
                                                                }`}
                                                        >
                                                            {day}
                                                        </span>
                                                    </label>
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        {dayState.enabled ? (
                                                            <>
                                                                {dayState.slots.map(
                                                                    (slot) => (
                                                                        <div
                                                                            key={
                                                                                slot.id
                                                                            }
                                                                            className="group inline-flex h-8 items-center gap-1 rounded-[8px] border border-[#dcdce1] bg-white pl-3 pr-1.5 text-[12px] font-medium text-[#18171d]"
                                                                        >
                                                                            <span>
                                                                                {formatTimeRange(
                                                                                    slot
                                                                                )}
                                                                            </span>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    handleRemoveSlot(
                                                                                        day,
                                                                                        slot.id
                                                                                    )
                                                                                }
                                                                                aria-label={`Remove ${formatTimeRange(
                                                                                    slot
                                                                                )} from ${day}`}
                                                                                className="flex h-5 w-5 items-center justify-center rounded text-[#a0a0a8] opacity-70 transition hover:bg-[#f4f4f5] hover:text-[#b42318] focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                                                                            >
                                                                                <X
                                                                                    size={
                                                                                        12
                                                                                    }
                                                                                    aria-hidden="true"
                                                                                />
                                                                            </button>
                                                                        </div>
                                                                    )
                                                                )}
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        openSlotEditor(
                                                                            day
                                                                        )
                                                                    }
                                                                    aria-label={`Add time slot on ${day}`}
                                                                    className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#dcdce1] bg-white text-[#33333b] transition hover:border-[#c4c4cb] hover:bg-[#fafafa]"
                                                                >
                                                                    <Plus
                                                                        size={14}
                                                                        aria-hidden="true"
                                                                    />
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <span className="flex h-8 items-center text-[12px] text-[#a0a0a8]">
                                                                Unavailable
                                                            </span>
                                                        )}
                                                    </div>

                                                    {isEditing ? (
                                                        <div className="mt-2.5">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <TimeSelect
                                                                    value={
                                                                        draftSlot.start
                                                                    }
                                                                    onChange={(
                                                                        value
                                                                    ) =>
                                                                        setDraftSlot(
                                                                            (
                                                                                previous
                                                                            ) => ({
                                                                                ...previous,
                                                                                start: value,
                                                                            })
                                                                        )
                                                                    }
                                                                    ariaLabel={`${day} new slot start time`}
                                                                    usedTimes={
                                                                        usedTimes
                                                                    }
                                                                    isDisabled={(
                                                                        time
                                                                    ) =>
                                                                        time >=
                                                                        draftSlot.end
                                                                    }
                                                                    showUsageNote
                                                                />
                                                                <span className="text-[12px] text-[#8a8a92]">
                                                                    –
                                                                </span>
                                                                <TimeSelect
                                                                    value={
                                                                        draftSlot.end
                                                                    }
                                                                    onChange={(
                                                                        value
                                                                    ) =>
                                                                        setDraftSlot(
                                                                            (
                                                                                previous
                                                                            ) => ({
                                                                                ...previous,
                                                                                end: value,
                                                                            })
                                                                        )
                                                                    }
                                                                    ariaLabel={`${day} new slot end time`}
                                                                    usedTimes={
                                                                        usedTimes
                                                                    }
                                                                    isDisabled={(
                                                                        time
                                                                    ) =>
                                                                        time <=
                                                                        draftSlot.start
                                                                    }
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={
                                                                        handleConfirmSlot
                                                                    }
                                                                    aria-label="Save time slot"
                                                                    className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#18171d] text-white transition hover:bg-[#2b2a31]"
                                                                >
                                                                    <Check
                                                                        size={14}
                                                                        aria-hidden="true"
                                                                    />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setEditingDay(
                                                                            null
                                                                        );
                                                                        setSlotError(
                                                                            null
                                                                        );
                                                                    }}
                                                                    aria-label="Cancel adding time slot"
                                                                    className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#f1f1f3] text-[#55555c] transition hover:bg-[#e8e8eb]"
                                                                >
                                                                    <X
                                                                        size={14}
                                                                        aria-hidden="true"
                                                                    />
                                                                </button>
                                                            </div>
                                                            {slotError ? (
                                                                <p
                                                                    role="alert"
                                                                    className="mt-1.5 text-[10px] text-[#b42318]"
                                                                >
                                                                    {slotError}
                                                                </p>
                                                            ) : null}
                                                        </div>
                                                    ) : null}
                                                </div>

                                                <button
                                                    type="button"
                                                    disabled={
                                                        !dayState.enabled ||
                                                        dayState.slots.length === 0
                                                    }
                                                    onClick={() =>
                                                        setCopySourceDay(day)
                                                    }
                                                    className="self-start px-1 py-1.5 text-[11px] font-medium text-[#55555c] transition hover:text-[#18171d] disabled:cursor-not-allowed disabled:text-[#b6b6bd]"
                                                >
                                                    Copy
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-3 flex items-start gap-2.5 rounded-[10px] bg-[#f7f7f8] px-4 py-3 text-[11px] leading-[1.55] text-[#55555c]">
                                <ShieldCheck
                                    size={15}
                                    className="mt-0.5 shrink-0 text-[#6f6f78]"
                                    aria-hidden="true"
                                />
                                <p>
                                    Changes to your hours only apply to new
                                    bookings — calls already booked won&apos;t
                                    change. Every request needs your approval, and
                                    unanswered requests expire after 48h or 2h before
                                    the call.
                                </p>
                            </div>
                        </section>

                        <div className="space-y-5">
                            <section className="rounded-[16px] border border-[#e7e7ea] bg-white p-5 sm:p-6">
                                <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#18171d]">
                                    Unavailable days
                                </h2>
                                <p className="mt-1.5 text-[11px] leading-[1.6] text-[#77777d]">
                                    No one can book you on these days. If your AI
                                    agent is on, it still takes brand calls.
                                </p>

                                <div className="mt-4 space-y-2">
                                    {unavailableRanges.map((range) => {
                                        const badge =
                                            formatDateRangeBadge(range);
                                        return (
                                            <div
                                                key={range.id}
                                                className="flex items-center gap-3 rounded-[10px] bg-[#f5f3ee] px-3 py-2.5"
                                            >
                                                <div className="w-11 shrink-0 text-center leading-tight">
                                                    <p className="text-[9px] font-medium uppercase tracking-wide text-[#77777d]">
                                                        {badge.month}
                                                    </p>
                                                    <p className="text-[13px] font-semibold text-[#18171d]">
                                                        {badge.days}
                                                    </p>
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-[12px] font-semibold text-[#18171d]">
                                                        {range.note}
                                                    </p>
                                                    <p className="text-[10px] text-[#77777d]">
                                                        Unavailable all day
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleRemoveUnavailable(
                                                            range.id
                                                        )
                                                    }
                                                    aria-label={`Remove ${range.note} unavailable days`}
                                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#77777d] transition hover:bg-black/5 hover:text-[#18171d]"
                                                >
                                                    <X
                                                        size={15}
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </div>
                                        );
                                    })}
                                    {unavailableRanges.length === 0 ? (
                                        <p className="rounded-[10px] bg-[#f7f7f8] px-3 py-3 text-[11px] text-[#77777d]">
                                            No unavailable days added.
                                        </p>
                                    ) : null}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setAddUnavailableOpen(true)}
                                    className="mt-3 h-9 w-full rounded-[8px] border border-[#dedee3] bg-white text-[12px] font-semibold text-[#33333b] transition hover:bg-[#fafafa]"
                                >
                                    Add unavailable days
                                </button>
                            </section>

                            <section className="rounded-[16px] border border-[#e7e7ea] bg-white p-5 sm:p-6">
                                <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#18171d]">
                                    Booking rules
                                </h2>
                                <p className="mt-1.5 text-[11px] leading-[1.6] text-[#77777d]">
                                    Recommended settings — most creators keep these.
                                </p>

                                <div className="mt-4 space-y-3.5">
                                    <div className="flex items-center justify-between gap-3">
                                        <label
                                            htmlFor="break-between-calls"
                                            className="text-[12px] font-medium text-[#33333b]"
                                        >
                                            Break between calls
                                        </label>
                                        <div className="relative">
                                            <select
                                                id="break-between-calls"
                                                value={rules.breakMinutes}
                                                onChange={(event) =>
                                                    setRules((previous) => ({
                                                        ...previous,
                                                        breakMinutes: Number(
                                                            event.target.value
                                                        ),
                                                    }))
                                                }
                                                className="h-8 appearance-none rounded-[8px] bg-[#f5f3ee] pl-3 pr-7 text-[11px] font-medium text-[#18171d] outline-none focus-visible:ring-2 focus-visible:ring-[#18171d]/15"
                                            >
                                                <option value={0}>No break</option>
                                                <option value={5}>5 min</option>
                                                <option value={10}>10 min</option>
                                                <option value={15}>15 min</option>
                                                <option value={20}>20 min</option>
                                                <option value={30}>30 min</option>
                                            </select>
                                            <ChevronDown
                                                size={12}
                                                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#55555c]"
                                                aria-hidden="true"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-3">
                                        <label
                                            htmlFor="notice-before-booking"
                                            className="text-[12px] font-medium text-[#33333b]"
                                        >
                                            Notice before a booking
                                        </label>
                                        <div className="relative">
                                            <select
                                                id="notice-before-booking"
                                                value={rules.noticeHours}
                                                onChange={(event) =>
                                                    setRules((previous) => ({
                                                        ...previous,
                                                        noticeHours: Number(
                                                            event.target.value
                                                        ),
                                                    }))
                                                }
                                                className="h-8 appearance-none rounded-[8px] bg-[#f5f3ee] pl-3 pr-7 text-[11px] font-medium text-[#18171d] outline-none focus-visible:ring-2 focus-visible:ring-[#18171d]/15"
                                            >
                                                <option value={1}>1 hour</option>
                                                <option value={2}>2 hours</option>
                                                <option value={6}>6 hours</option>
                                                <option value={12}>12 hours</option>
                                                <option value={24}>24 hours</option>
                                                <option value={48}>48 hours</option>
                                            </select>
                                            <ChevronDown
                                                size={12}
                                                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#55555c]"
                                                aria-hidden="true"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-3">
                                        <label
                                            htmlFor="book-up-to"
                                            className="text-[12px] font-medium text-[#33333b]"
                                        >
                                            Book up to
                                        </label>
                                        <div className="relative">
                                            <select
                                                id="book-up-to"
                                                value={rules.bookAheadDays}
                                                onChange={(event) =>
                                                    setRules((previous) => ({
                                                        ...previous,
                                                        bookAheadDays: Number(
                                                            event.target.value
                                                        ),
                                                    }))
                                                }
                                                className="h-8 appearance-none rounded-[8px] bg-[#f5f3ee] pl-3 pr-7 text-[11px] font-medium text-[#18171d] outline-none focus-visible:ring-2 focus-visible:ring-[#18171d]/15"
                                            >
                                                <option value={7}>
                                                    7 days ahead
                                                </option>
                                                <option value={14}>
                                                    14 days ahead
                                                </option>
                                                <option value={30}>
                                                    30 days ahead
                                                </option>
                                                <option value={60}>
                                                    60 days ahead
                                                </option>
                                                <option value={90}>
                                                    90 days ahead
                                                </option>
                                            </select>
                                            <ChevronDown
                                                size={12}
                                                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#55555c]"
                                                aria-hidden="true"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setRules({ ...RECOMMENDED_BOOKING_RULES })
                                    }
                                    className="mt-4 text-[11px] font-semibold text-[#33333b] underline-offset-2 transition hover:underline"
                                >
                                    Reset to recommended
                                </button>
                            </section>
                        </div>
                    </div>
                ) : (
                    <section className="mt-5 max-w-[760px] rounded-[16px] border border-[#e7e7ea] bg-white p-5 sm:p-7">
                        <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#18171d]">
                            Call pricing
                        </h2>

                        <p className="mt-1.5 text-[12px] leading-[1.6] text-[#77777d]">
                            Set how much you charge for each type of call. These prices
                            will be shown on your booking page.
                        </p>

                        <div className="mt-6 space-y-5">
                            <div className="flex flex-col gap-3 rounded-[12px] border border-[#e7e7ea] p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h3 className="text-[13px] font-semibold text-[#18171d]">
                                        Video call
                                    </h3>
                                    <p className="mt-1 text-[11px] text-[#77777d]">
                                        Your price for a video call.
                                    </p>
                                </div>

                                <label className="flex h-10 items-center rounded-[8px] border border-[#dedee3] px-3 sm:w-[160px]">
                                    <span className="mr-2 text-[13px] text-[#77777d]">
                                        ₹
                                    </span>
                                    <input
                                        type="number"
                                        min="0"
                                        step="50"
                                        value={prices.video}
                                        onChange={(event) =>
                                            setPrices((previous) => ({
                                                ...previous,
                                                video: Math.max(0, Number(event.target.value)),
                                            }))
                                        }
                                        aria-label="Video call price in rupees"
                                        className="w-full bg-transparent text-[13px] font-semibold text-[#18171d] outline-none"
                                    />
                                </label>
                            </div>

                            <div className="flex flex-col gap-3 rounded-[12px] border border-[#e7e7ea] p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h3 className="text-[13px] font-semibold text-[#18171d]">
                                        Voice call
                                    </h3>
                                    <p className="mt-1 text-[11px] text-[#77777d]">
                                        Your price for a voice call.
                                    </p>
                                </div>

                                <label className="flex h-10 items-center rounded-[8px] border border-[#dedee3] px-3 sm:w-[160px]">
                                    <span className="mr-2 text-[13px] text-[#77777d]">
                                        ₹
                                    </span>
                                    <input
                                        type="number"
                                        min="0"
                                        step="50"
                                        value={prices.voice}
                                        onChange={(event) =>
                                            setPrices((previous) => ({
                                                ...previous,
                                                voice: Math.max(0, Number(event.target.value)),
                                            }))
                                        }
                                        aria-label="Voice call price in rupees"
                                        className="w-full bg-transparent text-[13px] font-semibold text-[#18171d] outline-none"
                                    />
                                </label>
                            </div>
                        </div>

                        <p className="mt-5 rounded-[10px] bg-[#f7f7f8] px-4 py-3 text-[11px] leading-[1.6] text-[#55555c]">
                            Changes to your prices apply to new booking requests. Existing
                            booked calls will keep their original prices.
                        </p>
                    </section>
                )}
            </div>

            <div className="fixed bottom-4 right-4 z-20 flex max-w-[calc(100vw-32px)] items-center gap-2 rounded-[14px] border border-[#e4e4e8] bg-white px-2.5 py-2 shadow-[0_8px_28px_rgba(0,0,0,0.12)]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f7f7f8] text-[#33333b]">
                    <Globe size={15} aria-hidden="true" />
                </span>
                <div className="hidden min-w-0 px-1 sm:block">
                    <p className="text-[9px] leading-3 text-[#77777d]">
                        Your booking page
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold leading-4 text-[#18171d]">
                        {BOOKING_PAGE_URL}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => void handleCopyLink()}
                    className="h-8 rounded-[8px] border border-[#dedee3] bg-white px-3 text-[11px] font-semibold text-[#33333b] transition hover:bg-[#f7f7f8]"
                >
                    {copiedLink ? "Copied" : "Copy"}
                </button>
                <button
                    type="button"
                    onClick={openBookingPage}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-[#18171d] px-3 text-[11px] font-semibold text-white transition hover:bg-[#2b2a31]"
                >
                    <ArrowUpRight size={12} aria-hidden="true" />
                    Open
                </button>
            </div>

            {savedToast ? (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed bottom-20 left-1/2 z-[80] flex max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-[12px] bg-[#1c9b62] px-5 py-3 text-[12px] font-medium text-white shadow-[0_12px_30px_rgba(0,0,0,0.2)] sm:bottom-6"
                >
                    <Check size={15} strokeWidth={3} aria-hidden="true" />
                    Availability saved · Your booked calls stay as they are
                </div>
            ) : null}

            {copySourceDay ? (
                <CopyHoursModal
                    sourceDay={copySourceDay}
                    weekly={weekly}
                    onClose={() => setCopySourceDay(null)}
                    onCopy={handleCopyDays}
                />
            ) : null}

            {addUnavailableOpen ? (
                <AddUnavailableDaysModal
                    existingRanges={unavailableRanges}
                    onClose={() => setAddUnavailableOpen(false)}
                    onAdd={handleAddUnavailable}
                />
            ) : null}

            {leaveModalOpen ? (
                <UnsavedChangesModal
                    onClose={() => setLeaveModalOpen(false)}
                    onDiscard={handleDiscardAndLeave}
                    onSaveAndLeave={handleSaveAndLeave}
                />
            ) : null}
        </AppShell>
    );
}
