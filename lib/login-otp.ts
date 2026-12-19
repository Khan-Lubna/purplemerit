/**
 * Mobile login OTP boundary.
 *
 * No SMS delivery or OTP verification backend is connected yet. These
 * placeholder functions do not make network requests, send SMS messages, or
 * log OTP values or mobile numbers.
 *
 * Development mock:
 * - `sendLoginOtp()` and `resendLoginOtp()` only validate the mobile number.
 * - In development, `verifyLoginOtp()` accepts the documented mock code
 *   `123456` so the verification UI can be demonstrated, and rejects every
 *   other code. Production builds never accept it. This is NOT real
 *   verification.
 *
 * Replace the bodies below with real API requests when a backend is connected,
 * keeping the same function names and return shapes where possible.
 */

export const LOGIN_OTP_LENGTH = 6;
export const INDIAN_MOBILE_LENGTH = 10;
export const LOGIN_OTP_RESEND_SECONDS = 30;
export const DEVELOPMENT_LOGIN_OTP = "123456";

export type LoginOtpRequestStatus = "invalid-mobile" | "not-configured";

export type LoginOtpRequestResult = {
    status: LoginOtpRequestStatus;
    message: string;
};

export type VerifyLoginOtpInput = {
    mobileNumber: string;
    code: string;
};

export type VerifyLoginOtpStatus =
    | "invalid-mobile"
    | "invalid-otp"
    | "not-configured"
    | "verified-dev-mock";

export type VerifyLoginOtpResult = {
    status: VerifyLoginOtpStatus;
    message: string;
};

/**
 * Keeps only digits needed for an Indian mobile number and accepts common
 * `+91` / leading-zero paste formats.
 */
export function normalizeIndianMobile(value: string): string {
    let digits = value.replace(/\D/g, "");

    if (digits.startsWith("91") && digits.length === 12) {
        digits = digits.slice(2);
    } else if (digits.startsWith("0") && digits.length === 11) {
        digits = digits.slice(1);
    }

    return digits.slice(0, INDIAN_MOBILE_LENGTH);
}

export function isValidIndianMobile(value: string): boolean {
    return /^[6-9]\d{9}$/.test(value);
}

export function formatIndianMobile(value: string): string {
    const digits = normalizeIndianMobile(value);

    if (digits.length <= 5) return digits;

    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
}

/**
 * Placeholder for requesting a login OTP. No SMS is sent.
 */
export async function sendLoginOtp(
    mobileNumber: string
): Promise<LoginOtpRequestResult> {
    if (!isValidIndianMobile(normalizeIndianMobile(mobileNumber))) {
        return {
            status: "invalid-mobile",
            message: "Enter a valid 10-digit mobile number.",
        };
    }

    return {
        status: "not-configured",
        message:
            "SMS delivery isn't connected yet, so no code was sent. This screen is a development preview.",
    };
}

/**
 * Placeholder for checking a login OTP. Accepts only the documented
 * development mock code and never verifies a real account.
 */
export async function verifyLoginOtp({
    mobileNumber,
    code,
}: VerifyLoginOtpInput): Promise<VerifyLoginOtpResult> {
    if (!isValidIndianMobile(normalizeIndianMobile(mobileNumber))) {
        return {
            status: "invalid-mobile",
            message: "Return to the mobile login screen and enter a valid number.",
        };
    }

    if (process.env.NODE_ENV === "production") {
        return {
            status: "not-configured",
            message:
                "Mobile verification isn't connected yet. Please check back once it is available.",
        };
    }

    const normalizedCode = code.replace(/\D/g, "");

    if (
        normalizedCode.length === LOGIN_OTP_LENGTH &&
        normalizedCode === DEVELOPMENT_LOGIN_OTP
    ) {
        return {
            status: "verified-dev-mock",
            message:
                "Development preview: the mock code matched. Real verification isn't connected yet.",
        };
    }

    return {
        status: "invalid-otp",
        message: "That code didn't match. Try again.",
    };
}

/**
 * Placeholder for requesting a new login OTP. No SMS is sent.
 */
export async function resendLoginOtp(
    mobileNumber: string
): Promise<LoginOtpRequestResult> {
    if (!isValidIndianMobile(normalizeIndianMobile(mobileNumber))) {
        return {
            status: "invalid-mobile",
            message: "Enter a valid 10-digit mobile number.",
        };
    }

    return {
        status: "not-configured",
        message:
            "SMS delivery isn't connected yet, so no new code was sent. This screen is a development preview.",
    };
}
