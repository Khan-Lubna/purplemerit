"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { formatTime, TIME_OPTIONS } from "@/lib/availability";

type TimeSelectProps = {
    value: number;
    onChange: (value: number) => void;
    ariaLabel: string;
    usedTimes?: Set<number>;
    isDisabled?: (value: number) => boolean;
    disabledHint?: (value: number) => string | null;
    showUsageNote?: boolean;
};

export function TimeSelect({
    value,
    onChange,
    ariaLabel,
    usedTimes,
    isDisabled,
    disabledHint,
    showUsageNote = false,
}: TimeSelectProps) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const selectedOptionRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) return;

        if (menuRef.current && selectedOptionRef.current) {
            menuRef.current.scrollTop = Math.max(
                0,
                selectedOptionRef.current.offsetTop - 80
            );
        }

        const handlePointerDown = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handlePointerDown);
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                onClick={() => setOpen((current) => !current)}
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={open}
                className="flex h-8 min-w-[96px] items-center justify-between gap-2 rounded-[8px] border border-[#dcdce1] bg-white px-3 text-[12px] font-medium text-[#18171d] outline-none transition hover:border-[#c4c4cb] focus-visible:border-[#999] focus-visible:ring-2 focus-visible:ring-[#18171d]/10"
            >
                <span>{formatTime(value)}</span>
                <ChevronDown
                    size={13}
                    className="text-[#77777d]"
                    aria-hidden="true"
                />
            </button>

            {open ? (
                <div
                    ref={menuRef}
                    role="listbox"
                    aria-label={ariaLabel}
                    className="absolute left-0 top-full z-50 mt-1 max-h-[260px] w-[180px] overflow-y-auto rounded-[10px] border border-[#e3e3e7] bg-white py-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.14)]"
                >
                    {TIME_OPTIONS.map((time) => {
                        const disabled =
                            Boolean(isDisabled?.(time)) ||
                            Boolean(usedTimes?.has(time));
                        const selected = time === value;
                        const hint = disabled
                            ? disabledHint?.(time) ??
                              (usedTimes?.has(time) ? "In use" : null)
                            : null;

                        return (
                            <button
                                key={time}
                                ref={selected ? selectedOptionRef : undefined}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                aria-disabled={disabled || undefined}
                                disabled={disabled}
                                onClick={() => {
                                    onChange(time);
                                    setOpen(false);
                                }}
                                className={`flex h-8 w-full items-center justify-between gap-2 px-3 text-left text-[12px] transition ${
                                    selected
                                        ? "bg-[#f3f1eb] font-semibold text-[#18171d]"
                                        : disabled
                                          ? "cursor-not-allowed text-[#b6b6bd]"
                                          : "text-[#33333b] hover:bg-[#f6f6f7]"
                                }`}
                            >
                                <span>{formatTime(time)}</span>
                                {selected ? (
                                    <Check
                                        size={13}
                                        className="shrink-0 text-[#18171d]"
                                        aria-hidden="true"
                                    />
                                ) : hint ? (
                                    <span className="shrink-0 text-[10px] text-[#b6b6bd]">
                                        {hint}
                                    </span>
                                ) : null}
                            </button>
                        );
                    })}
                    {showUsageNote ? (
                        <p className="mt-1 border-t border-[#ececef] px-3 pb-1 pt-2 text-[10px] leading-4 text-[#8a8a92]">
                            Times already in your hours are greyed out.
                        </p>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
}
