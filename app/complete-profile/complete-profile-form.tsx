"use client";

/* eslint-disable @next/next/no-img-element -- Local previews use blob/data URLs. */

import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
} from "react";
import { Plus, TriangleAlert, User } from "lucide-react";
import { AuthBackground } from "@/components/auth/auth-background";
import { CropPhotoModal } from "@/components/auth/crop-photo-modal";
import { UploadFailedModal } from "@/components/auth/upload-failed-modal";
import {
    loadProfileImage,
    validateProfileImageFile,
} from "@/lib/profile-image";
import {
    getUsernameError,
    normalizeUsername,
} from "@/lib/profile-username";

type CropSource = {
    image: HTMLImageElement;
    url: string;
};

type TouchedFields = {
    firstName: boolean;
    lastName: boolean;
    username: boolean;
};

const PROFILE_PHOTO_REQUIRED_ERROR = "A profile photo is required";

function getInputClassName(hasError: boolean) {
    return `mt-1 h-9 w-full rounded-[8px] border bg-white px-3 text-[13px] text-[#333] outline-none transition placeholder:text-[#999] focus:border-[#999] focus:ring-1 focus:ring-[#ddd] ${
        hasError ? "border-red-400" : "border-[#dedede]"
    }`;
}

export function CompleteProfileForm() {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [username, setUsername] = useState("");
    const [touched, setTouched] = useState<TouchedFields>({
        firstName: false,
        lastName: false,
        username: false,
    });
    const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
    const [photoError, setPhotoError] = useState<string | null>(null);
    const [isLoadingImage, setIsLoadingImage] = useState(false);
    const [cropSource, setCropSource] = useState<CropSource | null>(null);
    const [isUploadFailedOpen, setIsUploadFailedOpen] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        return () => {
            if (cropSource?.url) URL.revokeObjectURL(cropSource.url);
        };
    }, [cropSource]);

    const markTouched = (field: keyof TouchedFields) => {
        setTouched((current) => ({ ...current, [field]: true }));
    };

    const openFilePicker = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) return;

        const validationError = validateProfileImageFile(file);
        if (validationError) {
            setPhotoError(validationError);
            return;
        }

        setIsLoadingImage(true);
        const objectUrl = URL.createObjectURL(file);

        try {
            const image = await loadProfileImage(objectUrl);
            setCropSource({ image, url: objectUrl });
        } catch {
            URL.revokeObjectURL(objectUrl);
            setPhotoError(
                "We couldn't load that image. Please try another PNG or JPG file."
            );
        } finally {
            setIsLoadingImage(false);
        }
    };

    const closeCropModal = useCallback(() => {
        setCropSource(null);
    }, []);

    const handleSavePhoto = useCallback((croppedDataUrl: string) => {
        setPhotoDataUrl(croppedDataUrl);
        setPhotoError(null);
        setCropSource(null);
    }, []);

    const handlePreviewUploadError = useCallback(() => {
        setCropSource(null);
        setIsUploadFailedOpen(true);
    }, []);

    const handleCancelUploadError = useCallback(() => {
        setIsUploadFailedOpen(false);
    }, []);

    const handleTryAgainUpload = useCallback(() => {
        setIsUploadFailedOpen(false);
        fileInputRef.current?.click();
    }, []);

    const handleUsernameChange = (value: string) => {
        setUsername(normalizeUsername(value));
        setStatusMessage("");
    };

    const firstNameError =
        touched.firstName && !firstName.trim() ? "First name is required." : null;
    const lastNameError =
        touched.lastName && !lastName.trim() ? "Last name is required." : null;
    const usernameError = getUsernameError(username);
    const showUsernameError =
        usernameError && (touched.username || username.length > 0)
            ? usernameError
            : null;
    const isFormValid =
        firstName.trim().length > 0 &&
        lastName.trim().length > 0 &&
        usernameError === null;
    const displayedPhotoError =
        photoError ??
        (!photoDataUrl ? PROFILE_PHOTO_REQUIRED_ERROR : null);
    const canSubmit = isFormValid && Boolean(photoDataUrl);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setTouched({ firstName: true, lastName: true, username: true });

        if (!isFormValid) return;

        if (!photoDataUrl) {
            setPhotoError(PROFILE_PHOTO_REQUIRED_ERROR);
            setStatusMessage("");
            return;
        }

        // Registration backend is intentionally not connected in this assignment.
        console.log("Profile details are ready for the next registration step.", {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            username,
            hasPhoto: Boolean(photoDataUrl),
        });
        setStatusMessage(
            "Profile details are ready. The next registration step is not connected yet."
        );
    };

    return (
        <>
            <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white px-4 py-8">
                <AuthBackground />

                <section
                    style={{ width: "100%", maxWidth: "296px" }}
                    className="relative z-10 mx-auto w-full max-w-[296px] overflow-hidden rounded-[12px] border border-[#e8e8e8] bg-white px-6 pb-5 pt-5 shadow-[0_4px_14px_rgba(0,0,0,0.08)]"
                >
                    <div className="text-center">
                        <h1 className="text-[18px] font-semibold leading-6 text-[#33333b]">
                            Complete your profile
                        </h1>

                        <p className="mt-1.5 text-[13px] leading-5 text-[#77777d]">
                            This is how fans will see you.
                        </p>
                    </div>

                    <div className="mt-4 flex flex-col items-center">
                        <div className="relative">
                            <button
                                type="button"
                                onClick={openFilePicker}
                                aria-label={
                                    photoDataUrl
                                        ? "Change profile photo"
                                        : "Add profile photo"
                                }
                                className={`flex h-[60px] w-[60px] items-center justify-center overflow-hidden rounded-full bg-[#f1f1f2] text-[#9b9ba1] transition hover:bg-[#e9e9ea] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9] focus-visible:ring-offset-2 ${
                                    displayedPhotoError
                                        ? "ring-2 ring-[#e5484d]"
                                        : ""
                                }`}
                            >
                                {photoDataUrl ? (
                                    <img
                                        src={photoDataUrl}
                                        alt=""
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <User
                                        size={26}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={openFilePicker}
                                aria-label={
                                    photoDataUrl
                                        ? "Replace profile photo"
                                        : "Add profile photo"
                                }
                                className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#333] text-white shadow-sm transition hover:bg-[#222] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#999]"
                            >
                                <Plus size={12} strokeWidth={2.5} aria-hidden="true" />
                            </button>
                        </div>

                        {photoDataUrl ? (
                            <button
                                type="button"
                                onClick={openFilePicker}
                                className="mt-2 rounded-sm text-xs font-medium text-[#55555c] underline underline-offset-2 transition hover:text-[#33333b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9c9c9]"
                            >
                                Replace Photo
                            </button>
                        ) : null}

                        {displayedPhotoError ? (
                            <p
                                role="alert"
                                className="mt-4 flex max-w-full items-start justify-center gap-1.5 text-center text-xs leading-4 text-[#9c2226]"
                            >
                                <TriangleAlert
                                    size={14}
                                    strokeWidth={2}
                                    className={`mt-px shrink-0 ${
                                        displayedPhotoError ===
                                        PROFILE_PHOTO_REQUIRED_ERROR
                                            ? "text-[#e5484d]"
                                            : "text-[#353241]"
                                    }`}
                                    aria-hidden="true"
                                />
                                <span>{displayedPhotoError}</span>
                            </p>
                        ) : null}

                        {isLoadingImage ? (
                            <p role="status" className="mt-2 text-xs text-[#77777d]">
                                Loading image…
                            </p>
                        ) : null}

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                            className="sr-only"
                            tabIndex={-1}
                            onChange={handleFileChange}
                            aria-label="Upload profile photo"
                        />
                    </div>

                    <form onSubmit={handleSubmit} noValidate className="mt-4">
                        <div className="grid grid-cols-1 gap-3 min-[340px]:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="first-name"
                                    className="block text-xs font-medium text-[#55555c]"
                                >
                                    First Name
                                </label>

                                <input
                                    id="first-name"
                                    name="firstName"
                                    type="text"
                                    value={firstName}
                                    onChange={(event) => {
                                        setFirstName(event.target.value);
                                        setStatusMessage("");
                                    }}
                                    onBlur={() => markTouched("firstName")}
                                    placeholder="First name"
                                    autoComplete="given-name"
                                    required
                                    aria-invalid={Boolean(firstNameError)}
                                    aria-describedby={
                                        firstNameError
                                            ? "first-name-error"
                                            : undefined
                                    }
                                    className={getInputClassName(
                                        Boolean(firstNameError)
                                    )}
                                />

                                {firstNameError ? (
                                    <p
                                        id="first-name-error"
                                        role="alert"
                                        className="mt-1 text-[11px] leading-4 text-red-600"
                                    >
                                        {firstNameError}
                                    </p>
                                ) : null}
                            </div>

                            <div>
                                <label
                                    htmlFor="last-name"
                                    className="block text-xs font-medium text-[#55555c]"
                                >
                                    Last Name
                                </label>

                                <input
                                    id="last-name"
                                    name="lastName"
                                    type="text"
                                    value={lastName}
                                    onChange={(event) => {
                                        setLastName(event.target.value);
                                        setStatusMessage("");
                                    }}
                                    onBlur={() => markTouched("lastName")}
                                    placeholder="Last name"
                                    autoComplete="family-name"
                                    required
                                    aria-invalid={Boolean(lastNameError)}
                                    aria-describedby={
                                        lastNameError
                                            ? "last-name-error"
                                            : undefined
                                    }
                                    className={getInputClassName(
                                        Boolean(lastNameError)
                                    )}
                                />

                                {lastNameError ? (
                                    <p
                                        id="last-name-error"
                                        role="alert"
                                        className="mt-1 text-[11px] leading-4 text-red-600"
                                    >
                                        {lastNameError}
                                    </p>
                                ) : null}
                            </div>
                        </div>

                        <div className="mt-3">
                            <label
                                htmlFor="username"
                                className="block text-xs font-medium text-[#55555c]"
                            >
                                Username
                            </label>

                            <input
                                id="username"
                                name="username"
                                type="text"
                                value={username}
                                onChange={(event) =>
                                    handleUsernameChange(event.target.value)
                                }
                                onBlur={() => markTouched("username")}
                                placeholder="username"
                                autoComplete="username"
                                autoCapitalize="none"
                                autoCorrect="off"
                                spellCheck={false}
                                required
                                aria-invalid={Boolean(showUsernameError)}
                                aria-describedby={
                                    showUsernameError
                                        ? "username-error username-url"
                                        : "username-url"
                                }
                                className={getInputClassName(
                                    Boolean(showUsernameError)
                                )}
                            />

                            {showUsernameError ? (
                                <p
                                    id="username-error"
                                    role="alert"
                                    className="mt-1 text-[11px] leading-4 text-red-600"
                                >
                                    {showUsernameError}
                                </p>
                            ) : null}

                            <p
                                id="username-url"
                                aria-live="polite"
                                className="mt-1.5 truncate text-center text-[11px] leading-4 text-[#77777d]"
                            >
                                creators.app/
                                <span className="text-[#33333b]">
                                    {username || "username"}
                                </span>
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={!canSubmit}
                            className="mt-4 h-9 w-full rounded-[8px] bg-[#7C3AED] text-[13px] font-medium text-white transition enabled:hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:bg-[#e5e5e7] disabled:text-[#a6a6aa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] focus-visible:ring-offset-2"
                        >
                            Continue
                        </button>

                        {statusMessage ? (
                            <p
                                role="status"
                                className="mt-2 text-center text-[11px] leading-4 text-[#77777d]"
                            >
                                {statusMessage}
                            </p>
                        ) : null}
                    </form>
                </section>
            </main>

            {cropSource ? (
                <CropPhotoModal
                    image={cropSource.image}
                    previewUrl={cropSource.url}
                    onCancel={closeCropModal}
                    onSave={handleSavePhoto}
                    onPreviewUploadError={handlePreviewUploadError}
                />
            ) : null}

            {isUploadFailedOpen ? (
                <UploadFailedModal
                    onCancel={handleCancelUploadError}
                    onTryAgain={handleTryAgainUpload}
                />
            ) : null}
        </>
    );
}
