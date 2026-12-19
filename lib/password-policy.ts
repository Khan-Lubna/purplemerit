export type PasswordRequirementKey =
    | "minLength"
    | "letter"
    | "number"
    | "specialCharacter";

export type PasswordRequirementState = Record<
    PasswordRequirementKey,
    boolean
>;

export type PasswordRequirement = {
    key: PasswordRequirementKey;
    label: string;
};

export const PASSWORD_REQUIREMENTS: PasswordRequirement[] = [
    { key: "minLength", label: "At least 8 characters" },
    { key: "letter", label: "At least one letter" },
    { key: "number", label: "At least one number" },
    { key: "specialCharacter", label: "At least one special character" },
];

export function getPasswordRequirementState(
    password: string
): PasswordRequirementState {
    return {
        minLength: password.length >= 8,
        letter: /[A-Za-z]/.test(password),
        number: /\d/.test(password),
        specialCharacter: /[^A-Za-z0-9\s]/.test(password),
    };
}

export function isPasswordValid(password: string): boolean {
    const requirements = getPasswordRequirementState(password);
    return PASSWORD_REQUIREMENTS.every(
        (requirement) => requirements[requirement.key]
    );
}
