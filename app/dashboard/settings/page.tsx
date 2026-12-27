import type { Metadata } from "next";
import { SettingsPanel } from "@/components/dashboard/settings-panel";

export const metadata: Metadata = {
  title: "BYOK Settings",
  description: "Save your OpenAI and Vapi keys in this browser.",
};

export default function SettingsPage() {
  return <SettingsPanel />;
}
