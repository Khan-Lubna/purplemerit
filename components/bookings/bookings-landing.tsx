import Link from "next/link";
import {
    ArrowUpRight,
    CalendarDays,
    FileText,
    Sparkles,
    TrendingUp,
} from "lucide-react";
import { AppShell } from "@/components/shared/app-shell";

export function BookingsLanding() {
    return (
        <AppShell active="bookings" bookingsHref="/bookings">
            <div className="mx-auto w-full max-w-[1180px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
                <header>
                    <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.03em] text-[#18171d] sm:text-[34px]">
                        Bookings
                    </h1>
                    <p className="mt-1.5 text-[13px] text-[#6f6f78]">
                        Get booked for 1:1 calls by fans and brands.
                    </p>
                </header>

                <section className="relative mt-6 overflow-hidden rounded-[20px] bg-[#18171d] text-white">
                    <div className="pointer-events-none absolute -right-28 top-1/2 h-[560px] w-[560px] -translate-y-1/2 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute -right-12 top-1/2 h-[390px] w-[390px] -translate-y-1/2 rounded-full border border-white/10" />
                    <div className="pointer-events-none absolute right-12 top-1/2 h-[220px] w-[220px] -translate-y-1/2 rounded-full border border-white/10" />

                    <div className="relative grid gap-8 px-6 py-8 sm:px-9 sm:py-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)] lg:items-center lg:gap-6 lg:px-12 lg:py-12">
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/55">
                                Bookings · 1:1 calls
                            </p>
                            <h2 className="mt-4 max-w-[590px] text-[32px] font-semibold leading-[1.12] tracking-[-0.035em] text-white sm:text-[42px] lg:text-[46px]">
                                Get paid for your time,
                                <br />
                                and let brands come to you
                            </h2>
                            <p className="mt-4 max-w-[545px] text-[14px] leading-[1.65] text-white/70 sm:text-[15px]">
                                Fans book paid video or voice calls with you.
                                Brands book calls to talk collabs. You set the
                                hours and prices — and approve every request.
                            </p>

                            <Link
                                href="/bookings/availability"
                                className="mt-7 inline-flex h-[48px] items-center gap-2 rounded-[10px] bg-white px-6 text-[14px] font-semibold text-[#18171d] transition hover:bg-[#f1f1f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#18171d]"
                            >
                                Set up bookings
                                <ArrowUpRight size={16} aria-hidden="true" />
                            </Link>
                            <p className="mt-4 text-[11px] text-white/45">
                                Takes about 3 minutes. Nothing goes live until
                                you share your link.
                            </p>
                        </div>

                        <div
                            className="relative mx-auto w-full max-w-[340px] py-4 lg:mx-0 lg:ml-auto"
                            aria-hidden="true"
                        >
                            <div className="rounded-[16px] bg-white p-3.5 text-[#18171d] shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
                                <div className="flex items-start gap-2.5">
                                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f1f1f3] text-[10px] font-semibold">
                                        P
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-[13px] font-semibold">
                                            Priya Sharma
                                        </p>
                                        <p className="mt-0.5 truncate text-[10px] text-[#77777d]">
                                            Video · 30 min · Thu 4:00 PM
                                        </p>
                                    </div>
                                    <span className="shrink-0 text-[13px] font-semibold">
                                        ₹1,500
                                    </span>
                                </div>
                                <div className="mt-3 grid grid-cols-2 gap-2">
                                    <span className="flex h-8 items-center justify-center rounded-[8px] border border-[#e1e1e5] text-[11px] font-semibold">
                                        Decline
                                    </span>
                                    <span className="flex h-8 items-center justify-center rounded-[8px] bg-[#18171d] text-[11px] font-semibold text-white">
                                        Accept
                                    </span>
                                </div>
                            </div>

                            <div className="absolute -bottom-3 right-0 flex items-center gap-1.5 rounded-full border border-white/15 bg-white px-3 py-1.5 text-[10px] font-semibold text-[#18171d] shadow-lg sm:-right-4">
                                <Sparkles size={11} aria-hidden="true" />
                                Nike wants a collab call
                            </div>
                        </div>
                    </div>
                </section>

                <section className="mt-6 overflow-hidden rounded-[16px] border border-[#e7e7ea] bg-white">
                    <div className="flex flex-col gap-2 border-b border-[#ececef] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#77777d]">
                            Get started · 2 steps + 2 optional
                        </p>
                        <div className="flex items-center gap-2.5 text-[10px] text-[#77777d]">
                            <span className="flex gap-1" aria-hidden="true">
                                <span className="h-1 w-6 rounded-full bg-[#d8d8dd]" />
                                <span className="h-1 w-6 rounded-full bg-[#d8d8dd]" />
                            </span>
                            0 of 2 done
                        </div>
                    </div>

                    <div className="grid divide-y divide-[#ececef] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                        <div className="p-5 sm:p-7">
                            <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#f4f4f5] text-[11px] font-semibold text-[#55555c]">
                                1
                            </span>
                            <div className="mt-4 flex items-center gap-2">
                                <CalendarDays
                                    size={16}
                                    className="text-[#6d28d9]"
                                    aria-hidden="true"
                                />
                                <h3 className="text-[18px] font-semibold tracking-[-0.02em]">
                                    Set your hours &amp; prices
                                </h3>
                            </div>
                            <p className="mt-2 max-w-[430px] text-[12px] leading-5 text-[#77777d]">
                                Pick when people can book you and what each call
                                costs — all on one page.
                            </p>
                            <Link
                                href="/bookings/availability"
                                className="mt-5 inline-flex h-9 items-center gap-2 rounded-[8px] bg-[#18171d] px-4 text-[12px] font-semibold text-white transition hover:bg-[#2b2a31] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18171d]/40 focus-visible:ring-offset-2"
                            >
                                <CalendarDays size={14} aria-hidden="true" />
                                Set hours &amp; prices
                            </Link>
                        </div>

                        <div className="bg-[#fdfdfd] p-5 sm:p-7">
                            <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#f4f4f5] text-[11px] font-semibold text-[#55555c]">
                                2
                            </span>
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                <Sparkles
                                    size={16}
                                    className="text-[#6d28d9]"
                                    aria-hidden="true"
                                />
                                <h3 className="text-[18px] font-semibold tracking-[-0.02em]">
                                    Let AI take brand calls
                                </h3>
                                <span className="text-[10px] font-medium text-[#77777d]">
                                    Optional
                                </span>
                            </div>
                            <p className="mt-2 max-w-[430px] text-[12px] leading-5 text-[#77777d]">
                                Your AI agent talks in your voice, finds out
                                budget and timeline, and sends you a summary.
                            </p>
                        </div>
                    </div>
                </section>

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-[#8a8a92]">
                    <span className="inline-flex items-center gap-1.5">
                        <TrendingUp size={13} aria-hidden="true" />
                        Fans book paid video or voice calls
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <FileText size={13} aria-hidden="true" />
                        You approve every request
                    </span>
                </div>
            </div>
        </AppShell>
    );
}
