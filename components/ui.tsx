import Link from "next/link";
import { useId } from "react";

export const fieldClass =
  "w-full rounded-xl border border-white/10 bg-[#0b0f17] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-200/50 focus:ring-2 focus:ring-cyan-200/20";

export const primaryClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8b7cff] to-[#2ee6d6] px-4 py-2.5 text-sm font-semibold text-[#061018] shadow-[0_10px_30px_rgba(46,230,214,0.14)] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50 disabled:cursor-not-allowed disabled:opacity-50";

export const ghostClass =
  "inline-flex items-center justify-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/40";

export function Logo({ href, compact = false }: { href?: string; compact?: boolean }) {
  const rawId = useId().replace(/:/g, "");
  const mark = (
    <span className="inline-flex items-center gap-2.5">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#121826" />
        <rect x="0.5" y="0.5" width="31" height="31" rx="8.5" stroke={`url(#${rawId})`} />
        <path
          d="M6 16h2.2l1.6-4.2 2.2 8.4 2.1-6.2 1.5 2h3.2l1.4-3.4 1.6 3.4H26"
          fill="none"
          stroke="#9ae7f5"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient id={rawId} x1="0" y1="0" x2="32" y2="32">
            <stop stopColor="#8b7cff" />
            <stop offset="1" stopColor="#2ee6d6" />
          </linearGradient>
        </defs>
      </svg>
      {compact ? null : (
        <span className="leading-tight">
          <span className="block text-sm font-semibold tracking-tight text-white">VoxPulse AI</span>
          <span className="block text-[11px] text-slate-400">Growth suite</span>
        </span>
      )}
    </span>
  );

  if (!href) return mark;
  return (
    <Link
      href={href}
      className="rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200"
      aria-label="VoxPulse AI home"
    >
      {mark}
    </Link>
  );
}

export function LifetimeButton({ className = "" }: { className?: string }) {
  return (
    <Link href="/checkout" className={`${primaryClass} ${className}`}>
      Get Lifetime Access - $1,000
    </Link>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-white">{label}</span>
      {hint ? <span className="mt-1 block text-xs leading-5 text-slate-400">{hint}</span> : null}
      <span className="mt-2 block">{children}</span>
    </label>
  );
}

export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "error" | "success";
  children: React.ReactNode;
}) {
  const tones = {
    info: "border-white/10 bg-white/[0.04] text-slate-300",
    error: "border-rose-400/30 bg-rose-400/10 text-rose-100",
    success: "border-emerald-400/30 bg-emerald-400/10 text-emerald-50",
  };
  return (
    <p className={`rounded-xl border px-3 py-2 text-sm leading-6 ${tones[tone]}`} role={tone === "error" ? "alert" : "status"}>
      {children}
    </p>
  );
}

export function Panel({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <section className={`rounded-2xl border border-white/10 bg-white/[0.03] ${className}`}>{children}</section>;
}

export function ModuleHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="mb-6 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-200/80">{eyebrow}</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-slate-400 sm:text-base">{description}</p>
    </header>
  );
}

export function ModuleSkeleton() {
  return (
    <div aria-busy="true" className="space-y-4">
      <span className="sr-only">Loading studio</span>
      <div className="h-3 w-28 rounded bg-white/10" />
      <div className="h-8 w-72 max-w-full rounded-lg bg-white/10" />
      <div className="h-4 w-full max-w-xl rounded bg-white/5" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-80 rounded-2xl bg-white/[0.04]" />
        <div className="h-80 rounded-2xl bg-white/[0.04]" />
      </div>
    </div>
  );
}
