"use client";
import { useEffect } from "react";

export default function CheckoutPage() {
  useEffect(() => {
    window.location.href = "https://dodopayments.com";
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-2xl font-bold">Redirecting to Secure Checkout ($1,000)...</h1>
      <p className="text-slate-400 mt-2">VoxPulse AI - Lifetime Enterprise License</p>
      <a
        href="https://dodopayments.com"
        className="mt-6 px-6 py-3 bg-indigo-600 rounded-xl font-bold"
      >
        Click here if not redirected automatically
      </a>
    </div>
  );
}
