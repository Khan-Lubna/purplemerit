export type PasswordResetRequestStatus =
    | "invalid-email"
    | "backend-unavailable";

export type PasswordResetRequestResult = {
    status: PasswordResetRequestStatus;
    message: string;
};

/**
 * Password reset request boundary.
 *
 * No email delivery or reset backend is connected yet, so this never sends
 * an email. Replace this placeholder with the real reset request later.
 */
export async function requestPasswordReset(
    email: string
): Promise<PasswordResetRequestResult> {
    if (!email.trim()) {
        return {
            status: "invalid-email",
            message:
                "No email address was provided. Return to Log In and enter your email address.",
        };
    }

    return {
        status: "backend-unavailable",
        message:
            "Email delivery isn't connected yet, so no reset email was sent.",
    };
}
