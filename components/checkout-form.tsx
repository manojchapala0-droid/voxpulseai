"use client";

import Link from "next/link";
import { startTransition, useEffect, useState } from "react";
import { loadJson, saveJson, STORAGE } from "@/lib/storage";
import { normalizeLicense, type License } from "@/lib/workspace";
import { fieldClass, Field, Logo, Notice, primaryClass, secondaryClass } from "./ui";

const empty = { name: "", email: "", business: "" };

export function CheckoutForm() {
  const [form, setForm] = useState(empty);
  const [license, setLicense] = useState<License | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const stored = normalizeLicense(loadJson(STORAGE.license, null));
    startTransition(() => {
      if (stored) setForm(stored);
      setLicense(stored);
      setReady(true);
    });
  }, []);

  function activate(event: React.FormEvent) {
    event.preventDefault();
    const next = {
      name: form.name.trim(),
      email: form.email.trim(),
      business: form.business.trim(),
    };
    if (next.name.length < 2 || !next.email.includes("@") || next.email.length < 5 || next.business.length < 2) {
      setError("Enter your name, a valid email, and the business name.");
      return;
    }
    saveJson(STORAGE.license, next);
    setLicense(next);
    setError("");
  }

  return (
    <div className="min-h-screen bg-[#07090f] text-white">
      <header className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Logo href="/" />
        <Link href="/#pricing" className="text-sm text-slate-400 hover:text-white">
          Back to pricing
        </Link>
      </header>
      <main className="mx-auto grid max-w-5xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_0.85fr]">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-200/80">Lifetime deal</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Get lifetime access</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
            One license for the voice receptionist, the website and WhatsApp chatbot, and the content studio.
          </p>
          {!ready ? (
            <div className="mt-8 h-64 rounded-3xl bg-white/[0.04]" aria-busy="true">
              <span className="sr-only">Loading checkout</span>
            </div>
          ) : license ? (
            <div className="mt-8 rounded-3xl border border-emerald-300/30 bg-emerald-300/10 p-6">
              <h2 className="text-xl font-semibold">Lifetime access is active on this browser.</h2>
              <p className="mt-2 text-sm text-emerald-50">
                {license.name} · {license.business} · {license.email}
              </p>
              <Link href="/dashboard" className={`${primaryClass} mt-6`}>
                Enter the studio
              </Link>
              <button type="button" className={`${secondaryClass} ml-2 mt-6`} onClick={() => setLicense(null)}>
                Update details
              </button>
            </div>
          ) : (
            <form onSubmit={activate} className="mt-8 space-y-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
              <Field label="Your name">
                <input className={fieldClass} value={form.name} maxLength={80} onChange={(event) => setForm({ ...form, name: event.target.value })} />
              </Field>
              <Field label="Email">
                <input className={fieldClass} type="email" value={form.email} maxLength={120} onChange={(event) => setForm({ ...form, email: event.target.value })} />
              </Field>
              <Field label="Business name">
                <input className={fieldClass} value={form.business} maxLength={80} onChange={(event) => setForm({ ...form, business: event.target.value })} />
              </Field>
              {error ? <Notice tone="error">{error}</Notice> : null}
              <button type="submit" className={`${primaryClass} w-full`}>
                Activate lifetime access — $1,000
              </button>
              <p className="text-xs leading-5 text-slate-500">
                This preview stores the license in your browser and does not charge a card. OpenAI and Vapi usage still bill the keys you add later.
              </p>
            </form>
          )}
        </section>
        <aside className="h-fit rounded-3xl border border-white/10 bg-[#10151f] p-6">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-400">Order summary</h2>
          <div className="mt-4 flex items-start justify-between gap-4">
            <div>
              <p className="font-medium">VoxPulse AI Lifetime</p>
              <p className="mt-1 text-sm text-slate-400">All four studios, one payment</p>
            </div>
            <p className="text-lg font-semibold">$1,000</p>
          </div>
          <dl className="mt-6 space-y-3 border-t border-white/10 pt-4 text-sm">
            <div className="flex justify-between text-slate-400">
              <dt>Platform subscription</dt>
              <dd>$0</dd>
            </div>
            <div className="flex justify-between text-white">
              <dt>Due for the license</dt>
              <dd>$1,000</dd>
            </div>
          </dl>
        </aside>
      </main>
    </div>
  );
}
