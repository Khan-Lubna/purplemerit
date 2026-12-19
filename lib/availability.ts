export const DAY_NAMES = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
] as const;

export type DayName = (typeof DAY_NAMES)[number];

export type TimeSlot = {
    id: string;
    start: number;
    end: number;
};

export type DayAvailability = {
    enabled: boolean;
    slots: TimeSlot[];
};

export type WeeklyAvailability = Record<DayName, DayAvailability>;

export type UnavailableRange = {
    id: string;
    startDate: string;
    endDate: string;
    note: string;
};

export type BookingRules = {
    breakMinutes: number;
    noticeHours: number;
    bookAheadDays: number;
};

export const RECOMMENDED_BOOKING_RULES: BookingRules = {
    breakMinutes: 15,
    noticeHours: 24,
    bookAheadDays: 30,
};

const slot = (id: string, start: number, end: number): TimeSlot => ({
    id,
    start,
    end,
});

export const INITIAL_WEEKLY_AVAILABILITY: WeeklyAvailability = {
    Monday: {
        enabled: true,
        slots: [
            slot("mon-1", 10 * 60, 13 * 60),
            slot("mon-2", 15 * 60, 18 * 60),
        ],
    },
    Tuesday: {
        enabled: true,
        slots: [
            slot("tue-1", 10 * 60, 13 * 60),
            slot("tue-2", 14 * 60, 18 * 60),
        ],
    },
    Wednesday: {
        enabled: true,
        slots: [slot("wed-1", 10 * 60, 18 * 60)],
    },
    Thursday: {
        enabled: true,
        slots: [
            slot("thu-1", 11 * 60, 13 * 60),
            slot("thu-2", 14 * 60, 18 * 60),
        ],
    },
    Friday: {
        enabled: true,
        slots: [slot("fri-1", 10 * 60, 16 * 60)],
    },
    Saturday: {
        enabled: true,
        slots: [slot("sat-1", 11 * 60, 14 * 60)],
    },
    Sunday: {
        enabled: false,
        slots: [],
    },
};

export const INITIAL_UNAVAILABLE_RANGES: UnavailableRange[] = [
    {
        id: "travelling-oct",
        startDate: "2026-10-15",
        endDate: "2026-10-18",
        note: "Travelling",
    },
];

export const TIMEZONE_OPTIONS = [
    { value: "Asia/Kolkata", label: "Asia/Kolkata (IST)" },
    { value: "Asia/Dubai", label: "Asia/Dubai (GST)" },
    { value: "Asia/Singapore", label: "Asia/Singapore (SGT)" },
    { value: "Europe/London", label: "Europe/London (GMT)" },
    { value: "America/New_York", label: "America/New_York (EST)" },
] as const;

export function slotId(): string {
    return `slot-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function formatTime(totalMinutes: number): string {
    const minutes = ((totalMinutes % 1440) + 1440) % 1440;
    const hours24 = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const period = hours24 >= 12 ? "PM" : "AM";
    const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
    return `${hours12}:${String(mins).padStart(2, "0")} ${period}`;
}

function formatTimeWithoutPeriod(totalMinutes: number): string {
    const minutes = ((totalMinutes % 1440) + 1440) % 1440;
    const hours24 = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
    return `${hours12}:${String(mins).padStart(2, "0")}`;
}

export function formatTimeRange(slot: Pick<TimeSlot, "start" | "end">): string {
    return `${formatTime(slot.start)} – ${formatTime(slot.end)}`;
}

export function formatSlotsSummary(slots: TimeSlot[]): string {
    if (slots.length === 0) return "Unavailable";

    return slots
        .map((current, index) => {
            if (index === 0) return formatTimeRange(current);
            return `${formatTimeWithoutPeriod(current.start)} – ${formatTime(
                current.end
            )}`;
        })
        .join(", ");
}

export function slotsMatch(a: TimeSlot[], b: TimeSlot[]): boolean {
    if (a.length !== b.length) return false;
    return a.every(
        (current, index) =>
            current.start === b[index].start && current.end === b[index].end
    );
}

export const TIME_OPTIONS = Array.from({ length: 48 }, (_, index) => index * 30);

export function parseDateKey(dateKey: string): Date {
    const [year, month, day] = dateKey.split("-").map(Number);
    return new Date(year, month - 1, day);
}

export function formatDateKey(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
        2,
        "0"
    )}-${String(date.getDate()).padStart(2, "0")}`;
}

export function formatShortDate(dateKey: string): string {
    return parseDateKey(dateKey).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
    });
}

export function formatDateRangeBadge(range: UnavailableRange): {
    month: string;
    days: string;
} {
    const start = parseDateKey(range.startDate);
    const end = parseDateKey(range.endDate);
    const month = start
        .toLocaleDateString("en-US", { month: "short" })
        .toUpperCase();
    if (range.startDate === range.endDate) {
        return { month, days: String(start.getDate()) };
    }
    return {
        month,
        days: `${start.getDate()}–${end.getDate()}`,
    };
}

export function datesInRange(startDate: string, endDate: string): string[] {
    const start = parseDateKey(startDate);
    const end = parseDateKey(endDate);
    const dates: string[] = [];
    const cursor = new Date(start);

    while (cursor <= end) {
        dates.push(formatDateKey(cursor));
        cursor.setDate(cursor.getDate() + 1);
    }

    return dates;
}
