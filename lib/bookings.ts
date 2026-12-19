export type CallType = "Video" | "Voice";

export type BookingRequest = {
    id: string;
    name: string;
    initials: string;
    handle: string;
    relationship: string;
    callType: CallType;
    durationMinutes: number;
    price: number;
    respondIn: string;
    dateLabel: string;
    dateTimeLabel: string;
    slotNote?: string;
    messagePreview: string;
    messageFull: string;
    fanSince: string;
    paymentNote: string;
    dayLabel: string;
    dayNumber: number;
    startTime: string;
};

export type UpcomingCall = {
    id: string;
    requestId?: string;
    name: string;
    initials: string;
    dayLabel: string;
    dayNumber: number;
    dateDetail: string;
    timeRange: string;
    callType: CallType;
    durationMinutes: number;
    price: number;
    startsInLabel?: string;
    startTime: string;
    isToday?: boolean;
};

export const BOOKINGS_SETUP_STORAGE_KEY = "creators-bookings-setup-complete";
export const BOOKING_PAGE_URL = "creator.link/aisha";

export const INITIAL_BOOKING_REQUESTS: BookingRequest[] = [
    {
        id: "priya-sharma",
        name: "Priya Sharma",
        initials: "P",
        handle: "@priya.wellness",
        relationship: "First-time booking",
        callType: "Video",
        durationMinutes: 30,
        price: 1500,
        respondIn: "22h",
        dateLabel: "Thu, Oct 8",
        dateTimeLabel: "Thu, Oct 8 · 4:00 – 4:30 PM",
        slotNote:
            "1 other request for this time · the first one you accept gets the slot",
        messagePreview:
            '"Excited to chat about my wellness routine — first time booking!"',
        messageFull:
            "“Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.”",
        fanSince: "Fan since Aug 2026",
        paymentNote:
            "Held safely until you accept. Refunded to Priya automatically if you decline.",
        dayLabel: "THU",
        dayNumber: 8,
        startTime: "4:00 PM",
    },
    {
        id: "rohan-mehta",
        name: "Rohan Mehta",
        initials: "R",
        handle: "@rohan.lifts",
        relationship: "Booked 2 calls before",
        callType: "Voice",
        durationMinutes: 15,
        price: 800,
        respondIn: "40h",
        dateLabel: "Fri, Oct 9",
        dateTimeLabel: "Fri, Oct 9 · 11:00 – 11:15 AM",
        messagePreview:
            '"Quick fitness Q&A, following up on your last reel."',
        messageFull:
            "“Quick fitness Q&A, following up on your last reel.”",
        fanSince: "Fan since Feb 2026",
        paymentNote:
            "Held safely until you accept. Refunded to Rohan automatically if you decline.",
        dayLabel: "FRI",
        dayNumber: 9,
        startTime: "11:00 AM",
    },
];

export const INITIAL_UPCOMING_CALLS: UpcomingCall[] = [
    {
        id: "kabir-singh",
        name: "Kabir Singh",
        initials: "K",
        dayLabel: "TODAY",
        dayNumber: 5,
        dateDetail: "Today",
        timeRange: "4:00 – 4:30 PM",
        callType: "Video",
        durationMinutes: 30,
        price: 1500,
        startsInLabel: "Starts in 8 min",
        startTime: "4:00 PM",
        isToday: true,
    },
    {
        id: "ananya-rao",
        name: "Ananya Rao",
        initials: "A",
        dayLabel: "WED",
        dayNumber: 7,
        dateDetail: "Wed, Oct 7",
        timeRange: "6:00 – 6:15 PM",
        callType: "Voice",
        durationMinutes: 15,
        price: 800,
        startTime: "6:00 PM",
    },
    {
        id: "meera-iyer",
        name: "Meera Iyer",
        initials: "M",
        dayLabel: "SAT",
        dayNumber: 10,
        dateDetail: "Sat, Oct 10",
        timeRange: "12:00 – 12:30 PM",
        callType: "Video",
        durationMinutes: 30,
        price: 1500,
        startTime: "12:00 PM",
    },
];

export const BOOKED_CALLS_FOR_UNAVAILABLE_WARNING = [
    {
        id: "ananya-warning",
        name: "Ananya Rao",
        dateKey: "2026-10-21",
        dateLabel: "Wed, Oct 21",
        timeLabel: "6:00 PM",
        callType: "Voice",
    },
    {
        id: "mamaearth-warning",
        name: "Mamaearth",
        dateKey: "2026-10-22",
        dateLabel: "Thu, Oct 22",
        timeLabel: "2:00 PM",
        callType: "Video",
    },
];

export function formatPrice(price: number): string {
    return `₹${price.toLocaleString("en-IN")}`;
}

export function upcomingCallFromRequest(request: BookingRequest): UpcomingCall {
    return {
        id: `accepted-${request.id}`,
        requestId: request.id,
        name: request.name,
        initials: request.initials,
        dayLabel: request.dayLabel,
        dayNumber: request.dayNumber,
        dateDetail: request.dateLabel,
        timeRange: request.dateTimeLabel.split("·").pop()?.trim() ?? "",
        callType: request.callType,
        durationMinutes: request.durationMinutes,
        price: request.price,
        startTime: request.startTime,
    };
}
