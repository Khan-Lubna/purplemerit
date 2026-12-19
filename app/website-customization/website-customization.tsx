"use client";

import { useState } from "react";
import { Check, Link2, LockKeyhole, ShoppingBag } from "lucide-react";
import { WebsitePreview } from "./website-preview";

const COLOR_OPTIONS = [
    { name: "Purple", value: "#6236F5" },
    { name: "Charcoal", value: "#000000" },
    { name: "Orange", value: "#FF5A00" },
    { name: "Red", value: "#E52D2D" },
] as const;

const FONT_OPTIONS = [
    {
        name: "Geist",
        family: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
    },
    {
        name: "Figtree",
        family: 'Figtree, "Trebuchet MS", "Segoe UI", ui-sans-serif, system-ui, sans-serif',
    },
    {
        name: "DM Sans",
        family: '"DM Sans", Calibri, "Segoe UI", ui-sans-serif, system-ui, sans-serif',
    },
    {
        name: "Urbanist",
        family: 'Urbanist, Candara, "Trebuchet MS", ui-sans-serif, system-ui, sans-serif',
    },
] as const;

const FEATURE_HIGHLIGHTS = [
    {
        Icon: LockKeyhole,
        text: "Post exclusive content for your subscribers.",
    },
    {
        Icon: ShoppingBag,
        text: "Sell memberships & one-off unlocks.",
    },
    {
        Icon: Link2,
        text: "Replace every other bio link with this one.",
    },
];

type FontName = (typeof FONT_OPTIONS)[number]["name"];

export function WebsiteCustomization() {
    const [selectedColor, setSelectedColor] = useState<string>(
        COLOR_OPTIONS[0].value
    );
    const [selectedFontName, setSelectedFontName] = useState<FontName>(
        FONT_OPTIONS[0].name
    );
    const [actionMessage, setActionMessage] = useState<string | null>(null);

    const selectedFont =
        FONT_OPTIONS.find((font) => font.name === selectedFontName) ??
        FONT_OPTIONS[0];
    const previewFontFamily = selectedFont.family;

    return (
        <main className="min-h-screen w-full bg-white text-[#222]">
            <div className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
                {/* Page heading */}
                <header className="mx-auto max-w-[620px] text-center">
                    <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em] text-[#222] sm:text-[30px]">
                        Here&apos;s your website
                    </h1>
                    <p className="mt-2 text-[13px] leading-5 text-[#77777d] sm:text-sm">
                        Preview and customize the look — you can always change
                        this later.
                    </p>
                </header>

                {/* Preview and customization */}
                <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1.58fr)_minmax(0,1fr)] md:gap-4 lg:grid-cols-[62fr_38fr] lg:gap-6">
                    <div className="min-w-0">
                        <WebsitePreview
                            accent={selectedColor}
                            fontFamily={previewFontFamily}
                        />
                    </div>

                    <div className="min-w-0">
                        <section
                            aria-labelledby="make-it-yours-heading"
                            className="rounded-[16px] border border-[#e8e8e8] bg-white p-5 shadow-[0_4px_14px_rgba(0,0,0,0.06)] sm:p-6 lg:p-5"
                        >
                            <h2
                                id="make-it-yours-heading"
                                className="text-[16px] font-semibold leading-6 text-[#222]"
                            >
                                Make it yours
                            </h2>
                            <p className="mt-1 text-[12px] leading-5 text-[#77777d]">
                                Pick a look for your site. You can change this
                                anytime.
                            </p>

                            {/* Color selection */}
                            <div
                                role="group"
                                aria-labelledby="color-selection-label"
                                className="mt-5"
                            >
                                <p
                                    id="color-selection-label"
                                    className="text-[11px] font-medium text-[#55555c]"
                                >
                                    Color
                                </p>

                                <div className="mt-2.5 flex items-start justify-between gap-1.5">
                                    {COLOR_OPTIONS.map((option) => {
                                        const isSelected =
                                            option.value === selectedColor;

                                        return (
                                            <button
                                                key={option.name}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedColor(option.value)
                                                }
                                                aria-pressed={isSelected}
                                                aria-label={`${option.name} (${option.value})`}
                                                className="group flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-[8px] px-0.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9]"
                                            >
                                                <span
                                                    className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                                                        isSelected
                                                            ? "ring-2 ring-[#33333b] ring-offset-2"
                                                            : "ring-1 ring-[#e5e5e7] ring-offset-1 group-hover:ring-[#cfcfd4]"
                                                    }`}
                                                    style={{
                                                        backgroundColor:
                                                            option.value,
                                                    }}
                                                >
                                                    {isSelected ? (
                                                        <Check
                                                            size={13}
                                                            strokeWidth={3}
                                                            className="text-white"
                                                            aria-hidden="true"
                                                        />
                                                    ) : null}
                                                </span>

                                                <span
                                                    className={`truncate text-[10px] leading-3 ${
                                                        isSelected
                                                            ? "font-semibold text-[#33333b]"
                                                            : "text-[#77777d]"
                                                    }`}
                                                >
                                                    {option.name}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Font selection */}
                            <div
                                role="group"
                                aria-labelledby="font-selection-label"
                                className="mt-5"
                            >
                                <p
                                    id="font-selection-label"
                                    className="text-[11px] font-medium text-[#55555c]"
                                >
                                    Font
                                </p>

                                <div className="mt-2 space-y-2">
                                    {FONT_OPTIONS.map((font) => {
                                        const isSelected =
                                            font.name === selectedFontName;

                                        return (
                                            <button
                                                key={font.name}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedFontName(font.name)
                                                }
                                                aria-pressed={isSelected}
                                                className={`flex w-full items-center justify-between gap-2 rounded-[8px] border px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9] ${
                                                    isSelected
                                                        ? "border-[#33333b] bg-white"
                                                        : "border-[#e5e5e7] bg-white hover:border-[#cfcfd4]"
                                                }`}
                                            >
                                                <span className="flex min-w-0 items-center gap-2.5">
                                                    <span
                                                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] bg-[#f4f4f5] text-[12px] font-medium text-[#33333b]"
                                                        style={{
                                                            fontFamily:
                                                                font.family,
                                                        }}
                                                        aria-hidden="true"
                                                    >
                                                        Aa
                                                    </span>

                                                    <span className="truncate text-[12px] font-medium text-[#33333b]">
                                                        {font.name}
                                                    </span>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </section>

                        {/* Feature highlights */}
                        <section className="mt-5 rounded-[16px] border border-[#e8e8e8] bg-white p-5 shadow-[0_4px_14px_rgba(0,0,0,0.06)]">
                            <div className="space-y-3.5">
                                {FEATURE_HIGHLIGHTS.map(
                                    ({ Icon, text }) => (
                                        <div
                                            key={text}
                                            className="flex items-start gap-3"
                                        >
                                            <Icon
                                                size={14}
                                                className="mt-0.5 shrink-0 text-[#33333b]"
                                                aria-hidden="true"
                                            />
                                            <p className="text-[12px] leading-4 text-[#55555c]">
                                                {text}
                                            </p>
                                        </div>
                                    )
                                )}
                            </div>
                        </section>
                    </div>
                </div>

                {/* Bottom actions */}
                <div className="mt-6 flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
                    <button
                        type="button"
                        onClick={() =>
                            setActionMessage(
                                "Website creation isn't connected yet. Your color and font choices are kept on this screen only."
                            )
                        }
                        style={{ backgroundColor: selectedColor }}
                        className="h-10 rounded-[8px] px-5 text-[13px] font-medium text-white shadow-sm transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#999] focus-visible:ring-offset-2"
                    >
                        Complete Building the Website
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            setActionMessage(
                                "Dashboard navigation isn't available yet. No website was created and your customization choices are still here."
                            )
                        }
                        className="h-10 rounded-[8px] border border-[#dedede] bg-white px-5 text-[13px] font-medium text-[#33333b] transition hover:bg-[#f8f8f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#999] focus-visible:ring-offset-2"
                    >
                        Skip to Dashboard
                    </button>
                </div>

                {actionMessage ? (
                    <p
                        role="status"
                        aria-live="polite"
                        className="mt-3 max-w-[640px] text-[11px] leading-4 text-[#77777d]"
                    >
                        {actionMessage}
                    </p>
                ) : null}
            </div>
        </main>
    );
}
