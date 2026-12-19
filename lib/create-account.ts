import { isPasswordValid } from "./password-policy";

export type CreateAccountInput = {
    email: string;
    password: string;
};

export type CreateAccountStatus = "invalid-input" | "backend-unavailable";

export type CreateAccountResult = {
    status: CreateAccountStatus;
    message: string;
};

/**
 * Registration submission boundary.
 *
 * No registration API is established yet, so this never creates an account.
 * Replace this placeholder with the real registration request later.
 */
export async function createAccount(
    input: CreateAccountInput
): Promise<CreateAccountResult> {
    if (!input.email) {
        return {
            status: "invalid-input",
            message:
                "No email address was provided. Return to Log In and enter your email again.",
        };
    }

    if (!isPasswordValid(input.password)) {
        return {
            status: "invalid-input",
            message: "Please make sure your password meets all the requirements.",
        };
    }

    return {
        status: "backend-unavailable",
        message:
            "Account creation isn't connected yet. Your password was not submitted. Please check back once registration is available.",
    };
}
