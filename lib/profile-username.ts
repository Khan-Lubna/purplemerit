export const USERNAME_PATTERN = /^[a-z0-9._]+$/;

export function normalizeUsername(value: string): string {
    return value.toLowerCase().replace(/\s+/g, "");
}

export function getUsernameError(username: string): string | null {
    if (!username) {
        return "Username is required.";
    }

    if (!USERNAME_PATTERN.test(username)) {
        return "Use only letters, numbers, periods, and underscores.";
    }

    return null;
}

export type UsernameAvailability = "unknown" | "available" | "taken";

// Isolated placeholder for a future username availability API.
export function checkUsernameAvailability(
    username: string
): Promise<UsernameAvailability> {
    void username;
    return Promise.resolve("unknown");
}
