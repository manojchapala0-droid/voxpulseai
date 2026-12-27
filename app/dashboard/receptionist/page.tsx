import type { Metadata } from "next";
import { ReceptionistStudio } from "@/components/dashboard/receptionist-studio";

export const metadata: Metadata = {
  title: "Voice Receptionist",
  description: "Configure a greeting, voice, and forwarded number, then rehearse a test call.",
};

export default function ReceptionistPage() {
  return <ReceptionistStudio />;
}
