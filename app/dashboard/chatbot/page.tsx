import type { Metadata } from "next";
import { ChatbotStudio } from "@/components/dashboard/chatbot-studio";

export const metadata: Metadata = {
  title: "Website and WhatsApp",
  description: "Preview the website widget and WhatsApp chatbot, then capture a lead.",
};

export default function ChatbotPage() {
  return <ChatbotStudio />;
}
