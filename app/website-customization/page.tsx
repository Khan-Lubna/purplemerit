import type { Metadata } from "next";
import { WebsiteCustomization } from "./website-customization";

export const metadata: Metadata = {
    title: "Website Customization | Creators.app",
    description: "Preview and customize your Creators.app website.",
};

export default function WebsiteCustomizationPage() {
    return <WebsiteCustomization />;
}
