"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import {
    DAY_NAMES,
    formatSlotsSummary,
    slotsMatch,
    type DayName,
    type WeeklyAvailability,
} from "@/lib/availability";
import { useDialogBehavior } from "@/lib/use-dialog";

type CopyHoursModalProps = {
    sourceDay: DayName;
    weekly: WeeklyAvailability;
    onClose: () => void;
    onCopy: (days: DayName[]) => void;
};

function shortDay(day: DayName): string {
    return day.slice(0, 3);
}

function describeSameDays(days: DayName[]): string {
    const labels = days.map(shortDay);
    if (labels.length === 1) return labels[0];
    if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
    return `${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}`;
}

export function CopyHoursModal({
    sourceDay,
    weekly,
    onClose,
    onCopy,
}: CopyHoursModalProps) {
    useDialogBehavior(true, onClose);

    const sourceSlots = weekly[sourceDay].slots;
    const otherDays = DAY_NAMES.filter((day) => day !== sourceDay);
    const sameDays = otherDays.filter(
        (day) =>
            weekly[day].enabled && slotsMatch(weekly[day].slots, sourceSlots)
    );
    const isSameHours = new Set(sameDays);

    const [selected, setSelected] = useState<Set<DayName>>(() => {
        const next = new Set<DayName>();
        otherDays.forEach((day) => {
            const originalDayIndex = DAY_NAMES.indexOf(day);
            const isWeekday = originalDayIndex >= 1 && originalDayIndex <= 4;
            if (
                isWeekday &&
                weekly[day].enabled &&
                !isSameHours.has(day)
            ) {
                next.add(day);
            }
        });
        return next;
    });

    const toggleDay = (day: DayName) => {
        if (isSameHours.has(day)) return;
        setSelected((previous) => {
            const next = new Set(previous);
            if (next.has(day)) {
                next.delete(day);
            } else {
                next.add(day);
            }
            return next;
        });
    };

    const selectedDays = DAY_NAMES.filter((day) => selected.has(day));
    const count = selectedDays.length;

    return (
        <div
            className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/15 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="copy-hours-title"
                className="w-full max-w-[362px] rounded-[16px] border border-[#e5e5e9] bg-white p-5 shadow-[0_22px_60px_rgba(0,0,0,0.2)]"
            >
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h2
                            id="copy-hours-title"
                            className="text-[16px] font-semibold tracking-[-0.02em] text-[#18171d]"
                        >
                            Copy {sourceDay}&apos;s hours to
                        </h2>
                        <p className="mt-1 text-[11px] text-[#77777d]">
                            {formatSlotsSummary(sourceSlots)}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close copy hours dialog"
                        className="-mr-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#77777d] transition hover:bg-[#f4f4f5] hover:text-[#18171d]"
                    >
                        <X size={15} aria-hidden="true" />
                    </button>
                </div>

                {sameDays.length > 0 ? (
                    <p className="mt-4 rounded-[8px] bg-[#f4f2ec] px-3 py-2.5 text-[11px] leading-4 text-[#55555c]">
                        {describeSameDays(sameDays)} already have these hours —
                        nothing to copy there.
                    </p>
                ) : null}

                <div className="mt-3 space-y-0.5">
                    {otherDays.map((day) => {
                        const same = isSameHours.has(day);
                        const checked = same || selected.has(day);
                        const targetDisabled = !weekly[day].enabled;

                        if (same) {
                            return (
                                <div
                                    key={day}
                                    className="flex h-9 items-center gap-2.5 rounded-[8px] px-1"
                                >
                                    <span className="flex h-5 w-5 items-center justify-center rounded-[5px] bg-[#dedee3] text-[#8a8a92]">
                                        <Check
                                            size={13}
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="flex-1 text-[12px] text-[#a0a0a8] line-through">
                                        {day}
                                    </span>
                                    <span className="text-[10px] text-[#a0a0a8]">
                                        Same hours
                                    </span>
                                </div>
                            );
                        }

                        return (
                            <button
                                key={day}
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                aria-label={`${day}${targetDisabled ? " (turns it on)" : ""}`}
                                onClick={() => toggleDay(day)}
                                className="flex h-9 w-full items-center gap-2.5 rounded-[8px] px-1 text-left transition hover:bg-[#f7f7f8]"
                            >
                                <span
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition ${
                                        checked
                                            ? "border-[#18171d] bg-[#18171d] text-white"
                                            : "border-[#cfcfd6] bg-white text-transparent"
                                    }`}
                                >
                                    <Check
                                        size={13}
                                        aria-hidden="true"
                                    />
                                </span>
                                <span className="flex-1 text-[12px] font-medium text-[#33333b]">
                                    {day}
                                </span>
                                {targetDisabled ? (
                                    <span className="text-[10px] text-[#8a8a92]">
                                        Turns it on
                                    </span>
                                ) : null}
                            </button>
                        );
                    })}
                </div>

                <p className="mt-2 px-1 text-[10px] leading-4 text-[#8a8a92]">
                    Replaces the hours on the days you pick.
                </p>

                <div className="mt-4 flex items-center justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-9 rounded-[8px] border border-[#dedee3] bg-white px-4 text-[12px] font-semibold text-[#33333b] transition hover:bg-[#f7f7f8]"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={count === 0}
                        onClick={() => onCopy(selectedDays)}
                        className="h-9 rounded-[8px] bg-[#18171d] px-4 text-[12px] font-semibold text-white transition hover:bg-[#2b2a31] disabled:cursor-not-allowed disabled:bg-[#e5e5e7] disabled:text-[#a6a6aa]"
                    >
                        Copy to {count} day{count === 1 ? "" : "s"}
                    </button>
                </div>
            </div>
        </div>
    );
}
