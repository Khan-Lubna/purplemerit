import type { Metadata } from "next";
import { CompleteProfileForm } from "./complete-profile-form";

export const metadata: Metadata = {
    title: "Complete Your Profile | Creators.app",
    description: "Finish setting up your Creators.app profile.",
};

export default function CompleteProfilePage() {
    return <CompleteProfileForm />;
}
