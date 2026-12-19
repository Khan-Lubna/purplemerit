"use client";

import { useSyncExternalStore } from "react";
import { BookingsDashboard } from "@/components/bookings/bookings-dashboard";
import { BookingsLanding } from "@/components/bookings/bookings-landing";
import { BOOKINGS_SETUP_STORAGE_KEY } from "@/lib/bookings";

function subscribeToStorage(onStoreChange: () => void) {
    window.addEventListener("storage", onStoreChange);
    return () => window.removeEventListener("storage", onStoreChange);
}

function getIsSetUpSnapshot(): boolean {
    try {
        return (
            window.localStorage.getItem(BOOKINGS_SETUP_STORAGE_KEY) === "true"
        );
    } catch {
        return false;
    }
}

function getIsSetUpServerSnapshot(): boolean {
    return false;
}

export function BookingsEntry() {
    const isSetUp = useSyncExternalStore(
        subscribeToStorage,
        getIsSetUpSnapshot,
        getIsSetUpServerSnapshot
    );

    return isSetUp ? <BookingsDashboard /> : <BookingsLanding />;
}
