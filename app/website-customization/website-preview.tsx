import Image from "next/image";
import {
    Bell,
    Compass,
    MessageCircle,
    Share,
    Sparkles,
} from "lucide-react";

type WebsitePreviewProps = {
    accent: string;
    fontFamily: string;
};

const HIGHLIGHTS = [
    { label: "Studio", Icon: Sparkles },
    { label: "Travel", Icon: Compass },
    { label: "Q&A", Icon: MessageCircle },
];

const SUBSCRIPTIONS = [
    {
        name: "Community",
        price: "$9",
        period: "/mo",
        description: "Weekly posts & behind-the-scenes",
        billing: "Billed monthly",
    },
    {
        name: "Inner Circle",
        price: "$29",
        period: "/mo",
        description: "Exclusive videos & live Q&As",
        billing: "Billed monthly",
    },
];

export function WebsitePreview({ accent, fontFamily }: WebsitePreviewProps) {
    const accentSoft = `${accent}14`;
    const accentBorder = `${accent}33`;

    return (
        <div
            className="overflow-hidden rounded-[12px] border border-[#e4e4e7] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.08)] min-[1180px]:flex min-[1180px]:min-h-[520px] min-[1180px]:flex-col"
            aria-label="Preview of Maya Chen's creator website"
            role="img"
        >
            {/* Browser header */}
            <div className="flex h-8 items-center gap-2 border-b border-[#e7e7e9] bg-[#f4f4f5] px-3">
                <div className="flex shrink-0 gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-[#d5d5d9]" />
                    <span className="h-2 w-2 rounded-full bg-[#d5d5d9]" />
                    <span className="h-2 w-2 rounded-full bg-[#d5d5d9]" />
                </div>

                <div className="flex h-[17px] min-w-0 items-center rounded-full border border-[#e5e5e7] bg-white px-2.5">
                    <span className="truncate text-[8px] text-[#77777d]">
                        creators.app/aanya
                    </span>
                </div>
            </div>

            {/* Website content */}
            <div style={{ fontFamily }} className="bg-white text-[#222] min-[1180px]:flex min-[1180px]:flex-1 min-[1180px]:flex-col">
                {/* Website navigation */}
                <div className="flex h-9 items-center justify-between gap-2 border-b border-[#eeeeef] px-3">
                    <nav className="flex h-full min-w-0 items-center gap-3 text-[8px] font-medium text-[#777]">
                        <span className="relative flex h-full items-center font-semibold text-[#222]">
                            Home
                            <span
                                className="absolute inset-x-0 bottom-0 h-[1.5px] rounded-full"
                                style={{ backgroundColor: accent }}
                                aria-hidden="true"
                            />
                        </span>
                        <span className="flex h-full items-center">
                            Exclusive
                        </span>
                    </nav>

                    <div className="flex shrink-0 items-center gap-2">
                        <span className="text-[8px] font-medium text-[#555]">
                            Log In
                        </span>
                        <span
                            style={{ backgroundColor: accent }}
                            className="rounded-full px-2 py-[3px] text-[8px] font-medium text-white"
                        >
                            Join
                        </span>
                        <span className="flex h-4 w-4 items-center justify-center text-[#888]">
                            <Share size={10} strokeWidth={1.8} aria-hidden="true" />
                        </span>
                    </div>
                </div>

                {/* Creator website */}
                <div className="px-3 py-3 min-[1180px]:flex min-[1180px]:flex-1 min-[1180px]:flex-col">
                    <div className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-[minmax(0,1fr)_140px] min-[1180px]:flex-1 min-[1180px]:auto-rows-fr min-[1180px]:grid-cols-[196px_minmax(0,1fr)_152px]">
                        {/* Creator profile */}
                        <section className="min-w-0 min-[520px]:col-span-2 min-[1180px]:col-span-1 min-[1180px]:border-r min-[1180px]:border-[#efeff1] min-[1180px]:pr-3">
                            <div className="relative">
                                <div className="relative h-[104px] w-full overflow-hidden rounded-[7px] bg-[#e9e4de] min-[520px]:h-[120px] min-[1180px]:h-[190px] min-[1180px]:rounded-[8px]">
                                    <Image
                                        src="/website-preview/maya-cover.jpg"
                                        alt=""
                                        fill
                                        sizes="(max-width: 520px) 90vw, (max-width: 1180px) 50vw, 184px"
                                        className="object-cover object-[43%_45%]"
                                    />
                                    <span
                                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent"
                                        aria-hidden="true"
                                    />
                                </div>

                                <div className="absolute -bottom-[18px] left-2.5 h-11 w-11 overflow-hidden rounded-full border-2 border-white bg-[#e5e3ec] shadow-[0_2px_8px_rgba(0,0,0,0.18)]">
                                    <Image
                                        src="/website-preview/maya-profile.jpg"
                                        alt="Maya Chen"
                                        fill
                                        sizes="44px"
                                        className="object-cover object-center"
                                    />
                                </div>
                            </div>

                            <div className="mt-5">
                                <p className="text-[12px] font-semibold leading-tight">
                                    Maya Chen
                                </p>
                                <p className="mt-1.5 text-[7.5px] leading-[1.45] text-[#777]">
                                    Digital creator sharing slow living, studio
                                    days &amp; everyday inspiration.
                                </p>

                                <div className="mt-3 flex flex-wrap items-center gap-1">
                                    <span className="rounded-full border border-[#dedede] bg-white px-2 py-[4px] text-[7px] font-medium text-[#444]">
                                        Send Enquiry
                                    </span>
                                    <span
                                        style={{ backgroundColor: accent }}
                                        className="rounded-full px-2 py-[4px] text-[7px] font-medium text-white"
                                    >
                                        Connect
                                    </span>
                                </div>

                                {/* Highlights */}
                                <div className="mt-3.5">
                                    <p className="text-[7px] font-semibold uppercase tracking-[0.08em] text-[#999]">
                                        Highlights
                                    </p>

                                    <div className="mt-1.5 flex gap-2.5">
                                        {HIGHLIGHTS.map(
                                            ({ label, Icon }, index) => (
                                                <div
                                                    key={label}
                                                    className="flex flex-col items-center gap-0.5"
                                                >
                                                    <span
                                                        className="flex h-7 w-7 items-center justify-center rounded-full border"
                                                        style={
                                                            index === 0
                                                                ? {
                                                                      backgroundColor:
                                                                          accentSoft,
                                                                      borderColor:
                                                                          accentBorder,
                                                                      color: accent,
                                                                  }
                                                                : {
                                                                      backgroundColor:
                                                                          "#f4f4f5",
                                                                      borderColor:
                                                                          "#e8e8ea",
                                                                      color: "#999",
                                                                  }
                                                        }
                                                    >
                                                        <Icon
                                                            size={10}
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                    <span className="text-[7px] text-[#777]">
                                                        {label}
                                                    </span>
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Feed */}
                        <div className="min-w-0">
                            {/* Tabs */}
                            <div className="flex items-center gap-3 border-b border-[#efeff1] text-[8px] font-medium text-[#888]">
                                <span
                                    style={{
                                        color: accent,
                                        borderColor: accent,
                                    }}
                                    className="-mb-px border-b-2 pb-1.5 font-semibold"
                                >
                                    All
                                </span>
                                <span className="pb-1.5">Members Only</span>
                                <span className="pb-1.5">Public</span>
                            </div>

                            <div className="mt-2 flex items-center justify-between min-[1180px]:mt-3">
                                <p className="text-[9px] font-semibold min-[1180px]:text-[10px]">
                                    Recent posts
                                </p>
                                <span className="text-[7px] text-[#999] min-[1180px]:text-[7.5px]">
                                    View all
                                </span>
                            </div>

                            {/* Post one */}
                            <article className="mt-1.5 border-b border-[#f0f0f2] pb-2 min-[1180px]:pb-3">
                                <div className="flex items-center gap-1.5">
                                    <span className="relative h-3.5 w-3.5 shrink-0 overflow-hidden rounded-full bg-[#e5e3ec]">
                                        <Image
                                            src="/website-preview/maya-profile.jpg"
                                            alt=""
                                            fill
                                            sizes="14px"
                                            className="object-cover object-center"
                                        />
                                    </span>
                                    <span className="text-[7px] font-semibold min-[1180px]:text-[7.5px]">
                                        Maya Chen
                                    </span>
                                    <span className="text-[6.5px] text-[#aaa] min-[1180px]:text-[7px]">
                                        2h ago
                                    </span>
                                </div>

                                <p className="mt-1 text-[7.5px] leading-[1.4] text-[#555] min-[1180px]:text-[8px] min-[1180px]:leading-[1.45]">
                                    Behind the scenes from this week&apos;s
                                    studio shoot ✨
                                </p>

                                <div className="mt-1.5 grid h-[84px] grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] gap-1 min-[1180px]:mt-2 min-[1180px]:h-[134px] min-[1180px]:gap-1.5">
                                    <div className="relative overflow-hidden rounded-[5px] bg-[#ece9e5] min-[1180px]:rounded-[6px]">
                                        <Image
                                            src="/website-preview/post-studio.jpg"
                                            alt="Maya meditating in a bright studio"
                                            fill
                                            sizes="(max-width: 1180px) 58vw, 220px"
                                            className="object-cover object-[center_30%]"
                                        />
                                    </div>

                                    <div className="grid min-h-0 grid-rows-2 gap-1 min-[1180px]:gap-1.5">
                                        <div className="relative min-h-0 overflow-hidden rounded-[5px] bg-[#ece9e5] min-[1180px]:rounded-[6px]">
                                            <Image
                                                src="/website-preview/post-desk.jpg"
                                                alt="A warm workspace with coffee and notes"
                                                fill
                                                sizes="(max-width: 1180px) 34vw, 140px"
                                                className="object-cover object-center"
                                            />
                                        </div>

                                        <div className="relative min-h-0 overflow-hidden rounded-[5px] bg-[#ece9e5] min-[1180px]:rounded-[6px]">
                                            <Image
                                                src="/website-preview/post-style.jpg"
                                                alt="Sage green activewear detail"
                                                fill
                                                sizes="(max-width: 1180px) 34vw, 140px"
                                                className="object-cover object-center"
                                            />
                                            <span className="absolute inset-0 flex items-center justify-center bg-[#1d1233]/55 text-[13px] font-semibold leading-none tracking-tight text-white min-[1180px]:text-[16px]">
                                                +3
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </article>

                            {/* Post two */}
                            <article className="mt-2 min-[1180px]:mt-3">
                                <div className="flex items-center gap-1.5">
                                    <span className="relative h-3.5 w-3.5 shrink-0 overflow-hidden rounded-full bg-[#e5e3ec]">
                                        <Image
                                            src="/website-preview/maya-profile.jpg"
                                            alt=""
                                            fill
                                            sizes="14px"
                                            className="object-cover object-center"
                                        />
                                    </span>
                                    <span className="text-[7px] font-semibold min-[1180px]:text-[7.5px]">
                                        Maya Chen
                                    </span>
                                    <span className="text-[6.5px] text-[#aaa] min-[1180px]:text-[7px]">
                                        Yesterday
                                    </span>
                                </div>

                                <p className="mt-1 text-[7.5px] leading-[1.4] text-[#555] min-[1180px]:text-[8px] min-[1180px]:leading-[1.45]">
                                    A quiet morning in the studio. New exclusive
                                    process video is live for members.
                                </p>

                                <div className="mt-1.5 grid h-[90px] grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] gap-1 min-[1180px]:mt-2 min-[1180px]:h-[144px] min-[1180px]:gap-1.5">
                                    <div className="relative overflow-hidden rounded-[5px] bg-[#e8e8e8] min-[1180px]:rounded-[6px]">
                                        <Image
                                            src="/website-preview/post-balance.jpg"
                                            alt="A balanced yoga pose in the studio"
                                            fill
                                            sizes="(max-width: 1180px) 58vw, 220px"
                                            className="object-cover object-center"
                                        />
                                    </div>

                                    <div className="grid min-h-0 grid-rows-2 gap-1 min-[1180px]:gap-1.5">
                                        <div className="relative min-h-0 overflow-hidden rounded-[5px] bg-[#ece9e5] min-[1180px]:rounded-[6px]">
                                            <Image
                                                src="/website-preview/post-beach.jpg"
                                                alt="A group yoga session on the beach"
                                                fill
                                                sizes="(max-width: 1180px) 34vw, 140px"
                                                className="object-cover object-center"
                                            />
                                        </div>

                                        <div className="relative min-h-0 overflow-hidden rounded-[5px] bg-[#ece9e5] min-[1180px]:rounded-[6px]">
                                            <Image
                                                src="/website-preview/post-class.jpg"
                                                alt="A yoga class in a sunlit studio"
                                                fill
                                                sizes="(max-width: 1180px) 34vw, 140px"
                                                className="object-cover object-[center_35%]"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </article>
                        </div>

                        {/* Sidebar */}
                        <aside className="min-w-0 min-[520px]:border-l min-[520px]:border-[#efeff1] min-[520px]:pl-3">
                            <div className="relative overflow-hidden rounded-[8px] bg-[linear-gradient(140deg,#22104f_0%,#3c1b99_48%,#5b2be0_100%)] p-2.5 text-white shadow-[0_4px_12px_rgba(59,26,154,0.24)] min-[1180px]:p-3">
                                <span
                                    className="pointer-events-none absolute -right-5 -top-7 h-16 w-16 rounded-full bg-white/10"
                                    aria-hidden="true"
                                />
                                <span
                                    className="pointer-events-none absolute -bottom-8 -left-5 h-16 w-16 rounded-full bg-white/10"
                                    aria-hidden="true"
                                />

                                <div className="relative flex items-center justify-between gap-1">
                                    <span className="truncate text-[5.8px] font-semibold uppercase tracking-[0.11em] text-[#d9ccff] min-[1180px]:text-[6.3px]">
                                        Upcoming event
                                    </span>
                                    <span className="shrink-0 rounded-full border border-white/20 bg-white/10 px-1.5 py-[2px] text-[5.5px] font-semibold tracking-[0.04em] text-white min-[1180px]:px-2 min-[1180px]:text-[6px]">
                                        24 JUL
                                    </span>
                                </div>

                                <p className="relative mt-1.5 text-[8.5px] font-semibold leading-tight min-[1180px]:mt-2 min-[1180px]:text-[9.5px]">
                                    Creator meetup
                                </p>
                                <p className="relative mt-0.5 text-[6.3px] leading-[1.35] text-[#d8ccff] min-[1180px]:mt-1 min-[1180px]:text-[6.8px]">
                                    Live Q&amp;A · 7:00 PM
                                </p>

                                <span className="relative mt-2 flex items-center justify-center gap-1 rounded-[4px] bg-white py-[4px] text-[6.4px] font-semibold text-[#2a1465] shadow-sm min-[1180px]:mt-2.5 min-[1180px]:py-[6px] min-[1180px]:text-[7px]">
                                    <Bell
                                        size={7}
                                        className="min-[1180px]:h-2 min-[1180px]:w-2"
                                        aria-hidden="true"
                                    />
                                    Set Reminder
                                </span>
                            </div>

                            <p className="mt-3 text-[8px] font-semibold min-[1180px]:mt-4 min-[1180px]:text-[9px]">
                                Subscriptions
                            </p>

                            <div className="mt-1.5 space-y-1.5 min-[1180px]:space-y-2">
                                {SUBSCRIPTIONS.map((plan) => (
                                    <div
                                        key={plan.name}
                                        className="rounded-[7px] border border-[#ececef] bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)] min-[1180px]:p-2.5"
                                    >
                                        <div className="flex items-baseline justify-between gap-1">
                                            <span className="truncate text-[7.5px] font-semibold min-[1180px]:text-[8px]">
                                                {plan.name}
                                            </span>
                                            <span className="shrink-0 text-[6px] text-[#888] min-[1180px]:text-[6.5px]">
                                                <span className="text-[8px] font-semibold text-[#333] min-[1180px]:text-[9px]">
                                                    {plan.price}
                                                </span>
                                                {plan.period}
                                            </span>
                                        </div>

                                        <p className="mt-1 text-[6px] leading-[1.35] text-[#777] min-[1180px]:mt-1.5 min-[1180px]:min-h-[18px] min-[1180px]:text-[6.5px]">
                                            {plan.description}
                                        </p>
                                        <p className="mt-0.5 text-[5.6px] leading-none text-[#a0a0a6] min-[1180px]:text-[6px]">
                                            {plan.billing}
                                        </p>

                                        <span
                                            className="mt-1.5 block rounded-[4px] py-[4px] text-center text-[6.2px] font-semibold text-white min-[1180px]:mt-2 min-[1180px]:py-[6px] min-[1180px]:text-[7px]"
                                            style={{
                                                backgroundColor: accent,
                                            }}
                                        >
                                            Subscribe
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </aside>
                    </div>
                </div>
            </div>
        </div>
    );
}
