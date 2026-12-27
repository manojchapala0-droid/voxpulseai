import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata: Metadata = {
  title: "Lifetime access",
  description: "Activate the $1,000 VoxPulse AI lifetime license.",
};

export default function CheckoutPage() {
  return <CheckoutForm />;
}
