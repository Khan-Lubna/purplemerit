"use client";

import { useId, useRef, useState } from "react";
import {
    AlertTriangle,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    X,
} from "lucide-react";
import {
    BOOKED_CALLS_FOR_UNAVAILABLE_WARNING,
} from "@/lib/bookings";
import {
    datesInRange,
    formatDateKey,
    formatShortDate,
    parseDateKey,
    type UnavailableRange,
} from "@/lib/availability";
import { useDialogBehavior } from "@/lib/use-dialog";

type AddUnavailableDaysModalProps = {
    existingRanges: UnavailableRange[];
    onClose: () => void;
    onAdd: (range: UnavailableRange) => void;
};

const WEEKDAY_HEADERS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export function AddUnavailableDaysModal({
    existingRanges,
    onClose,
    onAdd,
}: AddUnavailableDaysModalProps) {
    useDialogBehavior(true, onClose);

    const [displayYear, setDisplayYear] = useState(2026);
    const idPrefix = useId();
    const nextRangeId = useRef(0);
    const [displayMonth, setDisplayMonth] = useState(9);
    const [anchor, setAnchor] = useState<string | null>(null);
    const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
    const [note, setNote] = useState("");

    const existingDates = new Set<string>();
    existingRanges.forEach((range) => {
        datesInRange(range.startDate, range.endDate).forEach((date) =>
            existingDates.add(date)
        );
    });

    const firstDay = new Date(displayYear, displayMonth, 1).getDay();
    const startOffset = (firstDay + 6) % 7;
    const daysInMonth = new Date(
        displayYear,
        displayMonth + 1,
        0
    ).getDate();

    const cells: Array<string | null> = [
        ...Array.from({ length: startOffset }, () => null),
        ...Array.from({ length: daysInMonth }, (_, index) =>
            formatDateKey(new Date(displayYear, displayMonth, index + 1))
        ),
    ];

    const monthLabel = new Date(displayYear, displayMonth, 1).toLocaleDateString(
        "en-US",
        { month: "long", year: "numeric" }
    );

    const sortedSelected = [...selectedKeys].sort();
    const selectedSet = new Set(sortedSelected);

    const handleDateClick = (dateKey: string) => {
        if (existingDates.has(dateKey)) return;

        if (!anchor) {
            setAnchor(dateKey);
            setSelectedKeys([dateKey]);
            return;
        }

        const start = anchor <= dateKey ? anchor : dateKey;
        const end = anchor <= dateKey ? dateKey : anchor;
        const nextRange = datesInRange(start, end).filter(
            (date) => !existingDates.has(date)
        );
        setSelectedKeys(nextRange);
        setAnchor(null);
    };

    const changeMonth = (delta: number) => {
        setAnchor(null);
        const next = new Date(displayYear, displayMonth + delta, 1);
        setDisplayYear(next.getFullYear());
        setDisplayMonth(next.getMonth());
    };

    const existingInMonth = existingRanges.find((range) => {
        const start = parseDateKey(range.startDate);
        const end = parseDateKey(range.endDate);
        const monthStart = new Date(displayYear, displayMonth, 1);
        const monthEnd = new Date(displayYear, displayMonth + 1, 0);
        return start <= monthEnd && end >= monthStart;
    });

    const existingMonthNote = (() => {
        if (!existingInMonth) return null;
        const start = parseDateKey(existingInMonth.startDate);
        const end = parseDateKey(existingInMonth.endDate);
        const monthShort = start.toLocaleDateString("en-US", {
            month: "short",
        });
        const sameDay =
            existingInMonth.startDate === existingInMonth.endDate;
        const dayRange = sameDay
            ? String(start.getDate())
            : `${start.getDate()}–${end.getDate()}`;
        return `${monthShort} ${dayRange} is already unavailable${
            existingInMonth.note ? ` (${existingInMonth.note})` : ""
        }`;
    })();

    const selectedSummary = (() => {
        if (sortedSelected.length === 0) {
            return "Select the days you're not available.";
        }
        const first = sortedSelected[0];
        const last = sortedSelected[sortedSelected.length - 1];
        const count = sortedSelected.length;
        if (count === 1) {
            return `${formatShortDate(first)} · 1 day unavailable`;
        }
        return `${formatShortDate(first)} – ${formatShortDate(last)} · ${count} days unavailable`;
    })();

    const affectedCalls = BOOKED_CALLS_FOR_UNAVAILABLE_WARNING.filter(
        (call) => selectedSet.has(call.dateKey)
    );

    const handleAdd = () => {
        if (sortedSelected.length === 0) return;
        nextRangeId.current += 1;
        onAdd({
            id: `unavailable-${idPrefix}-${nextRangeId.current}`,
            startDate: sortedSelected[0],
            endDate: sortedSelected[sortedSelected.length - 1],
            note: note.trim() || "Unavailable",
        });
    };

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
                aria-labelledby="add-unavailable-title"
                className="my-auto w-full max-w-[540px] rounded-[20px] border border-[#e5e5e9] bg-white p-5 shadow-[0_24px_70px_rgba(0,0,0,0.24)] sm:p-6"
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2
                            id="add-unavailable-title"
                            className="text-[20px] font-semibold tracking-[-0.025em] text-[#18171d]"
                        >
                            Add unavailable days
                        </h2>
                        <p className="mt-1 text-[12px] text-[#77777d]">
                            Pick the days you&apos;re not available. No one can
                            book you on these days.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close add unavailable days dialog"
                        className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#77777d] transition hover:bg-[#f4f4f5] hover:text-[#18171d]"
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                </div>

                <div className="mt-4 rounded-[14px] border border-[#e5e5e9] p-3 sm:p-4">
                    <div className="flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => changeMonth(-1)}
                            aria-label="Previous month"
                            className="flex h-8 w-8 items-center justify-center rounded-full text-[#55555c] transition hover:bg-[#f4f4f5]"
                        >
                            <ChevronLeft size={16} aria-hidden="true" />
                        </button>
                        <p className="text-[13px] font-semibold text-[#18171d]">
                            {monthLabel}
                        </p>
                        <button
                            type="button"
                            onClick={() => changeMonth(1)}
                            aria-label="Next month"
                            className="flex h-8 w-8 items-center justify-center rounded-full text-[#55555c] transition hover:bg-[#f4f4f5]"
                        >
                            <ChevronRight size={16} aria-hidden="true" />
                        </button>
                    </div>

                    <div className="mt-3 grid grid-cols-7 text-center text-[10px] font-medium text-[#77777d]">
                        {WEEKDAY_HEADERS.map((day) => (
                            <span key={day} className="py-1.5">
                                {day}
                            </span>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 gap-y-1">
                        {cells.map((dateKey, index) => {
                            if (!dateKey) {
                                return <span key={`empty-${index}`} />;
                            }

                            const date = parseDateKey(dateKey);
                            const dayNumber = date.getDate();
                            const isExisting = existingDates.has(dateKey);
                            const selectedIndex =
                                sortedSelected.indexOf(dateKey);
                            const isSelected = selectedIndex >= 0;
                            const isSingle = sortedSelected.length === 1;
                            const isFirst = selectedIndex === 0;
                            const isLast =
                                selectedIndex === sortedSelected.length - 1;

                            return (
                                <div
                                    key={dateKey}
                                    className="flex justify-center"
                                >
                                    <button
                                        type="button"
                                        disabled={isExisting}
                                        aria-label={`${date.toLocaleDateString(
                                            "en-US",
                                            {
                                                weekday: "long",
                                                month: "long",
                                                day: "numeric",
                                                year: "numeric",
                                            }
                                        )}${
                                            isExisting
                                                ? " (already unavailable)"
                                                : ""
                                        }`}
                                        aria-pressed={
                                            isSelected ? true : undefined
                                        }
                                        onClick={() =>
                                            handleDateClick(dateKey)
                                        }
                                        className={`flex h-9 w-full max-w-[44px] items-center justify-center text-[12px] font-medium transition ${
                                            isExisting
                                                ? "cursor-not-allowed text-[#c6c6cc] line-through decoration-[#d4d4da]"
                                                : isSelected
                                                  ? `${
                                                        isSingle
                                                            ? "rounded-[8px]"
                                                            : isFirst
                                                              ? "rounded-l-[8px]"
                                                              : isLast
                                                                ? "rounded-r-[8px]"
                                                                : ""
                                                    } ${
                                                        isFirst || isLast
                                                            ? "bg-[#18171d] text-white"
                                                            : "bg-[#e9e7e2] text-[#18171d]"
                                                    }`
                                                  : "rounded-[8px] text-[#33333b] hover:bg-[#f2f2f4]"
                                        }`}
                                    >
                                        {dayNumber}
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    {existingMonthNote ? (
                        <p className="mt-3 border-t border-[#ececef] px-1 pt-2.5 text-[10px] text-[#8a8a92]">
                            {existingMonthNote}
                        </p>
                    ) : null}
                </div>

                <div
                    className={`mt-3 flex items-center gap-2 rounded-[10px] px-3 py-2.5 text-[11px] font-medium ${
                        sortedSelected.length > 0
                            ? "bg-[#f4f2ec] text-[#33333b]"
                            : "bg-[#fafafa] text-[#8a8a92]"
                    }`}
                >
                    <CalendarDays
                        size={14}
                        className="shrink-0 text-[#6f6f78]"
                        aria-hidden="true"
                    />
                    <span>{selectedSummary}</span>
                </div>

                <label
                    htmlFor="unavailable-note"
                    className="mt-4 block text-[11px] font-semibold text-[#33333b]"
                >
                    Note for yourself{" "}
                    <span className="font-normal text-[#8a8a92]">
                        (optional)
                    </span>
                </label>
                <input
                    id="unavailable-note"
                    type="text"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="e.g. Goa shoot"
                    maxLength={60}
                    className="mt-1.5 h-10 w-full rounded-[9px] border border-[#dedee3] bg-white px-3.5 text-[12px] text-[#18171d] outline-none transition placeholder:text-[#9a9aa2] focus:border-[#999] focus:ring-2 focus:ring-[#18171d]/10"
                />

                {affectedCalls.length > 0 ? (
                    <div className="mt-3 rounded-[12px] border border-[#f4e3c8] bg-[#fdf6e8] p-3.5 text-[#9a5c14]">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold">
                            <AlertTriangle size={13} aria-hidden="true" />
                            {affectedCalls.length} booked call
                            {affectedCalls.length === 1 ? "" : "s"} fall on{" "}
                            {affectedCalls.length === 1
                                ? "this day"
                                : "these days"}
                        </p>
                        <div className="mt-2 space-y-1.5">
                            {affectedCalls.map((call) => (
                                <div
                                    key={call.id}
                                    className="flex flex-wrap items-baseline gap-x-2 text-[11px]"
                                >
                                    <span className="font-semibold text-[#7d4a11]">
                                        {call.name}
                                    </span>
                                    <span className="text-[#a06a28]">
                                        {call.dateLabel} · {call.timeLabel} ·{" "}
                                        {call.callType}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <p className="mt-2.5 text-[10px] leading-4 text-[#a06a28]">
                            These calls stay booked. If you can&apos;t make one,
                            cancel it from Upcoming — they&apos;ll get your
                            booking link to pick another time.
                        </p>
                    </div>
                ) : null}

                <div className="mt-5 flex items-center justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-9 rounded-[8px] border border-[#dedee3] bg-white px-4 text-[12px] font-semibold text-[#33333b] transition hover:bg-[#f7f7f8]"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={sortedSelected.length === 0}
                        onClick={handleAdd}
                        className="h-9 rounded-[8px] bg-[#18171d] px-4 text-[12px] font-semibold text-white transition hover:bg-[#2b2a31] disabled:cursor-not-allowed disabled:bg-[#e5e5e7] disabled:text-[#a6a6aa]"
                    >
                        Add unavailable days
                    </button>
                </div>
            </div>
        </div>
    );
}
