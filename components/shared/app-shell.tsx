"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import {
    BarChart3,
    CalendarDays,
    ChevronRight,
    ChevronsUpDown,
    GraduationCap,
    Handshake,
    Home,
    Menu,
    MessageCircle,
    Sparkles,
    Wallet,
    X,
    Zap,
} from "lucide-react";
import { CallNotificationDemo } from "@/components/bookings/call-notification-demo";

type AppShellProps = {
    children: React.ReactNode;
    active?: "bookings" | "home";
    bookingsHref?: string;
    beforeNavigate?: (href: string) => boolean;
};

type NavItem = {
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
    href?: string;
    badge?: number;
};

const OVERVIEW_ITEMS: NavItem[] = [
    { label: "Home", icon: Home, href: "/" },
    { label: "Bookings", icon: CalendarDays, href: "/bookings" },
    { label: "Messages", icon: MessageCircle },
    { label: "Analytics", icon: BarChart3 },
];

const MAIN_ITEMS: NavItem[] = [
    { label: "Brands & Work", icon: Handshake, badge: 3 },
    { label: "DM Automation", icon: Zap },
    { label: "Scheduling Posts", icon: Sparkles },
];

const MORE_ITEMS: NavItem[] = [
    { label: "Wallet & Earnings", icon: Wallet },
    { label: "Learn & Earn", icon: GraduationCap },
];

export function AppShell({
    children,
    active = "bookings",
    bookingsHref = "/bookings",
    beforeNavigate,
}: AppShellProps) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const noticeTimer = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (noticeTimer.current) {
                window.clearTimeout(noticeTimer.current);
            }
        };
    }, []);

    const showNotice = (message: string) => {
        setNotice(message);
        if (noticeTimer.current) {
            window.clearTimeout(noticeTimer.current);
        }
        noticeTimer.current = window.setTimeout(() => {
            setNotice(null);
        }, 2800);
    };

    const handleLinkClick = (
        event: MouseEvent<HTMLAnchorElement>,
        href: string
    ) => {
        setMobileOpen(false);
        if (beforeNavigate && beforeNavigate(href)) {
            event.preventDefault();
        }
    };

    const getHref = (item: NavItem) => {
        if (item.label === "Bookings") return bookingsHref;
        return item.href;
    };

    const isActive = (item: NavItem) => {
        if (item.label === "Bookings") return active === "bookings";
        if (item.label === "Home") return active === "home";
        return false;
    };

    return (
        <div
            className="min-h-screen bg-white text-[#18171d]"
            style={{
                fontFamily:
                    "var(--font-geist-sans), Arial, Helvetica, sans-serif",
            }}
        >
            {/* Mobile top bar */}
            <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#ececef] bg-white/95 px-4 backdrop-blur lg:hidden">
                <Link
                    href={bookingsHref}
                    className="flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.01em]"
                    onClick={(event) =>
                        handleLinkClick(event, bookingsHref)
                    }
                >
                    <span className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-[#18171d]" />
                    Creators.app
                </Link>

                <button
                    type="button"
                    onClick={() => setMobileOpen(true)}
                    aria-label="Open navigation menu"
                    aria-expanded={mobileOpen}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e6e6e9] text-[#33333b] transition hover:bg-[#f6f6f7]"
                >
                    <Menu size={18} aria-hidden="true" />
                </button>
            </header>

            {mobileOpen ? (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <button
                        type="button"
                        aria-label="Close navigation menu"
                        className="absolute inset-0 bg-black/35 backdrop-blur-[1px]"
                        onClick={() => setMobileOpen(false)}
                    />
                    <div className="relative z-10 h-full w-[280px] max-w-[86vw] overflow-y-auto border-r border-[#ececef] bg-[#f7f7f8] shadow-2xl">
                        <div className="flex items-center justify-end px-4 pt-4">
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                aria-label="Close navigation menu"
                                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#55555c] shadow-sm"
                            >
                                <X size={16} aria-hidden="true" />
                            </button>
                        </div>
                        <SidebarContent
                            active={active}
                            bookingsHref={bookingsHref}
                            getHref={getHref}
                            isActive={isActive}
                            onLinkClick={handleLinkClick}
                            onPlaceholderClick={(label) => {
                                setMobileOpen(false);
                                showNotice(
                                    `${label} isn't part of this prototype yet.`
                                );
                            }}
                            onProfileClick={() => {
                                setMobileOpen(false);
                                showNotice(
                                    "Account switching isn't available in this prototype."
                                );
                            }}
                        />
                    </div>
                </div>
            ) : null}

            <div className="flex min-h-screen">
                <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 flex-col border-r border-[#ececef] bg-[#f7f7f8] lg:flex">
                    <SidebarContent
                        active={active}
                        bookingsHref={bookingsHref}
                        getHref={getHref}
                        isActive={isActive}
                        onLinkClick={handleLinkClick}
                        onPlaceholderClick={(label) =>
                            showNotice(
                                `${label} isn't part of this prototype yet.`
                            )
                        }
                        onProfileClick={() =>
                            showNotice(
                                "Account switching isn't available in this prototype."
                            )
                        }
                    />
                </aside>

                <main className="min-w-0 flex-1 bg-white">{children}</main>
            </div>

            {notice ? (
                <div
                    role="status"
                    className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-lg bg-[#18171d] px-4 py-2.5 text-[12px] font-medium text-white shadow-xl"
                >
                    {notice}
                </div>
            ) : null}

            <CallNotificationDemo />
        </div>
    );
}

type SidebarContentProps = {
    active: "bookings" | "home";
    bookingsHref: string;
    getHref: (item: NavItem) => string | undefined;
    isActive: (item: NavItem) => boolean;
    onLinkClick: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
    onPlaceholderClick: (label: string) => void;
    onProfileClick: () => void;
};

function SidebarContent({
    active,
    bookingsHref,
    getHref,
    isActive,
    onLinkClick,
    onPlaceholderClick,
    onProfileClick,
}: SidebarContentProps) {
    const renderNavItem = (item: NavItem) => {
        const Icon = item.icon;
        const href = getHref(item);
        const itemActive = isActive(item);
        const className = `flex h-10 w-full items-center gap-3 rounded-[10px] px-3 text-left text-[13px] transition ${itemActive
                ? "border border-[#e6e6e9] bg-white font-semibold text-[#18171d] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                : "font-medium text-[#55555c] hover:bg-white/70 hover:text-[#18171d]"
            }`;

        const content = (
            <>
                <Icon
                    size={16}
                    className={
                        itemActive ? "text-[#18171d]" : "text-[#71717a]"
                    }
                />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.badge ? (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#ef4444] px-1.5 text-[10px] font-semibold text-white">
                        {item.badge}
                    </span>
                ) : null}
            </>
        );

        if (href) {
            return (
                <Link
                    key={item.label}
                    href={href}
                    aria-current={itemActive ? "page" : undefined}
                    className={className}
                    onClick={(event) => onLinkClick(event, href)}
                >
                    {content}
                </Link>
            );
        }

        return (
            <button
                key={item.label}
                type="button"
                className={className}
                onClick={() => onPlaceholderClick(item.label)}
            >
                {content}
            </button>
        );
    };

    return (
        <div className="flex h-full min-h-0 flex-col px-5 pb-5 pt-6">
            <Link
                href={bookingsHref}
                className="flex items-center gap-2.5 px-1 text-[15px] font-semibold tracking-[-0.01em] text-[#18171d]"
                onClick={(event) => onLinkClick(event, bookingsHref)}
            >
                <span className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-[#18171d]" />
                Creators.app
            </Link>

            <div className="mt-7">
                <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a8a92]">
                    Your website
                </p>
                <Link
                    href="/website-customization"
                    className="mt-2 flex h-[56px] items-center gap-3 rounded-[12px] border border-[#e4e4e8] bg-white px-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:border-[#d5d5da]"
                >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#18171d] text-[11px] font-semibold text-white">
                        AK
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-[#33333b]">
                        creators.app/aanya
                    </span>
                    <ChevronRight
                        size={15}
                        className="text-[#55555c]"
                        aria-hidden="true"
                    />
                </Link>
            </div>

            <nav className="mt-6 flex-1 space-y-6 overflow-y-auto pr-0.5">
                <div>
                    <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a8a92]">
                        Overview
                    </p>
                    <div className="mt-2 space-y-1">
                        {OVERVIEW_ITEMS.map(renderNavItem)}
                    </div>
                </div>

                <div>
                    <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a8a92]">
                        Main
                    </p>
                    <div className="mt-2 space-y-1">
                        {MAIN_ITEMS.map(renderNavItem)}
                    </div>
                </div>

                <div>
                    <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a8a92]">
                        More
                    </p>
                    <div className="mt-2 space-y-1">
                        {MORE_ITEMS.map(renderNavItem)}
                    </div>
                </div>
            </nav>

            <button
                type="button"
                onClick={onProfileClick}
                className="mt-4 flex w-full items-center gap-3 rounded-[12px] border border-[#e4e4e8] bg-white px-3 py-2.5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:border-[#d5d5da]"
                aria-label={`Account menu for Karina Dang, ${active === "home" ? "Home" : "Bookings"
                    }`}
            >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#18171d] text-[11px] font-semibold text-white">
                    KD
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-semibold text-[#18171d]">
                        Karina Dang
                    </span>
                    <span className="block truncate text-[10px] text-[#77777d]">
                        karinadang.design@gmail.com
                    </span>
                </span>
                <ChevronsUpDown
                    size={15}
                    className="shrink-0 text-[#55555c]"
                    aria-hidden="true"
                />
            </button>
        </div>
    );
}
