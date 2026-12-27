import type { Metadata } from "next";
import { ContentStudio } from "@/components/dashboard/content-studio";

export const metadata: Metadata = {
  title: "Content and ads",
  description: "Generate social posts, a cold email, and ad copy from a niche and offer.",
};

export default function ContentPage() {
  return <ContentStudio />;
}
